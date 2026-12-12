import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Marker } from 'react-leaflet'
import { ArrowLeft, CalendarDays, Clock, Info, Map as MapIcon, MapPin, MessageCircle, Navigation, Share2, User, Users } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { BaseMap } from '@/components/map/BaseMap'
import { ChurchMarker } from '@/components/map/ChurchMarker'
import { cellIcon } from '@/components/map/icons'
import { CellCover } from '@/components/map/CellCard'
import { buttonClass } from '@/components/ui/button'
import { Badge, EmptyState, Skeleton } from '@/components/ui/misc'
import { useData } from '@/hooks/useData'
import { useToast } from '@/hooks/useToast'
import { getPublicCell, track } from '@/lib/api'
import { participateLink } from '@/lib/contact'
import { WEEKDAYS_FULL, directionsForCell, formatTime } from '@/lib/utils'
import type { Cell } from '@/types'

export default function CellDetail() {
  const { id } = useParams()
  const { cells, church, loading: loadingAll } = useData()
  const toast = useToast()
  const fromList = cells.find((c) => c.id === id) ?? null
  const [cell, setCell] = useState<Cell | null>(fromList)
  const [loading, setLoading] = useState(!fromList)
  const [error, setError] = useState<string | null>(null)
  const icon = useMemo(() => cellIcon({ active: true, audience: fromList?.target_audience }), [fromList?.target_audience])

  useEffect(() => {
    if (fromList) { setCell(fromList); setLoading(false); return }
    if (loadingAll || !id) return
    setLoading(true)
    getPublicCell(id).then(setCell).catch((e) => setError(e.message)).finally(() => setLoading(false))
  }, [id, fromList, loadingAll])

  useEffect(() => {
    if (cell) { document.title = `${cell.name} · Encontre sua Célula`; track('cell_view', cell.id) }
  }, [cell?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: cell?.name, text: `Conheça a célula ${cell?.name}!`, url })
      else { await navigator.clipboard.writeText(url); toast('Link copiado!') }
    } catch { /* cancelado */ }
  }

  if (loading || loadingAll) {
    return (<div><Header /><div className="mx-auto max-w-5xl space-y-4 px-5 pt-28"><Skeleton className="h-72 rounded-3xl" /><Skeleton className="h-40 rounded-3xl" /></div></div>)
  }
  if (error || !cell) {
    return (
      <div><Header />
        <div className="pt-32"><EmptyState icon={<MapPin className="h-7 w-7" />} title="Célula não encontrada" action={<Link to="/mapa" className={buttonClass('primary')}>Ver o mapa</Link>}>
          {error ?? 'Ela pode ter sido desativada ou o link está incorreto.'}
        </EmptyState></div>
      </div>
    )
  }

  const contact = participateLink(cell, church)
  const info = [
    { icon: CalendarDays, label: 'Dia', value: WEEKDAYS_FULL[cell.meeting_day] },
    { icon: Clock, label: 'Horário', value: formatTime(cell.meeting_time) },
    { icon: User, label: 'Líder', value: cell.leader_name },
    { icon: Users, label: 'Público', value: cell.target_audience },
    { icon: Users, label: 'Faixa etária', value: cell.age_group },
    { icon: MapPin, label: 'Bairro', value: cell.neighborhood },
  ].filter((r) => r.value)

  return (
    <div>
      <Header />
      <main className="bg-[#fbfaf8] pb-24 pt-20 sm:pt-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Link to="/mapa" className="mb-4 mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-600 hover:text-ink-900"><ArrowLeft className="h-4 w-4" /> Voltar ao mapa</Link>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative h-64 overflow-hidden rounded-[32px] sm:h-96">
            <CellCover cell={cell} />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/85 via-ink-950/20 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10">
              <Badge tone="brand" className="bg-white/95 ring-0">{cell.neighborhood}</Badge>
              <h1 className="mt-3 font-display text-4xl font-extrabold leading-none text-white sm:text-6xl">{cell.name}</h1>
            </div>
            <button onClick={share} aria-label="Compartilhar" className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/90 backdrop-blur transition hover:scale-105"><Share2 className="h-5 w-5" /></button>
          </motion.div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {info.map((r, i) => (
                  <motion.div key={r.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.05 }} className="rounded-2xl border border-ink-100 bg-white p-4">
                    <r.icon className="h-5 w-5 text-brand-500" />
                    <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-ink-400">{r.label}</p>
                    <p className="mt-0.5 font-display text-lg font-bold leading-tight">{r.value}</p>
                  </motion.div>
                ))}
              </div>
              {cell.description && (
                <section className="rounded-3xl border border-ink-100 bg-white p-6">
                  <h2 className="font-display text-xl font-bold">Sobre a célula</h2>
                  <p className="mt-3 whitespace-pre-line leading-relaxed text-ink-600">{cell.description}</p>
                </section>
              )}
              {cell.extra_info && (
                <section className="rounded-3xl border border-ink-100 bg-white p-6">
                  <h2 className="flex items-center gap-2 font-display text-xl font-bold"><Info className="h-5 w-5 text-brand-500" /> Informações adicionais</h2>
                  <p className="mt-3 whitespace-pre-line leading-relaxed text-ink-600">{cell.extra_info}</p>
                </section>
              )}
              <section className="overflow-hidden rounded-3xl border border-ink-100 bg-white">
                <div className="flex items-center justify-between p-5">
                  <h2 className="flex items-center gap-2 font-display text-xl font-bold"><MapIcon className="h-5 w-5 text-brand-500" /> Localização</h2>
                  <Link to={`/mapa?celula=${cell.id}`} className="text-sm font-semibold text-brand-600">Abrir no mapa</Link>
                </div>
                {(cell.address || cell.reference_point) && (
                  <p className="px-5 pb-4 text-sm text-ink-600">{cell.address}{cell.reference_point && <><br /><span className="text-ink-500">Referência: {cell.reference_point}</span></>}</p>
                )}
                {cell.latitude != null && cell.longitude != null ? (
                  <>
                    {cell.location_approx && <p className="px-5 pb-3 text-xs text-ink-500">O pino mostra a rua; confira o número no endereço.</p>}
                    <div className="h-72">
                      <BaseMap center={{ lat: cell.latitude, lng: cell.longitude }} zoom={16} scrollWheelZoom={false}>
                        <ChurchMarker church={church} />
                        <Marker position={[cell.latitude, cell.longitude]} icon={icon} />
                      </BaseMap>
                    </div>
                  </>
                ) : (
                  <p className="mx-5 mb-5 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">A localização desta célula no mapa ainda está sendo confirmada. Use o endereço acima ou o botão “Traçar rota”.</p>
                )}
              </section>
            </div>

            <aside className="lg:sticky lg:top-28 lg:self-start">
              <div className="rounded-3xl bg-ink-950 p-6 text-white shadow-card">
                <p className="text-xs font-semibold uppercase tracking-[.18em] text-brand-300">Venha participar</p>
                <p className="mt-2 font-display text-2xl font-bold leading-tight">{WEEKDAYS_FULL[cell.meeting_day]}, às {formatTime(cell.meeting_time)}</p>
                <p className="mt-1 text-sm text-white/60">{cell.neighborhood}</p>
                <div className="mt-6 space-y-2">
                  {contact ? (
                    <a href={contact.href} target="_blank" rel="noreferrer" onClick={() => track('contact_click', cell.id)} className={buttonClass('whatsapp', 'lg', 'w-full')}>
                      <MessageCircle className="h-5 w-5" /> {contact.via === 'leader' ? 'Falar com o líder no WhatsApp' : 'Falar com a igreja no WhatsApp'}
                    </a>
                  ) : (
                    <p className="rounded-2xl bg-white/10 p-4 text-sm text-white/80">Para participar, procure a liderança da igreja{church?.address ? ` em ${church.address}` : ''} — vão te receber com alegria!</p>
                  )}
                  <a href={directionsForCell(cell)} target="_blank" rel="noreferrer" onClick={() => track('route_click', cell.id)} className={buttonClass('primary', 'lg', 'w-full')}>
                    <Navigation className="h-5 w-5" /> Traçar rota
                  </a>
                </div>
                {contact?.via === 'church' && <p className="mt-4 text-xs text-white/50">Para proteger a privacidade do líder, o primeiro contato é feito pela igreja.</p>}
              </div>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
