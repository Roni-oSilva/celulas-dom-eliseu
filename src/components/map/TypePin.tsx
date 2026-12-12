import { CELL_TYPES, OTHER_TYPE, cellTypeOf, type CellType } from '@/lib/cellTypes'
import type { Cell } from '@/types'
import { cn } from '@/lib/utils'

/** Mini pino redondo com a cor e o ícone do tipo de célula. */
export function TypePin({ type, size = 22, className }: { type: CellType; size?: number; className?: string }) {
  const I = type.icon
  return (
    <span
      className={cn('inline-grid shrink-0 place-items-center rounded-full shadow-sm', className)}
      style={{ width: size, height: size, background: `radial-gradient(circle at 35% 30%, ${type.color}, ${type.dark})` }}
      aria-hidden
    >
      <I color="#fff" size={Math.round(size * 0.62)} />
    </span>
  )
}

/** Tipos que existem entre as células cadastradas, na ordem padrão. */
export function typesInUse(cells: Cell[]): CellType[] {
  const keys = new Set(cells.map((c) => cellTypeOf(c.target_audience).key))
  return [...CELL_TYPES, OTHER_TYPE].filter((t) => keys.has(t.key))
}
