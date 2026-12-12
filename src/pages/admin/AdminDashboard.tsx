import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { AlertTriangle, CheckCircle2, Eye, MapPin, MessageCircle, MousePointerClick, Navigation, Plus, RefreshCw, Search, Users } from 'lucide-react'
import { Button, buttonClass } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/misc'
import { analyticsSummary, listAllCells } from '@/lib/api'
import { useData } from '@/hooks/useData'
import type { AnalyticsSummary, Cell } from '@/types'
import { WEEKDAYS } from '@/lib/utils'

function Stat({ icon: Icon, label, value, tone = 'light', delay = 0 }: { icon: typeof Users; label: string; value: number | string; tone?: 'light' | 'dark' | 'brand'; delay?: number }) {
  const tones = { light: 'bg-white text-ink-900', dark: 'bg-ink-900 text-white', brand: 'bg-brand-500 text-white' }
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }} className={`rounded-3xl p-5 shadow-sm ${tones[tone]}`}>
      <Icon className={`h-5 w-5 ${tone === 'light' ? 'text-brand-500' : 'opacity-80'}`} />
      <p className="mt-4 font-display text-4xl font-extrabold tracking-tight">{value}</p>
      <p className={`mt-1 text-sm ${tone === 'light' ? 'text-ink-500' : 'opacity-75'}`}>{label}</p>
    </motion.div>
  )
}

export default function AdminDashboard() {
  const { church } = useData()
  const [cells, setCells] = useState<Cell[] | null>(null)
  const [an, setAn] = useState<AnalyticsSummary | null>(null)
  const [err, setErr] = useState<string | null>(null)

  const load = async () => {
    setErr(null)
    try { const [c, a] = await Promise.all([listAllCells(), analyticsSummary()]); setCells(c); setAn(a) }
    catch (e) { setErr(e instanceof Error ? e.message : 'Erro ao carregar.') }
  }
  useEffect(() => { document.title = 'Dashboard · Painel'; void load() }, [])

  const derived = useMemo(() => {
    if (!cells) return null
    const active = cells.filter((c) => c.status === 'active')
    const hoods = new Set(active.map((c) => c.neighborhood.trim().toLowerCase())).size
    const byDay = [0, 1, 2, 3, 4, 5, 6].map((d) => active.filter((c) => c.meeting_day === d).length)
    const missing = cells.filter((c) => !c.leader_name || (!c.leader_whatsapp && !church?.whatsapp) || !c.description)
    return { active: active.length, hoods, byDay, missing }
  }, [cells, church])

  if (err) return <div className="rounded-3xl bg-white p-8 text-center"><p className="text-red-600">{err}</p><Button className="mt-4" variant="dark" onClick={load}><RefreshCw className="h-4 w-4" /> Tentar de novo</Button></div>
  if (!cells || !an || !derived) return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-36 rounded-3xl" />)}</div>

  const max30 = Math.max(1, ...an.last30.map((d) => d.count))
  const maxDay = Math.max(1, ...derived.byDay)
  const name = (id: string) => cells.find((c) => c.id === id)?.name ?? 'Célula removida'
  const churchMissing = church?.latitude == null

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Olá! 👋</h1>
          <p className="text-ink-500">Visão geral da plataforma Encontre sua Célula.</p>
        </div>
        <Link to="/admin/celulas/nova" className={buttonClass('primary')}><Plus className="h-4 w-4" /> Cadastrar célula</Link>
      </div>

      {churchMissing && (
        <Link to="/admin/igreja" className="flex items-center gap-3 rounded-2xl border border-brand-200 bg-brand-50 p-4 text-sm text-brand-900 transition hover:bg-brand-100">
          <AlertTriangle className="h-5 w-5 shrink-0 text-brand-600" />
          <span><b>Defina a localização da igreja.</b> O marcador especial da sede só aparece no mapa depois que você marcar o local. Clique aqui.</span>
        </Link>
      )}

      {cells.some((c) => c.latitude == null) && (
        <Link to="/admin/posicionar" className="flex items-center gap-3 rounded-2xl border border-brand-200 bg-brand-50 p-4 text-sm text-brand-900 transition hover:bg-brand-100">
          <MapPin className="h-5 w-5 shrink-0 text-brand-600" />
          <span><b>{cells.filter((c) => c.latitude == null).length} células ainda sem local no mapa.</b> Clique aqui para marcar cada uma com um clique.</span>
        </Link>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={Users} label="Células cadastradas" value={cells.length} tone="dark" />
        <Stat icon={CheckCircle2} label="Células ativas" value={derived.active} tone="brand" delay={0.05} />
        <Stat icon={MapPin} label="Bairros atendidos" value={derived.hoods} delay={0.1} />
        <Stat icon={Eye} label="Visualizações do mapa" value={an.map_view} delay={0.15} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={MessageCircle} label="Cliques em contato" value={an.contact_click} delay={0.2} />
        <Stat icon={Navigation} label="Cliques em rota" value={an.route_click} delay={0.25} />
        <Stat icon={MousePointerClick} label="Células abertas" value={an.cell_view} delay={0.3} />
        <Stat icon={Search} label="Buscas / “perto de mim”" value={`${an.search} / ${an.nearby}`} delay={0.35} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="font-display text-lg font-bold">Uso nos últimos 30 dias</h2>
          <p className="text-sm text-ink-500">Total de interações por dia</p>
          <div className="mt-6 flex h-40 items-end gap-[3px]" role="img" aria-label="Gráfico de uso diário">
            {an.last30.map((d, i) => (
              <motion.div key={d.date} title={`${d.date.split('-').reverse().join('/')}: ${d.count}`} className="flex-1 rounded-t-md bg-brand-500/80 hover:bg-brand-600" initial={{ height: 0 }} animate={{ height: `${Math.max(2, (d.count / max30) * 100)}%` }} transition={{ delay: i * 0.015, ease: [0.22, 1, 0.36, 1] }} />
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-ink-400"><span>30 dias atrás</span><span>Hoje</span></div>
        </section>
        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="font-display text-lg font-bold">Encontros por dia</h2>
          <div className="mt-5 space-y-2.5">
            {derived.byDay.map((n, d) => (
              <div key={d} className="flex items-center gap-3 text-sm">
                <span className="w-16 text-ink-500">{WEEKDAYS[d]}</span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-ink-100"><motion.div className="h-full rounded-full bg-ink-900" initial={{ width: 0 }} animate={{ width: `${(n / maxDay) * 100}%` }} /></div>
                <span className="w-6 text-right font-semibold">{n}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="font-display text-lg font-bold">Células mais procuradas</h2>
          {an.topCells.length ? (
            <ol className="mt-4 space-y-2">
              {an.topCells.map((t, i) => (
                <li key={t.cell_id} className="flex items-center gap-3 rounded-xl bg-ink-50 px-3 py-2.5 text-sm">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-ink-900 text-xs font-bold text-white">{i + 1}</span>
                  <span className="flex-1 truncate font-medium">{name(t.cell_id)}</span>
                  <span className="text-ink-500">{t.count} interações</span>
                </li>
              ))}
            </ol>
          ) : <p className="mt-4 text-sm text-ink-500">Ainda sem dados. Os números aparecem quando as pessoas começarem a usar o mapa.</p>}
        </section>
        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="font-display text-lg font-bold">Cadastros incompletos</h2>
          {derived.missing.length ? (
            <ul className="mt-4 space-y-2">
              {derived.missing.slice(0, 6).map((c) => (
                <li key={c.id}><Link to={`/admin/celulas/${c.id}`} className="flex items-center justify-between rounded-xl bg-amber-50 px-3 py-2.5 text-sm hover:bg-amber-100">
                  <span className="truncate font-medium">{c.name}</span>
                  <span className="text-xs text-amber-800">{[!c.leader_name && 'líder', !c.description && 'descrição', !c.leader_whatsapp && !church?.whatsapp && 'contato'].filter(Boolean).join(', ')}</span>
                </Link></li>
              ))}
            </ul>
          ) : <p className="mt-4 text-sm text-ink-500">{cells.length ? 'Tudo certo! Todas as células estão completas. ✅' : 'Cadastre a primeira célula para começar.'}</p>}
        </section>
      </div>
    </div>
  )
}
