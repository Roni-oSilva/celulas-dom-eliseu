import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Edit3, ExternalLink, MapPin, Plus, RefreshCw, Search, Trash2, Users } from 'lucide-react'
import { Button, buttonClass } from '@/components/ui/button'
import { Input } from '@/components/ui/field'
import { Badge, Chip, ConfirmDialog, EmptyState, Skeleton } from '@/components/ui/misc'
import { Switch } from '@/components/ui/field'
import { CellCover } from '@/components/map/CellCard'
import { deleteCell, listAllCells, updateCell } from '@/lib/api'
import { useData } from '@/hooks/useData'
import { useToast } from '@/hooks/useToast'
import { formatMeeting, normalize } from '@/lib/utils'
import type { Cell } from '@/types'

export default function AdminCells() {
  const { reload } = useData()
  const toast = useToast()
  const [cells, setCells] = useState<Cell[] | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState<'all' | 'active' | 'inactive'>('all')
  const [toDelete, setToDelete] = useState<Cell | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = async () => {
    setErr(null)
    try { setCells(await listAllCells()) } catch (e) { setErr(e instanceof Error ? e.message : 'Erro') }
  }
  useEffect(() => { document.title = 'Células · Painel'; void load() }, [])

  const list = useMemo(() => (cells ?? []).filter((c) =>
    (status === 'all' || c.status === status) &&
    (!q || [c.name, c.neighborhood, c.leader_name].some((v) => v && normalize(v).includes(normalize(q))))), [cells, q, status])

  const toggle = async (c: Cell) => {
    const next = c.status === 'active' ? 'inactive' : 'active'
    setCells((s) => s!.map((x) => (x.id === c.id ? { ...x, status: next } : x)))
    try { await updateCell(c.id, { status: next }); toast(next === 'active' ? 'Célula ativada — já aparece no mapa.' : 'Célula desativada — saiu do mapa público.'); void reload() }
    catch (e) { toast(e instanceof Error ? e.message : 'Erro', 'error'); void load() }
  }

  const confirmDelete = async () => {
    if (!toDelete) return
    setDeleting(true)
    try { await deleteCell(toDelete.id); setCells((s) => s!.filter((x) => x.id !== toDelete.id)); toast('Célula excluída.'); void reload(); setToDelete(null) }
    catch (e) { toast(e instanceof Error ? e.message : 'Erro', 'error') }
    finally { setDeleting(false) }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Células</h1>
          <p className="text-ink-500">{cells ? `${cells.length} cadastradas · ${cells.filter((c) => c.status === 'active').length} ativas` : 'Carregando…'}</p>
        </div>
        <Link to="/admin/celulas/nova" className={buttonClass('primary')}><Plus className="h-4 w-4" /> Nova célula</Link>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <Input className="pl-10" placeholder="Buscar por nome, bairro ou líder…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar células" />
        </div>
        <div className="flex gap-2">
          {(['all', 'active', 'inactive'] as const).map((s) => <Chip key={s} active={status === s} onClick={() => setStatus(s)}>{s === 'all' ? 'Todas' : s === 'active' ? 'Ativas' : 'Inativas'}</Chip>)}
        </div>
      </div>

      {err ? (
        <EmptyState icon={<RefreshCw className="h-7 w-7" />} title="Erro ao carregar" action={<Button variant="dark" onClick={load}>Tentar de novo</Button>}>{err}</EmptyState>
      ) : !cells ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}</div>
      ) : cells.length === 0 ? (
        <div className="rounded-3xl bg-white"><EmptyState icon={<Users className="h-7 w-7" />} title="Nenhuma célula cadastrada ainda" action={<Link to="/admin/celulas/nova" className={buttonClass('primary')}><Plus className="h-4 w-4" /> Cadastrar a primeira</Link>}>
          Quando as informações das células chegarem, cadastre aqui. Elas aparecem no mapa na hora.
        </EmptyState></div>
      ) : list.length === 0 ? (
        <p className="rounded-2xl bg-white p-8 text-center text-ink-500">Nenhuma célula corresponde à busca.</p>
      ) : (
        <ul className="space-y-3">
          <AnimatePresence initial={false}>
            {list.map((c) => (
              <motion.li key={c.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }} className="flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-sm sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl"><CellCover cell={c} /></div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate font-display text-lg font-bold">{c.name}</h3>
                      {c.status === 'active' ? <Badge tone="green">Ativa</Badge> : <Badge>Inativa</Badge>}
                    </div>
                    <p className="mt-0.5 flex items-center gap-1 text-sm text-ink-500"><MapPin className="h-3.5 w-3.5" />{c.neighborhood} · {formatMeeting(c)}</p>
                    <p className="text-sm text-ink-500">{c.leader_name ? `Líder: ${c.leader_name}` : 'Sem líder definido'}{c.target_audience && ` · ${c.target_audience}`}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-ink-100 pt-3 sm:border-0 sm:pt-0">
                  <label className="flex items-center gap-2 text-sm text-ink-600">
                    <Switch checked={c.status === 'active'} onChange={() => toggle(c)} label={`Ativar ${c.name}`} /> <span className="sm:hidden">No mapa</span>
                  </label>
                  <div className="flex gap-1">
                    {c.status === 'active' && <Link to={`/mapa?celula=${c.id}`} target="_blank" className={buttonClass('ghost', 'icon')} title="Ver no mapa público" aria-label="Ver no mapa público"><ExternalLink className="h-4 w-4" /></Link>}
                    <Link to={`/admin/celulas/${c.id}`} className={buttonClass('ghost', 'icon')} title="Editar" aria-label={`Editar ${c.name}`}><Edit3 className="h-4 w-4" /></Link>
                    <button onClick={() => setToDelete(c)} className={buttonClass('ghost', 'icon', 'text-red-600 hover:bg-red-50')} title="Excluir" aria-label={`Excluir ${c.name}`}><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      <ConfirmDialog open={!!toDelete} danger loading={deleting} title="Excluir célula?" confirmLabel="Excluir" onClose={() => setToDelete(null)} onConfirm={confirmDelete}
        description={<>A célula <b>{toDelete?.name}</b> será removida permanentemente. Se for só uma pausa, prefira <b>desativar</b>.</>} />
    </div>
  )
}
