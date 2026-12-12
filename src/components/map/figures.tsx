import type { CSSProperties } from 'react'

/** Silhuetas no estilo de placa: reconhecíveis à primeira vista, mesmo bem pequenas. */
export interface FigureProps { color?: string; size?: number; className?: string; style?: CSSProperties; strokeWidth?: number; 'aria-hidden'?: boolean }

const base = ({ color = 'currentColor', size = 24, className, style }: FigureProps) => ({
  width: size, height: size, viewBox: '0 0 24 24', fill: color, className, style, 'aria-hidden': true as const,
})

export function ManIcon(p: FigureProps) {
  return (
    <svg {...base(p)}>
      <circle cx="12" cy="3.6" r="2.6" />
      <rect x="7.6" y="7.2" width="8.8" height="8" rx="2.2" />
      <rect x="8.8" y="13.5" width="2.9" height="9" rx="1.45" />
      <rect x="12.3" y="13.5" width="2.9" height="9" rx="1.45" />
    </svg>
  )
}

export function WomanIcon(p: FigureProps) {
  return (
    <svg {...base(p)}>
      <circle cx="12" cy="3.6" r="2.6" />
      <path d="M9.9 7.2h4.2a1.8 1.8 0 0 1 1.7 1.2L19 17.2H5l3.2-8.8a1.8 1.8 0 0 1 1.7-1.2z" />
      <rect x="9.3" y="15.5" width="2.4" height="7" rx="1.2" />
      <rect x="12.3" y="15.5" width="2.4" height="7" rx="1.2" />
    </svg>
  )
}

export function ChildIcon(p: FigureProps) {
  const c = p.color ?? 'currentColor'
  return (
    <svg {...base(p)}>
      <circle cx="12" cy="6.4" r="3.2" />
      <rect x="9" y="10.6" width="6" height="6" rx="2" />
      <path d="M9.6 12.2 6 8.8M14.4 12.2 18 8.8" stroke={c} strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <rect x="9.4" y="15" width="2.3" height="6.5" rx="1.15" />
      <rect x="12.3" y="15" width="2.3" height="6.5" rx="1.15" />
    </svg>
  )
}

export function UnknownIcon(p: FigureProps) {
  return (
    <svg {...base(p)}>
      <circle cx="12" cy="5" r="3" />
      <rect x="7.5" y="10" width="9" height="11" rx="3" />
    </svg>
  )
}
