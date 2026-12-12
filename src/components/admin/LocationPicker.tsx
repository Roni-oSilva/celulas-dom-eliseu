import { useMemo, useRef, useState } from 'react'
import { Marker, useMapEvents } from 'react-leaflet'
import type { Map as LMap, Marker as LMarker } from 'leaflet'
import { Crosshair, Loader2, MousePointerClick, Search } from 'lucide-react'
import { BaseMap } from '@/components/map/BaseMap'
import { ChurchMarker } from '@/components/map/ChurchMarker'
import { cellIcon, pickIcon } from '@/components/map/icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/field'
import { getCurrentPosition, searchAddress, type GeoResult } from '@/lib/geo'
import type { Church, LatLng } from '@/types'

function ClickToPlace({ onPick }: { onPick: (p: LatLng) => void }) {
  useMapEvents({ click: (e) => onPick({ lat: e.latlng.lat, lng: e.latlng.lng }) })
  return null
}

export function LocationPicker({ value, onChange, church, variant = 'cell', initialQuery, audience }: {
  value: LatLng | null; onChange: (p: LatLng, label?: string) => void; church?: Church | null; variant?: 'cell' | 'church'; initialQuery?: string; audience?: string | null
}) {
  const mapRef = useRef<LMap | null>(null)
  const markerRef = useRef<LMarker | null>(null)
  const [q, setQ] = useState(initialQuery ?? '')
  const [busy, setBusy] = useState(false)
  const [results, setResults] = useState<GeoResult[] | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const icon = useMemo(() => (variant === 'cell' ? cellIcon({ active: true, audience }) : pickIcon), [variant, audience])

  const place = (p: LatLng, label?: string, fly = true) => {
    onChange({ lat: +p.lat.toFixed(6), lng: +p.lng.toFixed(6) }, label)
    if (fly) mapRef.current?.flyTo([p.lat, p.lng], Math.max(mapRef.current.getZoom(), 17), { duration: 0.6 })
  }

  const search = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (q.trim().length < 3) return
    setBusy(true); setMsg(null); setResults(null)
    try {
      const r = await searchAddress(q)
      setResults(r)
      if (!r.length) setMsg('Nada encontrado. O OpenStreetMap pode não ter essa rua — clique direto no mapa.')
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Erro na busca.')
    } finally { setBusy(false) }
  }

  const gps = async () => {
    setBusy(true); setMsg(null)
    try { place(await getCurrentPosition()) } catch (err) { setMsg(err instanceof Error ? err.message : 'Erro') } finally { setBusy(false) }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void search() } }} placeholder="Pesquisar endereço em Dom Eliseu…" className="pl-10" aria-label="Pesquisar endereço" />
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="dark" onClick={() => search()} disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Buscar'}</Button>
          <Button type="button" variant="outline" onClick={gps} disabled={busy} title="Estou no local agora"><Crosshair className="h-4 w-4" /> Estou aqui</Button>
        </div>
      </div>

      {results && results.length > 0 && (
        <ul className="max-h-48 divide-y divide-ink-100 overflow-y-auto rounded-xl border border-ink-100 bg-white text-sm">
          {results.map((r) => (
            <li key={r.label}><button type="button" className="w-full px-3 py-2.5 text-left hover:bg-ink-50" onClick={() => { place({ lat: r.lat, lng: r.lng }, r.label); setResults(null) }}>{r.label}</button></li>
          ))}
        </ul>
      )}
      {msg && <p className="text-sm text-amber-700">{msg}</p>}

      <div className="relative h-[340px] overflow-hidden rounded-2xl border border-ink-200 sm:h-[400px]">
        <BaseMap center={value ?? undefined} zoom={value ? 17 : 14} onReady={(m) => { mapRef.current = m }}>
          <ClickToPlace onPick={(p) => place(p, undefined, false)} />
          {variant === 'cell' && <ChurchMarker church={church ?? null} />}
          {value && (
            <Marker
              position={[value.lat, value.lng]}
              icon={icon}
              draggable
              ref={markerRef}
              eventHandlers={{ dragend: () => { const p = markerRef.current?.getLatLng(); if (p) place({ lat: p.lat, lng: p.lng }, undefined, false) } }}
            />
          )}
        </BaseMap>
        <div className="pointer-events-none absolute left-3 top-3 z-[500] flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-medium text-ink-700 shadow">
          <MousePointerClick className="h-3.5 w-3.5 text-brand-600" /> {value ? 'Arraste o pino para ajustar' : 'Clique no mapa para marcar o local'}
        </div>
      </div>
    </div>
  )
}
