import L from 'leaflet'
import { cellTypeOf, typeIconSvg } from '@/lib/cellTypes'

const churchSvg =
  '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v5M9.5 4.5h5"/><path d="M18 22V11l-6-4-6 4v11"/><path d="M4 22h16"/><path d="M10 22v-4a2 2 0 0 1 4 0v4"/></svg>'

const iconCache = new Map<string, L.DivIcon>()

/** Pino no estilo Apple Maps: bolha colorida com ícone, “rabinho” e ponto no chão. Cor e ícone mudam conforme o tipo da célula. */
export function cellIcon(opts: { audience?: string | null; active?: boolean; dim?: boolean } = {}) {
  const t = cellTypeOf(opts.audience)
  const key = `${t.key}|${opts.active ? 1 : 0}|${opts.dim ? 1 : 0}`
  const cached = iconCache.get(key)
  if (cached) return cached
  const icon = L.divIcon({
    className: '',
    html: `<div class="apin ${opts.active ? 'is-active' : ''} ${opts.dim ? 'is-dim' : ''}" style="--c:${t.color};--d:${t.dark}">
      <span class="apin-bubble">${typeIconSvg(t, 22)}</span>
      <span class="apin-tail"></span>
      <span class="apin-dot"></span>
    </div>`,
    iconSize: [44, 58],
    iconAnchor: [22, 56],
    popupAnchor: [0, -50],
  })
  iconCache.set(key, icon)
  return icon
}

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
}

/** Igreja: pino maior, quadrado arredondado em grafite com borda laranja — diferente de todas as células. */
export function churchIcon(logo?: string | null) {
  const inner = logo ? `<img src="${esc(logo)}" alt="" />` : churchSvg
  return L.divIcon({
    className: '',
    html: `<div class="apin apin-church"><span class="apin-halo"></span><span class="apin-bubble">${inner}</span><span class="apin-tail"></span><span class="apin-dot"></span></div>`,
    iconSize: [60, 74],
    iconAnchor: [30, 72],
  })
}

export const userIcon = L.divIcon({ className: '', html: '<div class="user-dot"></div>', iconSize: [20, 20], iconAnchor: [10, 10] })

export const pickIcon = L.divIcon({
  className: '',
  html: '<div class="apin is-active" style="--c:#1c1c1e;--d:#000"><span class="apin-bubble"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="9" r="3"/><path d="M12 12v8"/></svg></span><span class="apin-tail"></span><span class="apin-dot"></span></div>',
  iconSize: [44, 58],
  iconAnchor: [22, 56],
})
