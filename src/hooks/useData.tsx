import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getChurch, listPublicCells } from '@/lib/api'
import type { Cell, Church } from '@/types'

interface DataState {
  church: Church | null
  cells: Cell[]
  loading: boolean
  error: string | null
  reload: () => Promise<void>
  neighborhoods: string[]
}

const Ctx = createContext<DataState | null>(null)

export function DataProvider({ children }: { children: ReactNode }) {
  const [church, setChurch] = useState<Church | null>(null)
  const [cells, setCells] = useState<Cell[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [ch, cs] = await Promise.all([getChurch(), listPublicCells()])
      setChurch(ch)
      setCells(cs)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao carregar dados.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void reload() }, [reload])

  const neighborhoods = useMemo(
    () => [...new Set(cells.map((c) => c.neighborhood.trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR')),
    [cells],
  )

  return <Ctx.Provider value={{ church, cells, loading, error, reload, neighborhoods }}>{children}</Ctx.Provider>
}

export function useData() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useData fora do DataProvider')
  return v
}
