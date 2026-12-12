import { cn } from '@/lib/utils'

export function LogoMark({ src, className }: { src?: string | null; className?: string }) {
  if (src) return <img src={src} alt="Logo da Igreja do Evangelho Pleno" className={cn('h-10 w-10 rounded-xl object-cover', className)} />
  return (
    <svg viewBox="0 0 40 40" className={cn('h-10 w-10', className)} aria-hidden>
      <rect width="40" height="40" rx="12" fill="#ff6a10" />
      <path d="M20 8c-5.2 0-9.4 4-9.4 9.1C10.6 23.9 20 33 20 33s9.4-9.1 9.4-15.9C29.4 12 25.2 8 20 8z" fill="#fff" />
      <path d="M20 12.5v9M15.5 16.5h9" stroke="#ff6a10" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  )
}

export function Logo({ src, light, className }: { src?: string | null; light?: boolean; className?: string }) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <LogoMark src={src} />
      <span className="leading-none">
        <span className={cn('block font-display text-[15px] font-extrabold tracking-tight', light ? 'text-white' : 'text-ink-900')}>Encontre sua Célula</span>
        <span className={cn('mt-1 block text-[11px] font-medium', light ? 'text-white/60' : 'text-ink-500')}>Igreja do Evangelho Pleno</span>
      </span>
    </span>
  )
}
