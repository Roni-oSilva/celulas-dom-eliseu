import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { AnimatePresence, motion, type PanInfo } from 'framer-motion'
import { Marker } from 'react-leaflet'
import L, { type Map as LMap } from 'leaflet'
import { ArrowLeft, Church as ChurchIcon, Crosshair, Loader2, LocateFixed, RefreshCw, Search, SlidersHorizontal, Sparkles, X, MapPinOff } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { BaseMap } from '@/components/map/BaseMap'
import { ChurchMarker } from '@/components/map/ChurchMarker'
import { cellIcon, userIcon } from '@/components/map/icons'
import { TypePin, typesInUse } from '@/components/map/TypePin'
import { CellCard, CellListItem } from '@/components/map/CellCard'
import { FiltersForm, FiltersSheet } from '@/components/map/Filters'
import { LocateDialog, type Origin } from '@/components/map/LocateDialog'
import { Button } from '@/components/ui/button'
import { Chip, EmptyState, Skeleton } from '@/components/ui/misc'
import { useData } from '@/hooks/useData'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { activeFilterCount, applyFilters, emptyFilters, withDistance, type Filters } from '@/lib/match'
import { WEEKDAYS, cn, whatsappLink } from '@/lib/utils'
import { track } from '@/lib/api'
import type { Cell } from '@/types'
import { cellTypeOf } from '@/lib/cellTypes'

const typeKey = (c: Cell) => cellTypeOf(c.target_audience).key

export default function MapPage() {
  const { cells, church, loading, error, reload, neighborhoods } = useData()
  const [params, setParams] = useSearchParams()
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const mapRef = useRef<LMap | null>(null)

  const [filters, setFilters] = useState<Filters>(() => ({ ...emptyFilters, neighborhood: params.get('bairro') }))
  const [origin, setOrigin] = useState<Origin | null>(null)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [locateOpen, setLocateOpen] = useState(false)
  const [sheet, setSheet] = useState<'peek' | 'full'>('peek')
  const [showDesktopFilters, setShowDesktopFilters] = useState(false)

  const selectedId = params.get('celula')
  const selected = cells.find((c) => c.id === selectedId) ?? null

  useEffect(() => { track('map_view') }, [])
  useEffect(() => { document.title = 'Mapa de células · Encontre sua Célula' }, [])

  // busca: registra (com atraso) para estatísticas
  useEffect(() => {
    if (filters.q.trim().length < 3) return
    const t = setTimeout(() => track('search'), 1200)
    return () => clearTimeout(t)
  }, [filters.q])

  const filtered = useMemo(() => applyFilters(cells, filters), [cells, filters])
  const ranked = useMemo(() => withDistance(filtered, origin?.pos ?? null), [filtered, origin])
  const visibleIds = useMemo(() => new Set(filtered.map((c) => c.id)), [filtered])
  const kmOf = useCallback((c: Cell) => ranked.find((r) => r.cell.id === c.id)?.km ?? null, [ranked])

  // enquadra tudo no carregamento
  const fitAll = useCallback(() => {
    const m = mapRef.current
    if (!m) return
    const pts: L.LatLngExpression[] = cells.flatMap((c) => (c.latitude != null && c.longitude != null ? [[c.latitude, c.longitude] as L.LatLngExpression] : []))
    if (church?.latitude != null && church.longitude != null) pts.push([church.latitude, church.longitude])
    if (pts.length >= 2) m.fitBounds(L.latLngBounds(pts), { padding: [60, 60], maxZoom: 16 })
    else if (pts.length === 1) m.setView(pts[0], 16)
  }, [cells, church])

  const didFit = useRef(false)
  useEffect(() => {
    if (!loading && mapRef.current && !didFit.current && !selectedId) { fitAll(); didFit.current = true }
  }, [loading, fitAll, selectedId])

  const flyToCell = useCallback((c: Cell) => {
    const m = mapRef.current
    if (!m || c.latitude == null || c.longitude == null) return
    const target = L.latLng(c.latitude, c.longitude)
    const zoom = Math.max(m.getZoom(), 16)
    if (!isDesktop) {
      // desloca para cima para o pino não ficar atrás do painel inferior
      const p = m.project(target, zoom).add([0, m.getSize().y * 0.2])
      m.flyTo(m.unproject(p, zoom), zoom, { duration: 0.8 })
    } else {
      m.flyTo(target, zoom, { duration: 0.8 })
    }
  }, [isDesktop])

  const select = useCallback((c: Cell | null) => {
    const next = new URLSearchParams(params)
    if (c) { next.set('celula', c.id); track('cell_view', c.id) } else next.delete('celula')
    setParams(next, { replace: true })
    if (c) { flyToCell(c); setSheet('full') }
  }, [params, setParams, flyToCell])

  // abrir direto por link ?celula=
  const didDeep = useRef(false)
  useEffect(() => {
    if (!didDeep.current && selected && mapRef.current) { didDeep.current = true; flyToCell(selected); setSheet('full'); track('cell_view', selected.id) }
  }, [selected, flyToCell])

  const pickOrigin = (o: Origin) => {
    setOrigin(o)
    track('nearby')
    const m = mapRef.current
    if (!m) return
    const near = withDistance(cells, o.pos).filter((r) => r.km !== null).slice(0, 3)
    const pts: L.LatLngExpression[] = [[o.pos.lat, o.pos.lng], ...near.map((r) => [r.cell.latitude!, r.cell.longitude!] as L.LatLngExpression)]
    if (pts.length > 1) m.fitBounds(L.latLngBounds(pts), { padding: [70, 70], maxZoom: 16 })
    else m.setView([o.pos.lat, o.pos.lng], 15)
    setSheet('full')
  }

  const clearAll = () => setFilters(emptyFilters)
  const nFilters = activeFilterCount(filters)

  const types = useMemo(() => typesInUse(cells), [cells])
  const toggleType = (k: string) => setFilters((f) => ({ ...f, type: f.type === k ? null : k }))

  // ----------------------------------------------------------------- painel (lista)
  const listContent = (
    <>
      {loading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-[92px]" />)}</div>
      ) : error ? (
        <EmptyState icon={<RefreshCw className="h-7 w-7" />} title="Não conseguimos carregar as células" action={<Button variant="dark" onClick={() => reload()}><RefreshCw className="h-4 w-4" /> Tentar novamente</Button>}>
          {error}
        </EmptyState>
      ) : cells.length === 0 ? (
        <EmptyState icon={<Sparkles className="h-7 w-7" />} title="As células estão chegando!">
          Em breve as células da igreja aparecerão aqui no mapa.
          {church?.whatsapp && <> Enquanto isso, fale com a gente pelo <a className="font-semibold text-brand-600 underline" href={whatsappLink(church.whatsapp, 'Olá! Quero participar de uma célula.')} target="_blank" rel="noreferrer">WhatsApp da igreja</a>.</>}
        </EmptyState>
      ) : ranked.length === 0 ? (
        <EmptyState icon={<MapPinOff className="h-7 w-7" />} title="Nenhuma célula com esses filtros" action={<Button variant="outline" onClick={clearAll}>Limpar filtros</Button>}>
          Tente mudar o dia, o horário ou o bairro. Sempre existe um lugar para você.
        </EmptyState>
      ) : (
        <div className="space-y-2.5">
          <AnimatePresence initial={false}>
            {ranked.map(({ cell, km }, i) => (
              <CellListItem key={cell.id} index={i} cell={cell} km={km} active={cell.id === selectedId} onClick={() => select(cell)} />
            ))}
          </AnimatePresence>
        </div>
      )}
    </>
  )

  const resultsLabel = loading ? 'Carregando…' : `${ranked.length} ${ranked.length === 1 ? 'célula encontrada' : 'células encontradas'}`

  const searchBox = (
    <div className="relative">
      <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" />
      <input
        type="search"
        value={filters.q}
        onChange={(e) => setFilters({ ...filters, q: e.target.value })}
        placeholder="Digite seu bairro ou procure uma célula..."
        aria-label="Pesquisar célula ou bairro"
        className="h-12 w-full rounded-2xl border border-ink-100 bg-white pl-12 pr-10 text-[15px] shadow-card placeholder:text-ink-400 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
      />
      {filters.q && (
        <button aria-label="Limpar busca" onClick={() => setFilters({ ...filters, q: '' })} className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-ink-100"><X className="h-4 w-4" /></button>
      )}
    </div>
  )

  const quickChips = (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
      <Chip active={!!origin} onClick={() => setLocateOpen(true)} className={!origin ? 'border-brand-500 text-brand-700' : ''}>
        <Crosshair className="h-4 w-4" /> {origin ? origin.label : 'Perto de mim'}
      </Chip>
      <Chip active={nFilters > 0} onClick={() => (isDesktop ? setShowDesktopFilters((v) => !v) : setFiltersOpen(true))}>
        <SlidersHorizontal className="h-4 w-4" /> Filtros{nFilters > 0 && ` (${nFilters})`}
      </Chip>
      {!isDesktop && types.length > 1 && types.map((t) => (
        <Chip key={t.key} active={filters.type === t.key} onClick={() => toggleType(t.key)}><TypePin type={t} size={20} className="-ml-1.5" />{t.label}</Chip>
      ))}
      {[...new Set(cells.map((c) => c.meeting_day))].sort().map((d) => (
        <Chip key={d} active={filters.day === d} onClick={() => setFilters({ ...filters, day: filters.day === d ? null : d })}>{WEEKDAYS[d]}</Chip>
      ))}
    </div>
  )

  const originBanner = origin && (
    <div className="flex items-center justify-between gap-2 rounded-xl bg-blue-50 px-3 py-2 text-xs text-blue-800">
      <span className="truncate">Ordenado pela distância de <b>{origin.label}</b></span>
      <button className="font-semibold underline" onClick={() => setOrigin(null)}>Remover</button>
    </div>
  )

  // ----------------------------------------------------------------- mapa
  const map = (
    <BaseMap onReady={(m) => { mapRef.current = m }} className="z-0">
      <ChurchMarker church={church} />
      {cells.filter((c) => c.latitude != null && c.longitude != null).map((c) => (
        <Marker
          key={c.id}
          position={[c.latitude!, c.longitude!]}
          icon={cellIcon({ audience: c.target_audience, active: c.id === selectedId, dim: !visibleIds.has(c.id) })}
          zIndexOffset={c.id === selectedId ? 900 : visibleIds.has(c.id) ? 100 : 0}
          title={c.name}
          keyboard
          eventHandlers={{ click: () => select(c) }}
        />
      ))}
      {origin && <Marker position={[origin.pos.lat, origin.pos.lng]} icon={userIcon} interactive={false} />}
    </BaseMap>
  )

  const goChurch = () => {
    if (church?.latitude != null && church.longitude != null) mapRef.current?.flyTo([church.latitude, church.longitude], 17, { duration: 0.8 })
  }
  const hasChurchPin = church?.latitude != null && church?.longitude != null

  // ================================================================= DESKTOP
  if (isDesktop) {
    return (
      <div className="flex h-dvh flex-col">
        <Header />
        <div className="grid flex-1 grid-cols-[440px_1fr] overflow-hidden pt-20">
          <aside className="flex min-h-0 flex-col border-r border-ink-100 bg-[#fbfaf8]">
            <AnimatePresence mode="wait">
              {selected ? (
                <motion.div key="detail" className="flex-1 overflow-y-auto p-5" initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -30, opacity: 0 }}>
                  <button onClick={() => select(null)} className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-600 hover:text-ink-900"><ArrowLeft className="h-4 w-4" /> Voltar para a lista</button>
                  <CellCard cell={selected} church={church} km={kmOf(selected)} />
                </motion.div>
              ) : (
                <motion.div key="list" className="flex min-h-0 flex-1 flex-col" initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 30, opacity: 0 }}>
                  <div className="space-y-3 border-b border-ink-100 p-5">
                    <h1 className="font-display text-2xl font-extrabold">Encontre sua célula</h1>
                    {searchBox}
                    {quickChips}
                    <AnimatePresence>
                      {showDesktopFilters && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                          <div className="rounded-2xl border border-ink-100 bg-white p-4">
                            <FiltersForm value={filters} onChange={setFilters} cells={cells} neighborhoods={neighborhoods} />
                            {nFilters > 0 && <button onClick={clearAll} className="mt-4 text-sm font-semibold text-brand-600">Limpar filtros</button>}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    {originBanner}
                  </div>
                  <div className="flex items-center justify-between px-5 pt-4 text-sm"><span className="font-semibold text-ink-500">{resultsLabel}</span>
                    <Link to="/celula-ideal" className="inline-flex items-center gap-1 font-semibold text-brand-600"><Sparkles className="h-4 w-4" /> Célula ideal</Link>
                  </div>
                  <div className="flex-1 overflow-y-auto p-5 pt-3">{listContent}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </aside>
          <div className="relative">
            {map}
            <div className="absolute right-4 top-4 z-[500] flex flex-col gap-2">
              <button onClick={() => setLocateOpen(true)} className="grid h-12 w-12 place-items-center rounded-2xl bg-white shadow-card transition hover:scale-105" aria-label="Encontrar células perto de mim" title="Perto de mim"><LocateFixed className="h-5 w-5 text-brand-600" /></button>
              {hasChurchPin && <button onClick={goChurch} className="grid h-12 w-12 place-items-center rounded-2xl bg-ink-900 shadow-card transition hover:scale-105" aria-label="Ver a igreja no mapa" title="Igreja"><ChurchIcon className="h-5 w-5 text-brand-400" /></button>}
            </div>
            {types.length > 0 && (
              <div className="absolute bottom-6 left-4 z-[500] max-w-[260px] rounded-2xl bg-white/90 p-3 shadow-card backdrop-blur-xl">
                <p className="mb-2 px-1 text-[11px] font-bold uppercase tracking-[.16em] text-ink-400">Tipos de célula</p>
                <div className="flex flex-col gap-0.5">
                  {types.map((t) => (
                    <button key={t.key} onClick={() => toggleType(t.key)} aria-pressed={filters.type === t.key}
                      className={cn('flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-left text-sm font-medium transition', filters.type === t.key ? 'bg-ink-900 text-white' : filters.type ? 'text-ink-400 hover:bg-ink-50' : 'text-ink-800 hover:bg-ink-50')}>
                      <TypePin type={t} size={24} /> {t.label}
                      <span className="ml-auto text-xs opacity-60">{cells.filter((c) => typeKey(c) === t.key).length}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {loading && <div className="absolute left-1/2 top-4 z-[500] flex -translate-x-1/2 items-center gap-2 rounded-full bg-white px-4 py-2 text-sm shadow-card"><Loader2 className="h-4 w-4 animate-spin text-brand-500" /> Carregando células…</div>}
          </div>
        </div>
        <LocateDialog open={locateOpen} onClose={() => setLocateOpen(false)} onPick={pickOrigin} cells={cells} neighborhoods={neighborhoods} />
      </div>
    )
  }

  // ================================================================= MOBILE
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y < -40 || info.velocity.y < -300) setSheet('full')
    else if (info.offset.y > 40 || info.velocity.y > 300) {
      if (selected && sheet === 'full') setSheet('peek')
      else setSheet('peek')
    }
  }

  return (
    <div className="relative h-dvh overflow-hidden">
      <Header />
      <div className="absolute inset-0 pt-16">{map}</div>

      {/* busca flutuante */}
      <div className="absolute inset-x-0 top-16 z-[500] space-y-2.5 px-4 pt-3">
        {searchBox}
        {quickChips}
      </div>

      {/* botões flutuantes */}
      <motion.div className="absolute bottom-[188px] right-4 z-[600] flex flex-col gap-2" animate={{ opacity: sheet === 'full' ? 0 : 1, scale: sheet === 'full' ? 0.8 : 1, pointerEvents: sheet === 'full' ? 'none' : 'auto' }}>
        {hasChurchPin && <button onClick={goChurch} className="grid h-12 w-12 place-items-center rounded-2xl bg-ink-900 shadow-card" aria-label="Ver a igreja no mapa"><ChurchIcon className="h-5 w-5 text-brand-400" /></button>}
        <button onClick={() => setLocateOpen(true)} className="grid h-12 w-12 place-items-center rounded-2xl bg-white shadow-card" aria-label="Encontrar células perto de mim"><LocateFixed className="h-5 w-5 text-brand-600" /></button>
      </motion.div>

      {/* painel inferior deslizante */}
      <motion.section
        aria-label="Lista de células"
        className="absolute inset-x-0 bottom-0 z-[700] flex flex-col rounded-t-[28px] bg-[#fbfaf8] shadow-[0_-12px_40px_-12px_rgba(15,14,13,.3)]"
        animate={{ height: sheet === 'full' ? (selected ? '64dvh' : '70dvh') : 176 }}
        transition={{ type: 'spring', damping: 32, stiffness: 300 }}
      >
        <motion.div drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={0.15} onDragEnd={onDragEnd} className="cursor-grab touch-none px-5 pb-2 pt-3 active:cursor-grabbing" onClick={() => setSheet((s) => (s === 'full' ? 'peek' : 'full'))}>
          <div className="mx-auto h-1.5 w-12 rounded-full bg-ink-200" />
          <div className="mt-3 flex items-center justify-between">
            {selected ? (
              <button onClick={(e) => { e.stopPropagation(); select(null) }} className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-700"><ArrowLeft className="h-4 w-4" /> Todas as células</button>
            ) : (
              <span className="font-display text-lg font-bold">{resultsLabel}</span>
            )}
            {!selected && <Link onClick={(e) => e.stopPropagation()} to="/celula-ideal" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600"><Sparkles className="h-4 w-4" /> Ideal p/ mim</Link>}
          </div>
        </motion.div>
        <div className={cn('pb-safe flex-1 overflow-y-auto overscroll-contain px-4', sheet === 'peek' && 'overflow-hidden')}>
          <AnimatePresence mode="wait">
            {selected ? (
              <motion.div key={selected.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <CellCard cell={selected} church={church} km={kmOf(selected)} compact />
              </motion.div>
            ) : (
              <motion.div key="list" className="space-y-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {originBanner}
                {listContent}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.section>

      <FiltersSheet open={filtersOpen} onClose={() => setFiltersOpen(false)} resultCount={ranked.length} onClear={clearAll} value={filters} onChange={setFilters} cells={cells} neighborhoods={neighborhoods} />
      <LocateDialog open={locateOpen} onClose={() => setLocateOpen(false)} onPick={pickOrigin} cells={cells} neighborhoods={neighborhoods} />
      {!loading && !error && cells.length > 0 && !cells.some((c) => c.latitude != null) && (
        <div className="pointer-events-none absolute inset-x-0 top-[180px] z-[400] flex justify-center px-6">
          <span className="rounded-full bg-white/95 px-4 py-2 text-center text-sm font-medium text-ink-700 shadow-card">Os locais das células estão sendo marcados — veja os endereços na lista</span>
        </div>
      )}
      {!loading && !error && cells.length === 0 && (
        <div className="pointer-events-none absolute inset-x-0 top-[180px] z-[400] flex justify-center px-6">
          <span className="rounded-full bg-white/95 px-4 py-2 text-sm font-medium text-ink-700 shadow-card">Mapa pronto — as células serão adicionadas em breve</span>
        </div>
      )}
    </div>
  )
}
