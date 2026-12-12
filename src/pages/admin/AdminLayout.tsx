import { useEffect } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Church, ExternalLink, MapPin, LayoutDashboard, Loader2, LogOut, Plus, Users } from 'lucide-react'
import { Logo } from '@/components/layout/Logo'
import { buttonClass } from '@/components/ui/button'
import { useAdmin } from '@/hooks/useAdmin'
import { useData } from '@/hooks/useData'
import { isSupabaseConfigured } from '@/lib/api'
import { cn } from '@/lib/utils'

const nav = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/celulas', label: 'Células', icon: Users, end: false },
  { to: '/admin/posicionar', label: 'Posicionar no mapa', icon: MapPin, end: false },
  { to: '/admin/igreja', label: 'Igreja', icon: Church, end: false },
]

export default function AdminLayout() {
  const { checking, isAdmin, session, logout } = useAdmin()
  const { church } = useData()
  const loc = useLocation()

  // não contar visitas do admin nas estatísticas públicas
  useEffect(() => {
    if (isAdmin) sessionStorage.setItem('esc:admin-preview', '1')
  }, [isAdmin])

  if (checking) return <div className="grid min-h-dvh place-items-center"><Loader2 className="h-8 w-8 animate-spin text-brand-500" /></div>
  if (!isAdmin) return <Navigate to="/admin/login" replace state={{ from: loc.pathname }} />

  return (
    <div className="min-h-dvh bg-[#f6f5f2] lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-ink-100 bg-white p-5 lg:flex">
        <Link to="/"><Logo src={church?.logo_url} /></Link>
        <p className="mt-6 px-3 text-[11px] font-bold uppercase tracking-[.18em] text-ink-400">Painel</p>
        <nav className="mt-2 space-y-1">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => cn('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition', isActive ? 'bg-ink-900 text-white' : 'text-ink-600 hover:bg-ink-50')}>
              <n.icon className="h-4.5 w-4.5 h-[18px] w-[18px]" /> {n.label}
            </NavLink>
          ))}
        </nav>
        <Link to="/admin/celulas/nova" className={buttonClass('primary', 'md', 'mt-5')}><Plus className="h-4 w-4" /> Nova célula</Link>
        <div className="mt-auto space-y-2">
          <Link to="/mapa" target="_blank" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink-600 hover:bg-ink-50"><ExternalLink className="h-4 w-4" /> Ver mapa público</Link>
          <div className="rounded-xl bg-ink-50 p-3">
            <p className="truncate text-xs font-semibold text-ink-700">{session?.email}</p>
            <p className="text-[11px] text-ink-500">{isSupabaseConfigured ? 'Conectado ao Supabase' : 'Modo local (teste)'}</p>
            <button onClick={logout} className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-red-600"><LogOut className="h-3.5 w-3.5" /> Sair</button>
          </div>
        </div>
      </aside>

      {/* mobile */}
      <header className="sticky top-0 z-50 border-b border-ink-100 bg-white/90 backdrop-blur lg:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          <Link to="/admin" className="font-display font-extrabold">Painel · Células</Link>
          <button onClick={logout} className="flex items-center gap-1.5 text-sm font-semibold text-ink-600"><LogOut className="h-4 w-4" /> Sair</button>
        </div>
        <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-2">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => cn('flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold', isActive ? 'bg-ink-900 text-white' : 'text-ink-600')}>
              <n.icon className="h-4 w-4" /> {n.label}
            </NavLink>
          ))}
          <NavLink to="/admin/celulas/nova" className="flex shrink-0 items-center gap-1.5 rounded-full bg-brand-500 px-3.5 py-1.5 text-sm font-semibold text-white"><Plus className="h-4 w-4" /> Nova</NavLink>
        </nav>
      </header>

      <main className="min-w-0 p-4 sm:p-8">
        {!isSupabaseConfigured && (
          <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <b>Modo local:</b> tudo que você cadastrar agora fica salvo apenas neste navegador. Para publicar para todos, configure o Supabase (veja o README).
          </div>
        )}
        <motion.div key={loc.pathname} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
          <Outlet />
        </motion.div>
      </main>
    </div>
  )
}
