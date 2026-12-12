/**
 * Camada de dados.
 * - Com Supabase configurado (.env), tudo vai para o banco real com RLS.
 * - Sem Supabase, roda em "modo local": os dados ficam só neste navegador
 *   (útil para testar o painel antes de criar o projeto no Supabase).
 */
import { supabase, isSupabaseConfigured } from './supabase'
import { uid } from './utils'
import type { AnalyticsEvent, AnalyticsSummary, Cell, CellInput, Church } from '@/types'
import { SEED_CELLS, SEED_CHURCH, SEED_VERSION } from '@/data/seed'

const LS = {
  church: 'esc:church',
  cells: 'esc:cells',
  events: 'esc:events',
  pass: 'esc:admin-pass',
  session: 'esc:admin-session',
}

function lsGet<T>(k: string, fallback: T): T {
  try {
    const v = localStorage.getItem(k)
    return v ? (JSON.parse(v) as T) : fallback
  } catch {
    return fallback
  }
}
function lsSet(k: string, v: unknown) {
  try {
    localStorage.setItem(k, JSON.stringify(v))
  } catch (e) {
    throw new Error('Não foi possível salvar neste navegador (armazenamento cheio ou bloqueado).')
  }
}

// quando os dados iniciais mudam de versão, descarta a cópia antiga salva no navegador
try {
  if (!isSupabaseConfigured && localStorage.getItem('esc:seed') !== SEED_VERSION) {
    localStorage.removeItem(LS.cells)
    localStorage.removeItem(LS.church)
    localStorage.setItem('esc:seed', SEED_VERSION)
  }
} catch { /* ignore */ }

/** Modo local: começa com as células enviadas pela igreja (src/data/seed.ts). */
function localCells(): Cell[] {
  return lsGet<Cell[]>(LS.cells, SEED_CELLS).map((c) => ({ ...c, location_approx: c.location_approx ?? false }))
}

function fail(error: { message: string } | null): asserts error is null {
  if (error) throw new Error(traduzErro(error.message))
}

function traduzErro(msg: string) {
  if (/Invalid login credentials/i.test(msg)) return 'E-mail ou senha incorretos.'
  if (/row-level security|permission denied/i.test(msg)) return 'Sem permissão. Verifique se este usuário é administrador.'
  if (/Failed to fetch|NetworkError/i.test(msg)) return 'Sem conexão com o servidor. Verifique sua internet.'
  return msg
}

const emptyChurch = (): Church => ({
  id: 'local',
  name: 'Igreja do Evangelho Pleno',
  address: null,
  description: null,
  latitude: null,
  longitude: null,
  phone: null,
  whatsapp: null,
  instagram: null,
  service_times: null,
  logo_url: null,
})

function maskCell(c: Cell): Cell {
  return c.whatsapp_public ? c : { ...c, leader_whatsapp: null }
}

// ------------------------------------------------------------------ Igreja
export async function getChurch(): Promise<Church> {
  if (supabase) {
    const { data, error } = await supabase.from('churches').select('*').order('updated_at').limit(1).maybeSingle()
    fail(error)
    return (data as Church) ?? emptyChurch()
  }
  return lsGet<Church>(LS.church, SEED_CHURCH)
}

export async function saveChurch(patch: Partial<Church>): Promise<Church> {
  if (supabase) {
    const current = await getChurch()
    const { id: _ignore, ...rest } = patch
    if (current.id && current.id !== 'local') {
      const { data, error } = await supabase.from('churches').update(rest).eq('id', current.id).select().single()
      fail(error)
      return data as Church
    }
    const { data, error } = await supabase.from('churches').insert(rest).select().single()
    fail(error)
    return data as Church
  }
  const next = { ...lsGet<Church>(LS.church, SEED_CHURCH), ...patch }
  lsSet(LS.church, next)
  return next
}

// ------------------------------------------------------------------ Células (público)
export async function listPublicCells(): Promise<Cell[]> {
  if (supabase) {
    const { data, error } = await supabase.from('public_cells').select('*').order('name')
    fail(error)
    return (data ?? []) as Cell[]
  }
  return localCells()
    .filter((c) => c.status === 'active')
    .map(maskCell)
    .sort((a, b) => a.name.localeCompare(b.name))
}

export async function getPublicCell(id: string): Promise<Cell | null> {
  if (supabase) {
    const { data, error } = await supabase.from('public_cells').select('*').eq('id', id).maybeSingle()
    fail(error)
    return (data as Cell) ?? null
  }
  const c = localCells().find((x) => x.id === id && x.status === 'active')
  return c ? maskCell(c) : null
}

// ------------------------------------------------------------------ Células (admin)
export async function listAllCells(): Promise<Cell[]> {
  if (supabase) {
    const { data, error } = await supabase.from('cells').select('*').order('created_at', { ascending: false })
    fail(error)
    return (data ?? []) as Cell[]
  }
  return localCells().sort((a, b) => b.created_at.localeCompare(a.created_at))
}

export async function getCell(id: string): Promise<Cell | null> {
  if (supabase) {
    const { data, error } = await supabase.from('cells').select('*').eq('id', id).maybeSingle()
    fail(error)
    return (data as Cell) ?? null
  }
  return localCells().find((x) => x.id === id) ?? null
}

export async function createCell(input: CellInput): Promise<Cell> {
  if (supabase) {
    const { data, error } = await supabase.from('cells').insert(input).select().single()
    fail(error)
    return data as Cell
  }
  const now = new Date().toISOString()
  const cell: Cell = { ...input, id: uid(), created_at: now, updated_at: now }
  lsSet(LS.cells, [cell, ...localCells()])
  return cell
}

export async function updateCell(id: string, patch: Partial<CellInput>): Promise<Cell> {
  if (supabase) {
    const { data, error } = await supabase.from('cells').update(patch).eq('id', id).select().single()
    fail(error)
    return data as Cell
  }
  const all = localCells()
  const i = all.findIndex((c) => c.id === id)
  if (i < 0) throw new Error('Célula não encontrada.')
  all[i] = { ...all[i], ...patch, updated_at: new Date().toISOString() }
  lsSet(LS.cells, all)
  return all[i]
}

export async function deleteCell(id: string): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from('cells').delete().eq('id', id)
    fail(error)
    return
  }
  lsSet(LS.cells, localCells().filter((c) => c.id !== id))
}

// ------------------------------------------------------------------ Imagens
async function resizeImage(file: File, max = 1600, quality = 0.82): Promise<Blob> {
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bmp.width * scale)
  canvas.height = Math.round(bmp.height * scale)
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height)
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('Falha ao processar imagem'))), 'image/jpeg', quality))
}

export async function uploadImage(file: File, folder: 'cells' | 'church'): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Envie um arquivo de imagem (JPG, PNG ou WebP).')
  if (file.size > 15 * 1024 * 1024) throw new Error('Imagem muito grande (máx. 15 MB).')
  const isSvg = file.type === 'image/svg+xml'
  if (supabase) {
    const blob = isSvg ? file : await resizeImage(file, folder === 'church' ? 600 : 1600)
    const path = `${folder}/${uid()}.${isSvg ? 'svg' : 'jpg'}`
    const { error } = await supabase.storage.from('media').upload(path, blob, {
      contentType: isSvg ? 'image/svg+xml' : 'image/jpeg',
      upsert: false,
    })
    fail(error)
    return supabase.storage.from('media').getPublicUrl(path).data.publicUrl
  }
  // modo local: guarda como data URL reduzida
  const blob = await resizeImage(file, folder === 'church' ? 400 : 900, 0.72)
  return new Promise((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(r.result as string)
    r.onerror = () => rej(new Error('Falha ao ler imagem'))
    r.readAsDataURL(blob)
  })
}

// ------------------------------------------------------------------ Analytics
export function track(event_type: AnalyticsEvent, cell_id?: string) {
  try {
    if (sessionStorage.getItem('esc:admin-preview')) return
  } catch { /* ignore */ }
  if (supabase) {
    void supabase.from('analytics').insert({ event_type, cell_id: cell_id ?? null }).then(() => {})
    return
  }
  const ev = lsGet<{ event_type: string; cell_id: string | null; created_at: string }[]>(LS.events, [])
  ev.push({ event_type, cell_id: cell_id ?? null, created_at: new Date().toISOString() })
  try { localStorage.setItem(LS.events, JSON.stringify(ev.slice(-5000))) } catch { /* ignore */ }
}

export async function analyticsSummary(): Promise<AnalyticsSummary> {
  let rows: { event_type: string; cell_id: string | null; created_at: string }[]
  if (supabase) {
    const since = new Date(Date.now() - 365 * 864e5).toISOString()
    const { data, error } = await supabase
      .from('analytics')
      .select('event_type, cell_id, created_at')
      .gte('created_at', since)
      .limit(50000)
    fail(error)
    rows = data ?? []
  } else {
    rows = lsGet(LS.events, [])
  }
  const sum: AnalyticsSummary = {
    map_view: 0, cell_view: 0, contact_click: 0, route_click: 0, search: 0, nearby: 0,
    last30: [], topCells: [],
  }
  const byDay = new Map<string, number>()
  const byCell = new Map<string, number>()
  const now = Date.now()
  for (const r of rows) {
    if (r.event_type in sum) (sum as unknown as Record<string, number>)[r.event_type]++
    const t = new Date(r.created_at).getTime()
    if (now - t <= 30 * 864e5) {
      const d = r.created_at.slice(0, 10)
      byDay.set(d, (byDay.get(d) ?? 0) + 1)
    }
    if (r.cell_id && (r.event_type === 'cell_view' || r.event_type === 'contact_click')) {
      byCell.set(r.cell_id, (byCell.get(r.cell_id) ?? 0) + 1)
    }
  }
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now - i * 864e5).toISOString().slice(0, 10)
    sum.last30.push({ date: d, count: byDay.get(d) ?? 0 })
  }
  sum.topCells = [...byCell.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([cell_id, count]) => ({ cell_id, count }))
  return sum
}

// ------------------------------------------------------------------ Autenticação
export type Session = { email: string; local: boolean } | null

async function sha256(s: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export function localPasswordExists() {
  return Boolean(localStorage.getItem(LS.pass))
}

export async function getSession(): Promise<Session> {
  if (supabase) {
    const { data } = await supabase.auth.getSession()
    const u = data.session?.user
    return u ? { email: u.email ?? '', local: false } : null
  }
  return sessionStorage.getItem(LS.session) ? { email: 'admin local', local: true } : null
}

export async function isCurrentUserAdmin(): Promise<boolean> {
  if (supabase) {
    const { data: s } = await supabase.auth.getUser()
    if (!s.user) return false
    const { data, error } = await supabase.from('admins').select('id').eq('user_id', s.user.id).maybeSingle()
    if (error) return false
    return Boolean(data)
  }
  return Boolean(sessionStorage.getItem(LS.session))
}

export async function signIn(email: string, password: string): Promise<void> {
  if (supabase) {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    fail(error)
    if (!(await isCurrentUserAdmin())) {
      await supabase.auth.signOut()
      throw new Error('Este usuário não tem permissão de administrador.')
    }
    return
  }
  // modo local
  const stored = localStorage.getItem(LS.pass)
  const h = await sha256(password)
  if (!stored) {
    if (password.length < 6) throw new Error('Crie uma senha com pelo menos 6 caracteres.')
    localStorage.setItem(LS.pass, h)
  } else if (stored !== h) {
    throw new Error('Senha incorreta.')
  }
  sessionStorage.setItem(LS.session, '1')
}

export async function signOut() {
  if (supabase) await supabase.auth.signOut()
  sessionStorage.removeItem(LS.session)
}

export function onAuthChange(cb: () => void) {
  if (!supabase) return () => {}
  const { data } = supabase.auth.onAuthStateChange(() => cb())
  return () => data.subscription.unsubscribe()
}

export { isSupabaseConfigured }

/** Exporta células e igreja (modo local) para levar ao site/banco. */
export async function exportData() {
  return { version: SEED_VERSION, church: await getChurch(), cells: await listAllCells() }
}
