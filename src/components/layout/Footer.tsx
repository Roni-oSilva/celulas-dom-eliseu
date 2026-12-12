import { Link } from 'react-router-dom'
import { AtSign, MapPin, MessageCircle, Phone } from 'lucide-react'
import { Logo } from './Logo'
import { useData } from '@/hooks/useData'
import { formatPhone, whatsappLink } from '@/lib/utils'

export function Footer() {
  const { church } = useData()
  return (
    <footer className="relative overflow-hidden bg-ink-950 text-white">
      <div className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-6 py-16 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo src={church?.logo_url} light />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/60">
            Há um lugar para você. Encontre sua célula, viva a comunhão e cresça em família.
          </p>
        </div>
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[.2em] text-white/40">Navegar</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-white/80">
            <li><Link className="hover:text-brand-400" to="/mapa">Mapa de células</Link></li>
            <li><Link className="hover:text-brand-400" to="/celula-ideal">Célula ideal para você</Link></li>
            <li><Link className="hover:text-brand-400" to="/#como-funciona">Como funciona</Link></li>
            <li><Link className="hover:text-brand-400" to="/#sobre">Sobre</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[.2em] text-white/40">Igreja</h4>
          <ul className="mt-4 space-y-3 text-sm text-white/80">
            <li className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />{church?.address || 'Dom Eliseu – PA'}</li>
            {church?.phone && <li><a className="flex gap-2 hover:text-brand-400" href={`tel:${church.phone}`}><Phone className="h-4 w-4 text-brand-400" />{formatPhone(church.phone)}</a></li>}
            {church?.whatsapp && <li><a className="flex gap-2 hover:text-brand-400" target="_blank" rel="noreferrer" href={whatsappLink(church.whatsapp, 'Olá! Vim pelo site Encontre sua Célula.')}><MessageCircle className="h-4 w-4 text-brand-400" />WhatsApp da igreja</a></li>}
            {church?.instagram && <li><a className="flex gap-2 hover:text-brand-400" target="_blank" rel="noreferrer" href={`https://instagram.com/${church.instagram.replace(/^@/, '')}`}><AtSign className="h-4 w-4 text-brand-400" />@{church.instagram.replace(/^@/, '')}</a></li>}
          </ul>
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-6 py-6 text-xs text-white/40 sm:flex-row">
          <span>© {new Date().getFullYear()} {church?.name ?? 'Igreja do Evangelho Pleno'} · Dom Eliseu – PA</span>
          <Link to="/admin" className="hover:text-white/70">Área administrativa</Link>
        </div>
      </div>
    </footer>
  )
}
