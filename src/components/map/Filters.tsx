import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import type { Filters } from '@/lib/match'
import { AGE_GROUPS, PERIODS, WEEKDAYS } from '@/lib/utils'
import { TypePin, typesInUse } from './TypePin'
import type { Cell } from '@/types'
import { Chip } from '@/components/ui/misc'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/field'

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-2.5">
      <legend className="mb-2.5 text-xs font-bold uppercase tracking-[.15em] text-ink-400">{title}</legend>
      {children}
    </fieldset>
  )
}

/** Lista só opções que existem nas células cadastradas + opções padrão. */
function optionsFrom(cells: Cell[], key: 'target_audience' | 'age_group', defaults: readonly string[]) {
  const set = new Set<string>()
  cells.forEach((c) => c[key] && set.add(c[key]!))
  const used = [...set]
  // mostra primeiro as padrões que estão em uso, depois personalizadas
  return [...defaults.filter((d) => set.has(d)), ...used.filter((u) => !defaults.includes(u))]
}

export function FiltersForm({ value, onChange, cells, neighborhoods }: { value: Filters; onChange: (f: Filters) => void; cells: Cell[]; neighborhoods: string[] }) {
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => onChange({ ...value, [k]: value[k] === v ? null : v })
  const types = typesInUse(cells)
  const ages = optionsFrom(cells, 'age_group', AGE_GROUPS)
  const days = [...new Set(cells.map((c) => c.meeting_day))].sort()

  return (
    <div className="space-y-6">
      <Group title="Bairro">
        <Select aria-label="Filtrar por bairro" value={value.neighborhood ?? ''} onChange={(e) => onChange({ ...value, neighborhood: e.target.value || null })}>
          <option value="">Todos os bairros</option>
          {neighborhoods.map((n) => <option key={n} value={n}>{n}</option>)}
        </Select>
      </Group>
      <Group title="Dia da semana">
        <div className="flex flex-wrap gap-2">
          {(days.length ? days : [0, 1, 2, 3, 4, 5, 6]).map((d) => (
            <Chip key={d} active={value.day === d} onClick={() => set('day', d)}>{WEEKDAYS[d]}</Chip>
          ))}
        </div>
      </Group>
      <Group title="Horário">
        <div className="flex flex-wrap gap-2">
          {PERIODS.map((p) => (
            <Chip key={p.id} active={value.period === p.id} onClick={() => set('period', p.id)}>
              {p.label} <span className="text-xs opacity-60">{p.hint}</span>
            </Chip>
          ))}
        </div>
      </Group>
      {types.length > 0 && (
        <Group title="Tipo de célula">
          <div className="flex flex-wrap gap-2">
            {types.map((t) => <Chip key={t.key} active={value.type === t.key} onClick={() => set('type', t.key)}><TypePin type={t} size={20} className="-ml-1.5" />{t.label}</Chip>)}
          </div>
        </Group>
      )}
      {ages.length > 0 && (
        <Group title="Faixa etária">
          <div className="flex flex-wrap gap-2">
            {ages.map((a) => <Chip key={a} active={value.ageGroup === a} onClick={() => set('ageGroup', a)}>{a}</Chip>)}
          </div>
        </Group>
      )}
    </div>
  )
}

export function FiltersSheet({ open, onClose, resultCount, onClear, ...form }: {
  open: boolean; onClose: () => void; resultCount: number; onClear: () => void
} & Parameters<typeof FiltersForm>[0]) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[1200] flex items-end bg-ink-950/40 backdrop-blur-[2px] md:items-center md:justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Filtros"
            className="flex max-h-[88dvh] w-full flex-col rounded-t-[28px] bg-white md:max-w-lg md:rounded-[28px]"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
              <h2 className="font-display text-xl font-bold">Filtros</h2>
              <button onClick={onClose} aria-label="Fechar" className="grid h-9 w-9 place-items-center rounded-full hover:bg-ink-100"><X className="h-5 w-5" /></button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5"><FiltersForm {...form} /></div>
            <div className="pb-safe flex gap-2 border-t border-ink-100 px-5 pt-4">
              <Button variant="ghost" onClick={onClear}>Limpar</Button>
              <Button className="flex-1" onClick={onClose}>Ver {resultCount} {resultCount === 1 ? 'célula' : 'células'}</Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
