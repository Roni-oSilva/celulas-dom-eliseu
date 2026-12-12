import { useEffect, useMemo, useRef, useState } from 'react'
import { Marker, useMapEvents } from 'react-leaflet'
import type { Map as LMap } from 'leaflet'
import { Check, ChevronRight, Church as ChurchIcon, Download, MapPin, MousePointerClick, Search, Undo2 } from 'lucide-react'
import { BaseMap } from '@/components/map/BaseMap'
import { cellIcon, churchIcon } from '@/components/map/icons'
import { TypePin } from '@/components/map/TypePin'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/field'
import { Skeleton } from '@/components/ui/misc'
import { exportData, getChurch, isSupabaseConfigured, listAllCells, saveChurch, updateCell } from '@/lib/api'
import { cellTypeOf } from '@/lib/cellTypes'
import { useData } from '@/hooks/useData'
import { useToast } from '@/hooks/useToast'
import { cn, normalize } from '@/lib/utils'
import type { Cell, Church, LatLng } from '@/types'

const CHURCH_ID = '__igreja__'

function ClickToPlace({ onPick }: { onPick: (p: LatLng) => void }) {
  useMapEvents({ click: (e) => onPick({ lat: +e.latlng.lat.toFixed(6), lng: +e.latlng.lng.toFixed(6) }) })
  return null
}

/** Marcar a localização de cada célula com um clique no mapa. */
export default function AdminPlace() {
  const toast = useToast()
  const { reload } = useData()
  const mapRef = useRef<LMap | null>(null)
  const [cells, setCells] = useState<Cell[] | null>(null)
  const [church, setChurch] = useState<Church | null>(null)
  const [sel, setSel] = useState<string>(CHURCH_ID)
  const [q, setQ] = useState('')
  const [last, setLast] = useState<{ id: string; prev: LatLng | null } | null>(null)

  useEffect(() => {
    document.title = 'Posicionar no mapa · Painel'
    Promise.all([listAllCells(), getChurch()]).then(([c, ch]) => {
      const sorted = [...c].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
      setCells(sorted); setChurch(ch)
      if (ch.latitude != null) setSel(sorted.find((x) => x.latitude == null)?.id ?? sorted[0]?.id ?? CHURCH_ID)
    }).catch((e) => toast(e.message, 'error'))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const items = useMemo(() => {
    if (!cells || !church) return []
    const all = [
      { id: CHURCH_ID, name: church.name, sub: church.address ?? 'Sede', pos: church.latitude != null ? { lat: church.latitude, lng: church.longitude! } : null, cell: null as Cell | null },
      ...cells.map((c) => ({ id: c.id, name: c.name, sub: c.address ?? c.neighborhood, pos: c.latitude != null && c.longitude != null ? { lat: c.latitude, lng: c.longitude } : null, cell: c })),
    ]
    return q ? all.filter((i) => normalize(`${i.name} ${i.sub}`).includes(normalize(q))) : all
  }, [cells, church, q])

  const done = items.filter((i) => i.pos).length
  const current = items.find((i) => i.id === sel) ?? null

  const goNext = (fromId: string, list = items) => {
    const idx = list.findIndex((i) => i.id === fromId)
    const next = [...list.slice(idx + 1), ...list.slice(0, idx)].find((i) => !i.pos && i.id !== fromId)
    if (next) setSel(next.id)
  }

  const place = async (p: LatLng) => {
    if (!current) return
    const prev = current.pos
    try {
      if (current.id === CHURCH_ID) {
        const saved = await saveChurch({ latitude: p.lat, longitude: p.lng })
        setChurch(saved)
      } else {
        await updateCell(current.id, { latitude: p.lat, longitude: p.lng, location_approx: false })
        setCells((cs) => cs!.map((c) => (c.id === current.id ? { ...c, latitude: p.lat, longitude: p.lng, location_approx: false } : c)))
      }
      setLast({ id: current.id, prev })
      toast(`${current.name}: local salvo.`)
      void reload()
      if (!prev) goNext(current.id, items.map((i) => (i.id === current.id ? { ...i, pos: p } : i)))
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Erro ao salvar', 'error')
    }
  }

  const undo = async () => {
    if (!last) return
    const p = last.prev
    if (last.id === CHURCH_ID) setChurch(await saveChurch({ latitude: p?.lat ?? null, longitude: p?.lng ?? null }))
    else {
      await updateCell(last.id, { latitude: p?.lat ?? null, longitude: p?.lng ?? null })
      setCells((cs) => cs!.map((c) => (c.id === last.id ? { ...c, latitude: p?.lat ?? null, longitude: p?.lng ?? null } : c)))
    }
    setSel(last.id); setLast(null); void reload()
    toast('Desfeito.', 'info')
  }

  const download = async () => {
    const data = await exportData()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'celulas-dom-eliseu.json'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const select = (id: string) => {
    setSel(id)
    const it = items.find((i) => i.id === id)
    if (it?.pos) mapRef.current?.flyTo([it.pos.lat, it.pos.lng], Math.max(mapRef.current.getZoom(), 17), { duration: 0.6 })
  }

  if (!cells || !church) return <div className="mx-auto max-w-6xl"><Skeleton className="h-[70vh] rounded-3xl" /></div>

  const churchIco = churchIcon(church.logo_url)

  return (
    <div className="mx-auto max-w-7xl space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Posicionar no mapa</h1>
          <p className="text-ink-500">Escolha uma célula na lista e clique no mapa, em cima da casa. Salva na hora e já pula para a próxima.</p>
        </div>
        <div className="flex gap-2">
          {last && <Button variant="outline" onClick={undo}><Undo2 className="h-4 w-4" /> Desfazer</Button>}
          {!isSupabaseConfigured && <Button variant="dark" onClick={download}><Download className="h-4 w-4" /> Baixar dados</Button>}
        </div>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-ink-100"><div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${(done / Math.max(1, items.length)) * 100}%` }} /></div>
      <p className="text-sm font-semibold text-ink-600">{done} de {items.length} marcados</p>

      <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
        <aside className="flex max-h-[38vh] flex-col overflow-hidden rounded-3xl bg-white shadow-sm lg:max-h-[72vh]">
          <div className="border-b border-ink-100 p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <Input className="h-10 pl-9" placeholder="Buscar célula…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar célula" />
            </div>
          </div>
          <ul className="flex-1 overflow-y-auto p-2">
            {items.map((i) => {
              const t = i.cell ? cellTypeOf(i.cell.target_audience) : null
              return (
                <li key={i.id}>
                  <button onClick={() => select(i.id)} className={cn('flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition', i.id === sel ? 'bg-ink-900 text-white' : 'hover:bg-ink-50')}>
                    {t ? <TypePin type={t} size={28} /> : <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-ink-900 ring-2 ring-brand-500"><ChurchIcon className="h-4 w-4 text-white" /></span>}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{i.name}</span>
                      <span className={cn('block truncate text-xs', i.id === sel ? 'text-white/60' : 'text-ink-500')}>{i.sub}</span>
                    </span>
                    {i.pos ? <Check className={cn('h-4 w-4 shrink-0', i.id === sel ? 'text-emerald-300' : 'text-emerald-600')} /> : <ChevronRight className="h-4 w-4 shrink-0 opacity-40" />}
                  </button>
                </li>
              )
            })}
          </ul>
        </aside>

        <section className="overflow-hidden rounded-3xl bg-white shadow-sm">
          {current && (
            <div className="flex items-start gap-3 border-b border-ink-100 p-4">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-500" />
              <div className="min-w-0">
                <p className="font-display text-lg font-bold leading-tight">{current.name}</p>
                <p className="text-sm text-ink-600">{current.sub}</p>
                <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-brand-700"><MousePointerClick className="h-3.5 w-3.5" /> {current.pos ? 'Clique em outro ponto para corrigir.' : 'Clique no mapa onde fica esta célula.'}</p>
              </div>
            </div>
          )}
          <div className="h-[56vh] lg:h-[62vh]">
            <BaseMap zoom={15} onReady={(m) => { mapRef.current = m }}>
              <ClickToPlace onPick={place} />
              {church.latitude != null && church.longitude != null && <Marker position={[church.latitude, church.longitude]} icon={churchIco} interactive={false} zIndexOffset={1000} />}
              {cells.filter((c) => c.latitude != null && c.longitude != null).map((c) => (
                <Marker key={c.id} position={[c.latitude!, c.longitude!]} icon={cellIcon({ audience: c.target_audience, active: c.id === sel })} eventHandlers={{ click: () => setSel(c.id) }} title={c.name} />
              ))}
            </BaseMap>
          </div>
        </section>
      </div>
    </div>
  )
}

