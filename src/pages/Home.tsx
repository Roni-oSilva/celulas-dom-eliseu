import { useEffect, useMemo, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, BookOpen, CalendarDays, Hand, HeartHandshake, Home as HomeIcon, MapPin, MessageCircle, MousePointerClick, Search, Sparkles, Sprout, Users } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { buttonClass } from '@/components/ui/button'
import { Reveal } from '@/components/ui/misc'
import { Counter } from '@/components/home/Counter'
import { DrawLine, Magnetic, Marquee, ScrollProgress, SpotlightCard, WordsReveal, useDepth, useMouseParallax } from '@/components/ui/motion'
import { TypePin } from '@/components/map/TypePin'
import { CELL_TYPES } from '@/lib/cellTypes'
import { useData } from '@/hooks/useData'
import { WEEKDAYS_FULL, formatTime } from '@/lib/utils'
import type { Cell } from '@/types'


function nextMeeting(cells: Cell[]) {
  if (!cells.length) return null
  const now = new Date()
  const nowMin = now.getDay() * 1440 + now.getHours() * 60 + now.getMinutes()
  let best: { cell: Cell; diff: number } | null = null
  for (const c of cells) {
    const [h, m] = c.meeting_time.split(':').map(Number)
    let t = c.meeting_day * 1440 + h * 60 + m
    if (t < nowMin) t += 7 * 1440
    const diff = t - nowMin
    if (!best || diff < best.diff) best = { cell: c, diff }
  }
  return best
}

const ease = [0.22, 1, 0.36, 1] as const

export default function Home() {
  const { cells, neighborhoods, loading } = useData()
  useEffect(() => { document.title = 'Encontre sua Célula · Igreja do Evangelho Pleno' }, [])

  const stats = useMemo(() => {
    const days = new Set(cells.map((c) => c.meeting_day)).size
    const withCount = cells.filter((c) => c.participants_count != null)
    const people = withCount.reduce((s, c) => s + (c.participants_count ?? 0), 0)
    return [
      { label: 'Células cadastradas', value: cells.length, icon: Users },
      { label: 'Bairros alcançados', value: neighborhoods.length, icon: MapPin },
      { label: 'Dias com encontros', value: days, icon: CalendarDays },
      ...(withCount.length ? [{ label: 'Pessoas conectadas', value: people, icon: HeartHandshake }] : []),
    ]
  }, [cells, neighborhoods])

  const next = nextMeeting(cells)

  // profundidade no hero: mouse + rolagem
  const heroRef = useRef<HTMLElement>(null)
  const { sx, sy, onMove } = useMouseParallax()
  const glowX = useDepth(sx, 90), glowY = useDepth(sy, 70)
  const cardX = useDepth(sx, -22), cardY = useDepth(sy, -16)
  const card2X = useDepth(sx, 30), card2Y = useDepth(sy, 22)
  const { scrollYProgress: heroScroll } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const bgScale = useTransform(heroScroll, [0, 1], [1, 1.15])
  const textY = useTransform(heroScroll, [0, 1], [0, 120])
  const textOpacity = useTransform(heroScroll, [0, 0.8], [1, 0])

  return (
    <div className="overflow-x-clip">
      <ScrollProgress />
      <Header overlay />

      {/* ============================ HERO */}
      <section ref={heroRef} onPointerMove={onMove} className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-ink-950 pt-24 text-white">
        {/* fundo: pontilhado sutil que some nas bordas */}
        <motion.div
          aria-hidden
          style={{ scale: bgScale }}
          className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(rgba(255,255,255,.09)_1px,transparent_1px)] [background-size:26px_26px] [mask-image:radial-gradient(ellipse_70%_60%_at_60%_45%,#000_30%,transparent_80%)]"
        />
        <motion.div style={{ x: glowX, y: glowY }} className="pointer-events-none absolute -left-32 top-1/3 z-[1] h-[480px] w-[480px] rounded-full bg-brand-500/25 blur-[120px]" />
        <motion.div style={{ x: card2X, y: card2Y }} className="pointer-events-none absolute -right-40 bottom-0 z-[1] h-[360px] w-[360px] rounded-full bg-brand-700/20 blur-[110px]" />
        <div className="grain pointer-events-none absolute inset-0 z-[1]" />

        <div className="relative z-[2] mx-auto grid w-full max-w-7xl items-center gap-12 px-5 pb-16 sm:px-6 lg:grid-cols-[1.25fr_.75fr]">
          <motion.div style={{ y: textY, opacity: textOpacity }}>
            <motion.span initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[.18em] text-brand-300 backdrop-blur">
              <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" /></span>
              Dom Eliseu · Pará
            </motion.span>
            <h1 className="mt-6 font-display text-[44px] font-extrabold leading-[.98] tracking-tight text-balance sm:text-6xl lg:text-[80px]">
              {['Não caminhe', 'sozinho.'].map((w, i) => (
                <motion.span key={w} className="block" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 + i * 0.1, ease }}>{w}</motion.span>
              ))}
              <motion.span className="mt-2 block bg-gradient-to-r from-brand-300 via-brand-500 to-brand-400 bg-clip-text text-[0.62em] leading-[1.05] text-transparent" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.32, ease }}>
                Existe uma célula esperando por você.
              </motion.span>
            </h1>
            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.5, ease }} className="mt-6 max-w-xl text-lg leading-relaxed text-white/70">
              Descubra grupos de comunhão perto de você, conheça pessoas e encontre seu lugar na família do Evangelho Pleno.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.62, ease }} className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link to="/mapa" className={buttonClass('primary', 'lg', 'group')}>
                <MapPin className="h-5 w-5" /> Encontrar minha célula <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
              </Link>
              <Link to="/#sobre" className={buttonClass('outline', 'lg', 'border-white/20 bg-white/5 text-white backdrop-blur hover:border-white/40 hover:bg-white/10')}>
                Conhecer as células
              </Link>
            </motion.div>
          </motion.div>

          {/* cartões flutuantes com dados reais */}
          <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.9, delay: 0.5, ease }} className="relative hidden lg:block">
            <motion.div style={{ x: cardX, y: cardY }}>
            <div className="animate-float rounded-3xl border border-white/10 bg-white/[.07] p-5 shadow-2xl backdrop-blur-xl">
              {loading ? (
                <div className="h-28 animate-pulse rounded-2xl bg-white/10" />
              ) : next ? (
                <>
                  <p className="text-xs font-semibold uppercase tracking-[.18em] text-brand-300">Próximo encontro</p>
                  <h3 className="mt-2 font-display text-2xl font-bold">{next.cell.name}</h3>
                  <p className="mt-1 text-sm text-white/60">{next.cell.neighborhood}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="rounded-full bg-brand-500 px-3 py-1.5 text-sm font-semibold">{WEEKDAYS_FULL[next.cell.meeting_day]} · {formatTime(next.cell.meeting_time)}</span>
                    <Link to={`/mapa?celula=${next.cell.id}`} className="text-sm font-semibold text-white/80 hover:text-white">Ver no mapa →</Link>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-xs font-semibold uppercase tracking-[.18em] text-brand-300">Mapa de células</p>
                  <h3 className="mt-2 font-display text-2xl font-bold">Em breve, as células da igreja aparecem aqui.</h3>
                  <p className="mt-2 text-sm text-white/60">Cada ponto no mapa será uma casa de portas abertas para você.</p>
                </>
              )}
            </div>
            </motion.div>
            <motion.div style={{ x: card2X, y: card2Y }} className="absolute -right-4 -top-20">
              <div className="rounded-2xl border border-white/10 bg-ink-900/80 px-4 py-3 shadow-xl backdrop-blur-xl" style={{ animation: 'float 7s ease-in-out infinite 1.6s' }}>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[.18em] text-white/50">Células para</p>
                <div className="flex gap-3">
                  {CELL_TYPES.map((t, i) => (
                    <motion.span key={t.key} className="flex flex-col items-center gap-1 text-[11px] text-white/80" initial={{ opacity: 0, y: 10, scale: 0.6 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 1.1 + i * 0.12, type: 'spring', stiffness: 260, damping: 14 }}>
                      <TypePin type={t} size={34} />{t.label}
                    </motion.span>
                  ))}
                </div>
              </div>
            </motion.div>
            <div className="absolute -bottom-10 -left-10 rounded-2xl border border-white/10 bg-ink-900/80 px-4 py-3 shadow-xl backdrop-blur-xl" style={{ animation: 'float 6s ease-in-out infinite .8s' }}>
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500"><Users className="h-5 w-5" /></span>
                <div>
                  <p className="font-display text-xl font-bold leading-none">{cells.length}</p>
                  <p className="mt-1 text-xs text-white/60">{cells.length === 1 ? 'célula no mapa' : 'células no mapa'}</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <Link to="/#sobre" aria-label="Rolar para baixo" className="absolute bottom-6 left-1/2 z-[2] hidden -translate-x-1/2 sm:block">
          <span className="flex h-11 w-7 justify-center rounded-full border-2 border-white/25 pt-2"><motion.span className="h-2 w-1 rounded-full bg-white/70" animate={{ y: [0, 12, 0] }} transition={{ repeat: Infinity, duration: 1.8 }} /></span>
        </Link>
      </section>

      {/* ============================ VALORES (faixa animada) */}
      <div className="relative z-10 bg-[linear-gradient(to_bottom,#0f0e0d_50%,#fff_50%)] py-6">
        <div className="-rotate-2 bg-brand-500 py-5 text-white shadow-glow">
          <Marquee items={['Comunhão', 'Acolhimento', 'Unidade', 'Fé', 'Juventude', 'Conexão', 'Pertencimento']} />
        </div>
      </div>

      {/* ============================ SOBRE */}
      <section id="sobre" className="relative scroll-mt-20 bg-white py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-end">
            <Reveal>
              <p className="text-sm font-bold uppercase tracking-[.2em] text-brand-600">O que é uma célula</p>
              <h2 className="mt-4 font-display text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl"><WordsReveal text="Mais do que um encontro, uma família." highlight="uma família" /></h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="text-lg leading-relaxed text-ink-600">
                Células são pequenos grupos que se reúnem durante a semana, nas casas, em diferentes bairros de Dom Eliseu. Ali tem conversa de verdade, oração, a Palavra e gente que se importa com você.
                É onde a igreja deixa de ser multidão e passa a ser família — e onde cada pessoa encontra espaço para criar laços e crescer na fé.
              </p>
            </Reveal>
          </div>

          <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: HeartHandshake, t: 'Comunhão', d: 'Amizades sinceras e um lugar onde você é conhecido pelo nome.' },
              { icon: BookOpen, t: 'Discipulado', d: 'A Palavra estudada de perto, com espaço para perguntas.' },
              { icon: Hand, t: 'Oração', d: 'Gente que ora por você e com você, nas lutas e nas vitórias.' },
              { icon: Sprout, t: 'Crescimento', d: 'Passos reais de fé, servindo e sendo cuidado.' },
            ].map((v, i) => (
              <Reveal key={v.t} delay={i * 0.08}>
                <SpotlightCard className="group h-full overflow-hidden rounded-3xl border border-ink-100 bg-[#fbfaf8] p-6 transition-[border-color,background-color,box-shadow] duration-300 hover:border-brand-200 hover:bg-white hover:shadow-card">
                  <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-ink-900 text-brand-400 transition duration-500 group-hover:rotate-[-8deg] group-hover:scale-110 group-hover:bg-brand-500 group-hover:text-white"><v.icon className="h-6 w-6" /></span>
                  <h3 className="relative mt-5 font-display text-xl font-bold">{v.t}</h3>
                  <p className="relative mt-2 text-sm leading-relaxed text-ink-600">{v.d}</p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============================ ESTATÍSTICAS */}
      <section className="relative overflow-hidden bg-ink-950 py-20 text-white">
        <div className="pointer-events-none absolute -right-20 top-0 h-80 w-80 rounded-full bg-brand-500/20 blur-[100px]" />
        <div className="relative mx-auto max-w-7xl px-5 sm:px-6">
          <div className={`grid gap-px overflow-hidden rounded-3xl bg-white/10 ${stats.length === 4 ? 'grid-cols-2 lg:grid-cols-4' : 'grid-cols-1 sm:grid-cols-3'}`}>
            {stats.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.08} className="bg-ink-950 p-6 sm:p-8">
                <s.icon className="h-6 w-6 text-brand-500" />
                <p className="mt-4 font-display text-5xl font-extrabold tracking-tight sm:text-6xl">{loading ? '–' : <Counter value={s.value} />}</p>
                <p className="mt-2 text-sm text-white/60">{s.label}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============================ COMO FUNCIONA */}
      <section id="como-funciona" className="scroll-mt-20 bg-[#fbfaf8] py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <Reveal className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-[.2em] text-brand-600">Como funciona</p>
            <h2 className="mt-4 font-display text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-5xl"><WordsReveal text="Em poucos passos você chega na sua célula." highlight="sua célula" /></h2>
          </Reveal>
          <ol className="relative mt-14 grid gap-5 md:grid-cols-4">
            <DrawLine className="absolute left-8 right-8 top-8 hidden md:block" />
            {[
              { icon: Search, t: 'Pesquise', d: 'Digite seu bairro ou use sua localização (só se você quiser).' },
              { icon: MapPin, t: 'Veja no mapa', d: 'Os pontos laranja são as células espalhadas por Dom Eliseu.' },
              { icon: MousePointerClick, t: 'Conheça', d: 'Toque numa célula e veja dia, horário, líder e público.' },
              { icon: MessageCircle, t: 'Fale com a gente', d: 'Toque em “Quero participar” e chame no WhatsApp.' },
            ].map((s, i) => (
              <Reveal key={s.t} delay={i * 0.1}>
                <li className="relative list-none">
                  <span className="relative z-10 grid h-16 w-16 place-items-center rounded-2xl bg-white text-brand-600 shadow-card ring-1 ring-ink-100">
                    <s.icon className="h-7 w-7" />
                    <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-ink-900 text-xs font-bold text-white">{i + 1}</span>
                  </span>
                  <h3 className="mt-5 font-display text-xl font-bold">{s.t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-600">{s.d}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ============================ CÉLULA IDEAL */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <Reveal>
            <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-brand-500 to-brand-700 p-8 text-white sm:p-14">
              <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 40, ease: 'linear' }} className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full border-[40px] border-dashed border-white/10" />
              <motion.div animate={{ scale: [1, 1.12, 1] }} transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }} className="pointer-events-none absolute -bottom-24 right-40 h-56 w-56 rounded-full border-[30px] border-white/10" />
              <div className="relative max-w-xl">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-[.18em]"><Sparkles className="h-3.5 w-3.5" /> Recomendação</span>
                <h2 className="mt-5 font-display text-3xl font-extrabold leading-tight sm:text-5xl">Encontre a célula ideal para você</h2>
                <p className="mt-4 text-white/85">Conte seu bairro, o melhor dia e horário e o seu perfil. A gente mostra as células que combinam com a sua rotina.</p>
                <Link to="/celula-ideal" className={buttonClass('dark', 'lg', 'mt-8 group')}>Começar agora <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" /></Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============================ CTA */}
      <section className="relative overflow-hidden bg-[#fbfaf8] py-28 text-center">
        <div className="mx-auto max-w-3xl px-5">
          <Reveal>
            <HomeIcon className="mx-auto h-10 w-10 text-brand-500" />
            <h2 className="mt-6 font-display text-4xl font-extrabold tracking-tight sm:text-6xl"><WordsReveal text="Seu próximo passo começa aqui." highlight="começa aqui" /></h2>
            <p className="mx-auto mt-5 max-w-xl text-lg text-ink-600">“Existe um lugar preparado para você. Encontre sua célula e faça parte dessa família.”</p>
            <div className="mt-10"><Magnetic><Link to="/mapa" className={buttonClass('primary', 'lg', 'h-16 px-10 text-lg')}><MapPin className="h-5 w-5" /> ENCONTRE SUA CÉLULA</Link></Magnetic></div>
          </Reveal>
        </div>
      </section>

      <Footer />
    </div>
  )
}
