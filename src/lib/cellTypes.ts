import { createElement, type ComponentType } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ChildIcon, ManIcon, UnknownIcon, WomanIcon, type FigureProps } from '@/components/map/figures'
import { normalize } from './utils'

export interface CellType {
  key: string
  label: string
  color: string
  dark: string
  icon: ComponentType<FigureProps>
  match: string[] // termos aceitos no campo "Público"
}

/** A igreja tem 3 tipos de célula: homens, mulheres e crianças. */
export const CELL_TYPES: CellType[] = [
  { key: 'homens', label: 'Homens', color: '#007AFF', dark: '#0058C2', icon: ManIcon, match: ['homem', 'homens', 'masculina', 'masculino', 'varoes', 'varao'] },
  { key: 'mulheres', label: 'Mulheres', color: '#FF2D78', dark: '#D1105A', icon: WomanIcon, match: ['mulher', 'mulheres', 'feminina', 'feminino', 'senhoras'] },
  { key: 'criancas', label: 'Crianças', color: '#34C759', dark: '#1F9E40', icon: ChildIcon, match: ['crianca', 'criancas', 'kids', 'kid', 'infantil'] },
]

/** Só aparece se o campo "Público" estiver vazio ou com outro valor. */
export const OTHER_TYPE: CellType = { key: 'outros', label: 'Não definido', color: '#8E8E93', dark: '#636366', icon: UnknownIcon, match: [] }

const cache = new Map<string, CellType>()
export function cellTypeOf(audience: string | null | undefined): CellType {
  const n = normalize(audience ?? '')
  if (!n) return OTHER_TYPE
  const hit = cache.get(n)
  if (hit) return hit
  const words = n.split(/[\s,/;-]+/)
  const t = CELL_TYPES.find((ct) => ct.match.some((m) => words.includes(m))) ?? OTHER_TYPE
  cache.set(n, t)
  return t
}

const svgCache = new Map<string, string>()
export function typeIconSvg(t: CellType, size = 20) {
  const k = `${t.key}-${size}`
  if (!svgCache.has(k)) svgCache.set(k, renderToStaticMarkup(createElement(t.icon, { size, color: '#fff' })))
  return svgCache.get(k)!
}
