import { Suspense, lazy, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { DataProvider } from '@/hooks/useData'
import { ToastProvider } from '@/hooks/useToast'
import { AdminProvider } from '@/hooks/useAdmin'
import Home from '@/pages/Home'

const MapPage = lazy(() => import('@/pages/MapPage'))
const IdealCell = lazy(() => import('@/pages/IdealCell'))
const CellDetail = lazy(() => import('@/pages/CellDetail'))
const NotFound = lazy(() => import('@/pages/NotFound'))
const AdminLogin = lazy(() => import('@/pages/admin/AdminLogin'))
const AdminLayout = lazy(() => import('@/pages/admin/AdminLayout'))
const AdminDashboard = lazy(() => import('@/pages/admin/AdminDashboard'))
const AdminCells = lazy(() => import('@/pages/admin/AdminCells'))
const AdminCellForm = lazy(() => import('@/pages/admin/AdminCellForm'))
const AdminChurch = lazy(() => import('@/pages/admin/AdminChurch'))
const AdminPlace = lazy(() => import('@/pages/admin/AdminPlace'))

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 80)
      return () => clearTimeout(t)
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

/** Tela de carregamento com o pino da marca “quicando”. */
const Fallback = () => (
  <div className="grid min-h-dvh place-items-center bg-[#fbfaf8]" role="status" aria-label="Carregando">
    <div className="flex flex-col items-center">
      <motion.svg viewBox="0 0 40 40" className="h-14 w-14" animate={{ y: [0, -14, 0] }} transition={{ repeat: Infinity, duration: 0.9, ease: 'easeInOut' }}>
        <path d="M20 4c-6.6 0-12 5.1-12 11.6C8 24.3 20 36 20 36s12-11.7 12-20.4C32 9.1 26.6 4 20 4z" fill="#ff6a10" />
        <path d="M20 10v9M15.5 14.5h9" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      </motion.svg>
      <motion.span className="mt-1 h-2 w-8 rounded-full bg-ink-900/15" animate={{ scaleX: [1, 0.55, 1], opacity: [0.5, 0.25, 0.5] }} transition={{ repeat: Infinity, duration: 0.9, ease: 'easeInOut' }} />
      <span className="mt-4 text-sm font-medium text-ink-500">Carregando…</span>
    </div>
  </div>
)

// só opacidade: mover o container quebraria o cabeçalho fixo
function Page({ children }: { children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.28, ease: 'easeOut' }}>
      {children}
    </motion.div>
  )
}

function AnimatedRoutes() {
  const location = useLocation()
  // o painel inteiro conta como uma “página” para não piscar o menu lateral
  const key = location.pathname.startsWith('/admin') && location.pathname !== '/admin/login' ? 'admin' : location.pathname
  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={key}>
        <Route path="/" element={<Page><Home /></Page>} />
        <Route path="/mapa" element={<Page><MapPage /></Page>} />
        <Route path="/celula-ideal" element={<Page><IdealCell /></Page>} />
        <Route path="/celula/:id" element={<Page><CellDetail /></Page>} />
        <Route path="/admin/login" element={<Page><AdminLogin /></Page>} />
        <Route path="/admin" element={<Page><AdminLayout /></Page>}>
          <Route index element={<AdminDashboard />} />
          <Route path="celulas" element={<AdminCells />} />
          <Route path="celulas/nova" element={<AdminCellForm />} />
          <Route path="celulas/:id" element={<AdminCellForm />} />
          <Route path="igreja" element={<AdminChurch />} />
          <Route path="posicionar" element={<AdminPlace />} />
        </Route>
        <Route path="*" element={<Page><NotFound /></Page>} />
      </Routes>
    </AnimatePresence>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
    <ToastProvider>
      <DataProvider>
        <AdminProvider>
          <ScrollManager />
          <Suspense fallback={<Fallback />}>
            <AnimatedRoutes />
          </Suspense>
        </AdminProvider>
      </DataProvider>
    </ToastProvider>
    </MotionConfig>
  )
}
