import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { buttonClass } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div><Header />
      <main className="grid min-h-dvh place-items-center px-6 text-center">
        <div>
          <Compass className="mx-auto h-14 w-14 text-brand-500" />
          <h1 className="mt-6 font-display text-5xl font-extrabold">Página não encontrada</h1>
          <p className="mt-3 text-ink-600">Mas o caminho até a sua célula continua aberto.</p>
          <Link to="/mapa" className={buttonClass('primary', 'lg', 'mt-8')}>Ir para o mapa</Link>
        </div>
      </main>
    </div>
  )
}
