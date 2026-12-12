import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, Crosshair, HeartHandshake, MessageCircle, RotateCcw, Sparkles } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Button, buttonClass } from '@/components/ui/button'
import { Chip, Skeleton } from '@/components/ui/misc'
import { Select } from '@/components/ui/field'
import { CellCover } from '@/components/map/CellCard'
import { TypePin, typesInUse } from '@/components/map/TypePin'
import { useData } from '@/hooks/useData'
import { neighborhoodCenter, recommend, type Preferences } from '@/lib/match'
import { getCurrentPosition } from '@/lib/geo'
import { PERIODS, WEEKDAYS_FULL, cn, formatDistance, formatMeeting, whatsappLink } from '@/lib/utils'
import type { LatLng } from '@/types'

const steps = ['Bairro', 'Dia', 'Horário', 'Perfil'] as const

export default function IdealCell() {
  const { cells, church, neighborhoods, loading } = useData()
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(false)
  const [prefs, setPrefs] = useState<Preferences>({ neighborhood: null, day: null, period: null, profile: null })
  const [gps, setGps] = useState<LatLng | null>(null)
  const [gpsMsg, setGpsMsg] = useState<string | null>(null)
  const [gpsBusy, setGpsBusy] = useState(false)

  useEffect(() => { document.title = 'Célula ideal para você · Encontre sua Célula' }, [])

  const profiles = useMemo(() => typesInUse(cells).filter((t) => t.key !== 'outros'), [cells])

  const origin = gps ?? (prefs.neighborhood ? neighborhoodCenter(cells, prefs.neighborhood) : null)
  const results = useMemo(() => recommend(cells, prefs, origin), [cells, prefs, origin])

  const askGps = async () => {
    setGpsBusy(true); setGpsMsg(null)
    try { setGps(await getCurrentPosition()); setGpsMsg('Localização obtida. Vamos considerar a distância até você.') }
    catch (e) { setGpsMsg(e instanceof Error ? e.message : 'Não foi possível obter a localização.') }
    finally { setGpsBusy(false) }
  }

  const reset = () => { setPrefs({ neighborhood: null, day: null, period: null, profile: null }); setStep(0); setDone(false); setGps(null); setGpsMsg(null) }
  const nextStep = () => (step < steps.length - 1 ? setStep(step + 1) : setDone(true))
  const contactChurch = church?.whatsapp ? whatsappLink(church.whatsapp, 'Olá! Usei o site Encontre sua Célula e não achei uma célula que encaixe na minha rotina. Podem me ajudar?') : null

  return (
    <div>
      <Header />
      <main className="min-h-screen bg-[#fbfaf8] pb-24 pt-28 sm:pt-32">
        <div className="mx-auto max-w-3xl px-5">
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold uppercase tracking-[.18em] text-brand-700"><Sparkles className="h-3.5 w-3.5" /> Recomendação</span>
            <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Encontre a célula ideal para você</h1>
            <p className="mt-3 text-ink-600">Responda 4 perguntas rápidas. Pode pular qualquer uma.</p>
          </div>

          {loading ? (
            <Skeleton className="mt-10 h-72 rounded-3xl" />
          ) : cells.length === 0 ? (
            <div className="mt-10 rounded-3xl border border-ink-100 bg-white p-8 text-center shadow-card">
              <HeartHandshake className="mx-auto h-10 w-10 text-brand-500" />
              <h2 className="mt-4 font-display text-2xl font-bold">As células ainda estão sendo cadastradas</h2>
              <p className="mt-2 text-ink-600">Logo você poderá encontrar a sua por aqui. Enquanto isso, a igreja te ajuda pessoalmente.</p>
              {contactChurch && <a href={contactChurch} target="_blank" rel="noreferrer" className={buttonClass('whatsapp', 'lg', 'mt-6')}><MessageCircle className="h-5 w-5" /> Falar com a igreja</a>}
            </div>
          ) : !done ? (
            <div className="mt-10 overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-card">
              <div className="flex gap-1 p-2">
                {steps.map((s, i) => (
                  <button key={s} onClick={() => setStep(i)} className={cn('flex-1 rounded-xl py-2 text-xs font-semibold transition sm:text-sm', i === step ? 'bg-ink-900 text-white' : i < step ? 'bg-brand-50 text-brand-700' : 'text-ink-400')}>
                    {i < step && <Check className="mr-1 inline h-3.5 w-3.5" />}{s}
                  </button>
                ))}
              </div>
              <div className="min-h-[260px] p-6 sm:p-8">
                <AnimatePresence mode="wait">
                  <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }}>
                    {step === 0 && (
                      <div className="space-y-4">
                        <h2 className="font-display text-2xl font-bold">Em qual bairro você mora?</h2>
                        <Select value={prefs.neighborhood ?? ''} onChange={(e) => setPrefs({ ...prefs, neighborhood: e.target.value || null })} aria-label="Seu bairro">
                          <option value="">Prefiro não informar</option>
                          {neighborhoods.map((n) => <option key={n} value={n}>{n}</option>)}
                        </Select>
                        <p className="text-sm text-ink-500">Só aparecem bairros que já têm células. Se o seu não está na lista, use a localização:</p>
                        <Button variant="outline" onClick={askGps} loading={gpsBusy}>{!gpsBusy && <Crosshair className="h-4 w-4" />} Usar minha localização</Button>
                        {gpsMsg && <p className="text-sm text-ink-600">{gpsMsg}</p>}
                      </div>
                    )}
                    {step === 1 && (
                      <div className="space-y-4">
                        <h2 className="font-display text-2xl font-bold">Qual o melhor dia para você?</h2>
                        <div className="flex flex-wrap gap-2">
                          {WEEKDAYS_FULL.map((d, i) => <Chip key={d} active={prefs.day === i} onClick={() => setPrefs({ ...prefs, day: prefs.day === i ? null : i })}>{d}</Chip>)}
                        </div>
                      </div>
                    )}
                    {step === 2 && (
                      <div className="space-y-4">
                        <h2 className="font-display text-2xl font-bold">Qual horário você tem livre?</h2>
                        <div className="grid gap-2 sm:grid-cols-3">
                          {PERIODS.map((p) => (
                            <button key={p.id} onClick={() => setPrefs({ ...prefs, period: prefs.period === p.id ? null : p.id })} className={cn('rounded-2xl border p-4 text-left transition', prefs.period === p.id ? 'border-ink-900 bg-ink-900 text-white' : 'border-ink-200 hover:border-ink-300')}>
                              <span className="block font-display text-lg font-bold">{p.label}</span>
                              <span className="text-sm opacity-70">{p.hint}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    {step === 3 && (
                      <div className="space-y-4">
                        <h2 className="font-display text-2xl font-bold">Para quem é a célula?</h2>
                        {profiles.length ? (
                          <div className="flex flex-wrap gap-2">
                            {profiles.map((t) => <Chip key={t.key} className="h-12 px-4 text-base" active={prefs.profile === t.label} onClick={() => setPrefs({ ...prefs, profile: prefs.profile === t.label ? null : t.label })}><TypePin type={t} size={30} className="-ml-2" />{t.label}</Chip>)}
                          </div>
                        ) : <p className="text-ink-500">As células ainda não têm perfil definido. Pode seguir.</p>}
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
              <div className="flex items-center justify-between border-t border-ink-100 p-4">
                <Button variant="ghost" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}><ArrowLeft className="h-4 w-4" /> Voltar</Button>
                <Button onClick={nextStep}>{step === steps.length - 1 ? 'Ver minhas células' : 'Próximo'} <ArrowRight className="h-4 w-4" /></Button>
              </div>
            </div>
          ) : (
            <div className="mt-10 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold">{results.length ? `${results.length} ${results.length === 1 ? 'célula combina' : 'células combinam'} com você` : 'Resultado'}</h2>
                <Button variant="ghost" size="sm" onClick={reset}><RotateCcw className="h-4 w-4" /> Refazer</Button>
              </div>
              {results.length === 0 ? (
                <div className="rounded-3xl border border-ink-100 bg-white p-8 text-center shadow-card">
                  <HeartHandshake className="mx-auto h-10 w-10 text-brand-500" />
                  <h3 className="mt-4 font-display text-2xl font-bold">Ainda não achamos uma célula com esse perfil</h3>
                  <p className="mx-auto mt-2 max-w-md text-ink-600">Mas não se preocupe: você é muito bem-vindo! Fale com a igreja que a gente encontra um lugar para você.</p>
                  <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
                    {contactChurch && <a href={contactChurch} target="_blank" rel="noreferrer" className={buttonClass('whatsapp', 'lg')}><MessageCircle className="h-5 w-5" /> Falar com a igreja</a>}
                    <Link to="/mapa" className={buttonClass('outline', 'lg')}>Ver todas no mapa</Link>
                  </div>
                </div>
              ) : (
                results.map((r, i) => (
                  <motion.div key={r.cell.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                    <Link to={`/mapa?celula=${r.cell.id}`} className="group flex gap-4 rounded-3xl border border-ink-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-card">
                      <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl"><CellCover cell={r.cell} /></div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-lg font-bold leading-tight">{r.cell.name}</h3>
                          <span className={cn('shrink-0 rounded-full px-2.5 py-1 text-xs font-bold', r.score >= 75 ? 'bg-emerald-50 text-emerald-700' : r.score >= 40 ? 'bg-brand-50 text-brand-700' : 'bg-ink-100 text-ink-600')}>{r.score}% compatível</span>
                        </div>
                        <p className="mt-1 text-sm text-ink-500">{r.cell.neighborhood} · {formatMeeting(r.cell)}{r.km !== null && ` · ${formatDistance(r.km)}`}</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {r.reasons.map((x) => <span key={x} className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700"><Check className="h-3 w-3" />{x}</span>)}
                          {r.misses.map((x) => <span key={x} className="rounded-md bg-ink-50 px-2 py-0.5 text-xs text-ink-500">{x}</span>)}
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
