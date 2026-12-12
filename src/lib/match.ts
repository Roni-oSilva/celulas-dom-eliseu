import type { Cell, LatLng } from '@/types'
import { cellPos, distanceKm, normalize, periodOf, type Period } from './utils'
import { cellTypeOf } from './cellTypes'

export interface Filters {
  q: string
  neighborhood: string | null
  day: number | null
  period: Period | null
  type: string | null // chave do tipo de célula (jovens, casais…)
  ageGroup: string | null
}

export const emptyFilters: Filters = { q: '', neighborhood: null, day: null, period: null, type: null, ageGroup: null }

export function activeFilterCount(f: Filters) {
  return [f.neighborhood, f.day, f.period, f.type, f.ageGroup].filter((v) => v !== null).length
}

export function textMatch(c: Cell, q: string) {
  const n = normalize(q)
  if (!n) return true
  return [c.name, c.neighborhood, c.address, c.reference_point, c.leader_name, c.target_audience, c.description]
    .filter(Boolean)
    .some((v) => normalize(v!).includes(n))
}

export function applyFilters(cells: Cell[], f: Filters) {
  return cells.filter(
    (c) =>
      textMatch(c, f.q) &&
      (f.neighborhood === null || normalize(c.neighborhood) === normalize(f.neighborhood)) &&
      (f.day === null || c.meeting_day === f.day) &&
      (f.period === null || periodOf(c.meeting_time) === f.period) &&
      (f.type === null || cellTypeOf(c.target_audience).key === f.type) &&
      (f.ageGroup === null || (c.age_group ?? '') === f.ageGroup),
  )
}

/** Centro aproximado de um bairro, calculado a partir das células cadastradas nele (nunca inventado). */
export function neighborhoodCenter(cells: Cell[], neighborhood: string): LatLng | null {
  const list = cells.filter((c) => normalize(c.neighborhood) === normalize(neighborhood) && cellPos(c))
  if (!list.length) return null
  return {
    lat: list.reduce((s, c) => s + c.latitude!, 0) / list.length,
    lng: list.reduce((s, c) => s + c.longitude!, 0) / list.length,
  }
}

export function withDistance(cells: Cell[], origin: LatLng | null) {
  return cells
    .map((c) => { const p = cellPos(c); return { cell: c, km: origin && p ? distanceKm(origin, p) : null } })
    .sort((a, b) => (origin ? (a.km ?? 1e9) - (b.km ?? 1e9) : 0) || a.cell.name.localeCompare(b.cell.name, 'pt-BR'))
}

// --------------------------------------------------------------- Recomendação
export interface Preferences {
  neighborhood: string | null
  day: number | null
  period: Period | null
  profile: string | null // público OU faixa etária
}

export interface Recommendation {
  cell: Cell
  score: number // 0–100
  km: number | null
  reasons: string[]
  misses: string[]
}


export function recommend(cells: Cell[], p: Preferences, origin: LatLng | null): Recommendation[] {
  const weights = { neighborhood: 35, day: 25, period: 20, profile: 20 }
  const asked = (Object.keys(weights) as (keyof typeof weights)[]).filter((k) => p[k] !== null)
  const total = asked.reduce((s, k) => s + weights[k], 0)

  const out: Recommendation[] = cells.map((c) => {
    let pts = 0
    const reasons: string[] = []
    const misses: string[] = []
    const pos = cellPos(c)
    const km = origin && pos ? distanceKm(origin, pos) : null

    if (p.neighborhood !== null) {
      if (normalize(c.neighborhood) === normalize(p.neighborhood)) { pts += weights.neighborhood; reasons.push('No seu bairro') }
      else if (km !== null && km <= 1.5) { pts += weights.neighborhood * 0.6; reasons.push('Bem perto do seu bairro') }
      else if (km !== null && km <= 3) { pts += weights.neighborhood * 0.3; misses.push('Em outro bairro') }
      else misses.push('Em outro bairro')
    }
    if (p.day !== null) {
      if (c.meeting_day === p.day) { pts += weights.day; reasons.push('No dia que você prefere') }
      else misses.push('Outro dia da semana')
    }
    if (p.period !== null) {
      if (periodOf(c.meeting_time) === p.period) { pts += weights.period; reasons.push('No horário que você pode') }
      else misses.push('Outro horário')
    }
    if (p.profile !== null) {
      const want = cellTypeOf(p.profile)
      const sameType = want.key !== 'outros' && cellTypeOf(c.target_audience).key === want.key
      const sameAge = normalize(c.age_group ?? '') === normalize(p.profile)
      if (sameType || sameAge) { pts += weights.profile; reasons.push(`Célula de ${cellTypeOf(c.target_audience).label.toLowerCase()}`) }
      else misses.push(`Célula de ${cellTypeOf(c.target_audience).label.toLowerCase()}`)
    }
    const score = total ? Math.round((pts / total) * 100) : 0
    return { cell: c, score, km, reasons, misses }
  })

  return out
    .filter((r) => (total ? r.score > 0 : true))
    .sort((a, b) => b.score - a.score || (a.km ?? 1e9) - (b.km ?? 1e9))
}
