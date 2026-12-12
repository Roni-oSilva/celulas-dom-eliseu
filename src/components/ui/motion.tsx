import { useRef, type ReactNode } from 'react'
import { motion, useMotionTemplate, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { cn } from '@/lib/utils'

const ease = [0.22, 1, 0.36, 1] as const

/** Barra fina no topo que acompanha a rolagem da página. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 })
  return <motion.div style={{ scaleX }} className="fixed inset-x-0 top-0 z-[1100] h-[3px] origin-left bg-gradient-to-r from-brand-400 via-brand-500 to-brand-700" aria-hidden />
}

/** Título que aparece palavra por palavra ao entrar na tela. */
export function WordsReveal({ text, className, highlight }: { text: string; className?: string; highlight?: string }) {
  const words = text.split(' ')
  const hl = new Set((highlight ?? '').split(' ').filter(Boolean))
  return (
    <motion.span className={cn('inline', className)} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-80px' }} transition={{ staggerChildren: 0.06 }} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom" aria-hidden>
          <motion.span
            className={cn('inline-block', hl.has(w.replace(/[.,]/g, '')) && 'text-brand-500')}
            variants={{ hidden: { y: '110%', rotate: 4 }, show: { y: 0, rotate: 0, transition: { duration: 0.7, ease } } }}
          >
            {w}
          </motion.span>
          {i < words.length - 1 && ' '}
        </span>
      ))}
    </motion.span>
  )
}

/** Faixa infinita com os valores da plataforma. */
export function Marquee({ items, className }: { items: string[]; className?: string }) {
  const row = [...items, ...items]
  return (
    <div className={cn('group relative flex overflow-hidden', className)} aria-label={items.join(', ')}>
      {[0, 1].map((k) => (
        <div key={k} className="flex shrink-0 animate-marquee items-center gap-10 pr-10 group-hover:[animation-play-state:paused]" aria-hidden>
          {row.map((t, i) => (
            <span key={i} className="flex items-center gap-10 whitespace-nowrap font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
              {t}
              <svg viewBox="0 0 24 24" className="h-6 w-6 text-brand-500 sm:h-8 sm:w-8" fill="currentColor"><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" /></svg>
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}

/** Card com brilho que segue o cursor e leve inclinação 3D. */
export function SpotlightCard({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const mx = useMotionValue(-200)
  const my = useMotionValue(-200)
  const rx = useSpring(0, { stiffness: 200, damping: 20 })
  const ry = useSpring(0, { stiffness: 200, damping: 20 })
  const bg = useMotionTemplate`radial-gradient(260px circle at ${mx}px ${my}px, rgba(255,106,16,.14), transparent 70%)`

  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const r = ref.current!.getBoundingClientRect()
    const x = e.clientX - r.left
    const y = e.clientY - r.top
    mx.set(x); my.set(y)
    ry.set(((x / r.width) - 0.5) * 8)
    rx.set(-((y / r.height) - 0.5) * 8)
  }
  const leave = () => { mx.set(-200); my.set(-200); rx.set(0); ry.set(0) }

  return (
    <motion.div ref={ref} onPointerMove={move} onPointerLeave={leave} style={{ rotateX: rx, rotateY: ry, transformPerspective: 800 }} className={cn('relative', className)}>
      <motion.div className="pointer-events-none absolute inset-0 rounded-[inherit]" style={{ background: bg }} />
      {children}
    </motion.div>
  )
}

/** Movimento sutil acompanhando o mouse (profundidade no hero). */
export function useMouseParallax() {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 60, damping: 18 })
  const sy = useSpring(y, { stiffness: 60, damping: 18 })
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
    x.set((e.clientX - r.left) / r.width - 0.5)
    y.set((e.clientY - r.top) / r.height - 0.5)
  }
  return { sx, sy, onMove }
}

export function useDepth(v: MotionValue<number>, px: number) {
  return useTransform(v, (n) => n * px)
}

/** Linha que se desenha conforme a rolagem. */
export function DrawLine({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 45%'] })
  const scaleX = useSpring(scrollYProgress, { stiffness: 90, damping: 25 })
  return (
    <div ref={ref} className={cn('h-[2px] bg-ink-100', className)} aria-hidden>
      <motion.div style={{ scaleX }} className="h-full origin-left bg-gradient-to-r from-brand-300 via-brand-500 to-brand-600" />
    </div>
  )
}

/** Botão “magnético”: puxa levemente em direção ao cursor. */
export function Magnetic({ children, strength = 0.25 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const x = useSpring(0, { stiffness: 220, damping: 15 })
  const y = useSpring(0, { stiffness: 220, damping: 15 })
  return (
    <motion.div
      ref={ref}
      className="inline-block"
      style={{ x, y }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = ref.current!.getBoundingClientRect()
        x.set((e.clientX - r.left - r.width / 2) * strength)
        y.set((e.clientY - r.top - r.height / 2) * strength)
      }}
      onPointerLeave={() => { x.set(0); y.set(0) }}
    >
      {children}
    </motion.div>
  )
}
