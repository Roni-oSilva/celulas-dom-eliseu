import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X, MapPin } from 'lucide-react'
import { Logo } from './Logo'
import { buttonClass } from '@/components/ui/button'
import { useData } from '@/hooks/useData'
import { cn } from '@/lib/utils'

const links = [
  { to: '/', label: 'Início' },
  { to: '/mapa', label: 'Encontrar célula' },
  { to: '/#como-funciona', label: 'Como funciona' },
  { to: '/#sobre', label: 'Sobre' },
]

export function Header({ overlay = false }: { overlay?: boolean }) {
  const { church } = useData()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [overHero, setOverHero] = useState(overlay)
  const loc = useLocation()

  useEffect(() => setOpen(false), [loc.pathname, loc.hash])
  useEffect(() => {
    const fn = () => { setScrolled(window.scrollY > 12); setOverHero(overlay && window.scrollY < window.innerHeight - 64) }
    fn()
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [overlay])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  // sobre o hero escuro: vidro escuro com texto claro; no resto: vidro claro
  const solid = !overHero || open

  return (
    <header className={cn('fixed inset-x-0 top-0 z-[1000] transition-all duration-300', solid ? 'bg-white/85 shadow-[0_1px_0_rgba(0,0,0,.06)] backdrop-blur-xl' : scrolled ? 'bg-ink-950/60 shadow-[0_1px_0_rgba(255,255,255,.06)] backdrop-blur-xl' : 'bg-transparent')}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-20 sm:px-6">
        <Link to="/" aria-label="Página inicial"><Logo src={church?.logo_url} light={!solid} /></Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Principal">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end
              className={({ isActive }) =>
                cn('rounded-full px-4 py-2 text-sm font-medium transition', solid ? 'hover:bg-ink-900/5' : 'hover:bg-white/10', isActive && !l.to.includes('#') ? (solid ? 'text-brand-600' : 'text-brand-300') : solid ? 'text-ink-700' : 'text-white/80')
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link to="/mapa" className={buttonClass('primary', 'md', 'hidden sm:inline-flex')}>
            <MapPin className="h-4 w-4" /> Encontrar minha célula
          </Link>
          <button className={cn('grid h-11 w-11 place-items-center rounded-full lg:hidden', solid ? 'hover:bg-ink-900/5' : 'text-white hover:bg-white/10')} onClick={() => setOpen((v) => !v)} aria-label={open ? 'Fechar menu' : 'Abrir menu'} aria-expanded={open}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={open ? 'x' : 'm'} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.18 }}>
                {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'calc(100dvh - 4rem)', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden bg-white lg:hidden"
            aria-label="Menu móvel"
          >
            <div className="flex h-full flex-col px-6 pb-10 pt-6">
              {links.map((l, i) => (
                <motion.div key={l.to} initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.06 * i + 0.1 }}>
                  <Link to={l.to} className="block border-b border-ink-100 py-4 font-display text-3xl font-bold text-ink-900">{l.label}</Link>
                </motion.div>
              ))}
              <motion.div className="mt-auto" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.35 }}>
                <Link to="/mapa" className={buttonClass('primary', 'lg', 'w-full')}><MapPin className="h-5 w-5" /> ENCONTRAR MINHA CÉLULA</Link>
              </motion.div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
