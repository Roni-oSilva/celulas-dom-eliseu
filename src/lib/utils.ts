import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { Cell, LatLng } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Centro geográfico de Dom Eliseu – PA (sede municipal). Usado só para enquadrar o mapa. */
export const DOM_ELISEU_CENTER: LatLng = { lat: -4.2853, lng: -47.5547 }
export const DEFAULT_ZOOM = 14

export const WEEKDAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'] as const
export const WEEKDAYS_FULL = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'] as const

export const AUDIENCES = ['Homens', 'Mulheres', 'Crianças'] as const
export const AGE_GROUPS = ['Todas as idades', 'Até 11 anos', '12 a 17 anos', '18 a 30 anos', '30+ anos', '60+ anos'] as const

export type Period = 'manha' | 'tarde' | 'noite'
export const PERIODS: { id: Period; label: string; hint: string }[] = [
  { id: 'manha', label: 'Manhã', hint: 'até 12h' },
  { id: 'tarde', label: 'Tarde', hint: '12h–18h' },
  { id: 'noite', label: 'Noite', hint: 'após 18h' },
]

export function periodOf(time: string): Period {
  const h = parseInt(time.slice(0, 2), 10)
  if (h < 12) return 'manha'
  if (h < 18) return 'tarde'
  return 'noite'
}

export function formatTime(time: string) {
  const [h, m] = time.split(':')
  return m === '00' ? `${parseInt(h, 10)}h` : `${parseInt(h, 10)}h${m}`
}

export function formatMeeting(cell: Pick<Cell, 'meeting_day' | 'meeting_time'>) {
  return `${WEEKDAYS_FULL[cell.meeting_day]}, ${formatTime(cell.meeting_time)}`
}

/** Distância em km (Haversine). */
export function distanceKm(a: LatLng, b: LatLng) {
  const R = 6371
  const dLat = ((b.lat - a.lat) * Math.PI) / 180
  const dLng = ((b.lng - a.lng) * Math.PI) / 180
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(s))
}

export function formatDistance(km: number) {
  if (km < 1) return `${Math.round(km * 1000)} m`
  return `${km.toFixed(km < 10 ? 1 : 0).replace('.', ',')} km`
}

export function onlyDigits(v: string) {
  return v.replace(/\D/g, '')
}

/** Normaliza telefone brasileiro para o formato do wa.me (55 + DDD + número). */
export function toWhatsappNumber(raw: string) {
  let d = onlyDigits(raw)
  if (!d) return ''
  if (!d.startsWith('55') && (d.length === 10 || d.length === 11)) d = '55' + d
  return d
}

export function whatsappLink(raw: string, message: string) {
  return `https://wa.me/${toWhatsappNumber(raw)}?text=${encodeURIComponent(message)}`
}

export function directionsLink(to: LatLng) {
  return `https://www.google.com/maps/dir/?api=1&destination=${to.lat},${to.lng}&travelmode=driving`
}

export function formatPhone(raw: string) {
  let d = onlyDigits(raw)
  if (d.startsWith('55') && d.length > 11) d = d.slice(2)
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return raw
}

export function normalize(s: string) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
}

export function uid() {
  return crypto.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now().toString(36)
}

/** Posição da célula, ou null se a localização ainda não foi marcada. */
export function cellPos(c: { latitude: number | null; longitude: number | null }): LatLng | null {
  return c.latitude != null && c.longitude != null ? { lat: c.latitude, lng: c.longitude } : null
}

/** Link de rota: pelas coordenadas, ou pela busca do endereço quando ainda não há pino. */
export function directionsForCell(c: Pick<Cell, 'latitude' | 'longitude' | 'address' | 'neighborhood'>) {
  const p = cellPos(c)
  if (p) return directionsLink(p)
  const q = [c.address, c.neighborhood, 'Dom Eliseu - PA'].filter(Boolean).join(', ')
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`
}
