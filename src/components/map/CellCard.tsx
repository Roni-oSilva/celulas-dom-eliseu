import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CalendarDays, ChevronRight, Clock, Info, MapPin, MessageCircle, Navigation, User, Users, X } from 'lucide-react'
import type { Cell, Church } from '@/types'
import { WEEKDAYS, cellPos, cn, directionsForCell, formatDistance, formatTime, formatMeeting } from '@/lib/utils'
import { participateLink } from '@/lib/contact'
import { cellTypeOf } from '@/lib/cellTypes'
import { TypePin } from './TypePin'
import { track } from '@/lib/api'
import { buttonClass } from '@/components/ui/button'
import { Badge } from '@/components/ui/misc'

export function CellCover({ cell, className }: { cell: Cell; className?: string }) {
  const type = cellTypeOf(cell.target_audience)
  if (cell.cover_image)
    return <img src={cell.cover_image} alt={`Foto da célula ${cell.name}`} loading="lazy" className={cn('h-full w-full object-cover', className)} />
  return (
    <div className={cn('relative grid h-full w-full place-items-center overflow-hidden', className)} style={{ background: `linear-gradient(135deg, ${type.color}, ${type.dark})` }}>
      <svg className="absolute inset-0 h-full w-full opacity-25" aria-hidden>
        <defs>
          <pattern id={`p-${cell.id}`} width="22" height="22" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.6" fill="#fff" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#p-${cell.id})`} />
      </svg>
      <type.icon size={44} color="rgba(255,255,255,.92)" className="relative" />
    </div>
  )
}

export function CellListItem({ cell, km, active, onClick, index = 0 }: { cell: Cell; km: number | null; active?: boolean; onClick: () => void; index?: number }) {
  return (
    <motion.button
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0, transition: { delay: Math.min(index * 0.04, 0.4), duration: 0.35 } }}
      exit={{ opacity: 0 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={cn(
        'group flex w-full items-center gap-3 rounded-2xl border bg-white p-3 text-left transition hover:-translate-y-0.5 hover:shadow-card',
        active ? 'border-brand-500 ring-4 ring-brand-500/10' : 'border-ink-100',
      )}
    >
      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl"><CellCover cell={cell} /></div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="truncate font-display text-[15px] font-bold text-ink-900">{cell.name}</h3>
        </div>
        <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-ink-500"><MapPin className="h-3.5 w-3.5 shrink-0" />{cell.neighborhood}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
          <span className="rounded-md bg-ink-100 px-1.5 py-0.5 text-ink-700">{WEEKDAYS[cell.meeting_day]} · {formatTime(cell.meeting_time)}</span>
          {cell.target_audience && <span className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5" style={{ background: `${cellTypeOf(cell.target_audience).color}1a`, color: cellTypeOf(cell.target_audience).dark }}><TypePin type={cellTypeOf(cell.target_audience)} size={12} />{cell.target_audience}</span>}
          {km !== null && <span className="text-ink-500">{formatDistance(km)}</span>}
        </div>
      </div>
      <ChevronRight className="h-5 w-5 shrink-0 text-ink-300 transition group-hover:translate-x-0.5 group-hover:text-brand-500" />
    </motion.button>
  )
}

export function CellCard({ cell, church, km, onClose, compact }: { cell: Cell; church: Church | null; km: number | null; onClose?: () => void; compact?: boolean }) {
  const contact = participateLink(cell, church)
  const rows = [
    { icon: MapPin, label: 'Local', value: [cell.address, cell.reference_point && `Ref.: ${cell.reference_point}`].filter(Boolean).join(' · ') || cell.neighborhood },
    { icon: CalendarDays, label: 'Encontro', value: formatMeeting(cell) },
    { icon: User, label: 'Líder', value: cell.leader_name },
    { icon: Users, label: 'Público', value: [cell.target_audience, cell.age_group].filter(Boolean).join(' · ') || null },
  ].filter((r) => r.value)

  return (
    <motion.article
      key={cell.id}
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-card"
    >
      <div className={cn('relative', compact ? 'h-28' : 'h-40')}>
        <CellCover cell={cell} />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/70 via-ink-950/10 to-transparent" />
        {onClose && (
          <button onClick={onClose} aria-label="Fechar" className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-ink-900 backdrop-blur transition hover:bg-white">
            <X className="h-4 w-4" />
          </button>
        )}
        <div className="absolute bottom-3 left-4 right-4">
          <div className="mb-1.5 flex flex-wrap gap-1.5">
            <Badge tone="brand" className="bg-white/95 ring-0 text-ink-800"><TypePin type={cellTypeOf(cell.target_audience)} size={14} />{cellTypeOf(cell.target_audience).key === 'outros' ? cell.target_audience : cellTypeOf(cell.target_audience).label}</Badge>
            <Badge tone="brand" className="bg-white/95 ring-0">{cell.neighborhood}</Badge>
            {km !== null && <Badge tone="dark" className="bg-ink-900/80">{formatDistance(km)} de você</Badge>}
          </div>
          <h2 className="font-display text-2xl font-extrabold leading-tight text-white">{cell.name}</h2>
        </div>
      </div>

      <div className="space-y-4 p-4 sm:p-5">
        {cell.description && <p className="text-sm leading-relaxed text-ink-600">{cell.description}</p>}
        <dl className="grid gap-2.5">
          {rows.map((r) => (
            <div key={r.label} className="flex items-start gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600"><r.icon className="h-4 w-4" /></span>
              <div className="min-w-0">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">{r.label}</dt>
                <dd className="text-sm font-medium text-ink-800">{r.value}</dd>
              </div>
            </div>
          ))}
        </dl>

        <div className="grid gap-2">
          {contact ? (
            <a
              href={contact.href}
              target="_blank"
              rel="noreferrer"
              onClick={() => track('contact_click', cell.id)}
              className={buttonClass('primary', 'md', 'w-full')}
            >
              <MessageCircle className="h-4 w-4" /> QUERO PARTICIPAR
            </a>
          ) : (
            <Link to={`/celula/${cell.id}`} className={buttonClass('primary', 'md', 'w-full')}>
              <MessageCircle className="h-4 w-4" /> QUERO PARTICIPAR
            </Link>
          )}
          <a
            href={directionsForCell(cell)}
            target="_blank"
            rel="noreferrer"
            onClick={() => track('route_click', cell.id)}
            className={buttonClass('dark', 'md', 'w-full')}
          >
            <Navigation className="h-4 w-4" /> COMO CHEGAR
          </a>
        </div>
        {!cellPos(cell) ? (
          <p className="flex items-start gap-1.5 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900"><Info className="mt-px h-3.5 w-3.5 shrink-0" />Localização no mapa a confirmar. Use o endereço acima ou fale com a liderança.</p>
        ) : cell.location_approx ? (
          <p className="flex items-start gap-1.5 text-xs text-ink-500"><Info className="mt-px h-3.5 w-3.5 shrink-0" />O pino mostra a rua; confira o número no endereço.</p>
        ) : null}
        {contact?.via === 'church' && (
          <p className="flex items-start gap-1.5 text-xs text-ink-500"><Info className="mt-px h-3.5 w-3.5 shrink-0" />O contato é feito pela igreja, que vai te apresentar ao líder.</p>
        )}
        <Link to={`/celula/${cell.id}`} className="flex items-center justify-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700">
          Ver página completa <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    </motion.article>
  )
}

export function MeetingLine({ cell }: { cell: Cell }) {
  return <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{formatMeeting(cell)}</span>
}
