import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Crosshair, Home, Search, ShieldCheck, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input, Select } from '@/components/ui/field'
import { getCurrentPosition, searchAddress, type GeoResult } from '@/lib/geo'
import { neighborhoodCenter } from '@/lib/match'
import type { Cell, LatLng } from '@/types'

export interface Origin { pos: LatLng; source: 'gps' | 'bairro' | 'endereco'; label: string }

export function LocateDialog({ open, onClose, onPick, cells, neighborhoods }: {
  open: boolean; onClose: () => void; onPick: (o: Origin) => void; cells: Cell[]; neighborhoods: string[]
}) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [hood, setHood] = useState('')
  const [addr, setAddr] = useState('')
  const [results, setResults] = useState<GeoResult[] | null>(null)

  const useGps = async () => {
    setBusy(true); setErr(null)
    try {
      const pos = await getCurrentPosition()
      onPick({ pos, source: 'gps', label: 'Sua localização' })
      onClose()
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Não foi possível obter sua localização.')
    } finally { setBusy(false) }
  }

  const pickHood = (name: string) => {
    setHood(name)
    const c = neighborhoodCenter(cells, name)
    if (c) { onPick({ pos: c, source: 'bairro', label: name }); onClose() }
  }

  const findAddr = async (e: React.FormEvent) => {
    e.preventDefault()
    if (addr.trim().length < 3) return
    setBusy(true); setErr(null); setResults(null)
    try {
      const r = await searchAddress(addr)
      setResults(r)
      if (!r.length) setErr('Não encontramos esse endereço. Tente o nome da rua ou do bairro.')
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : 'Erro na busca.')
    } finally { setBusy(false) }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[1200] flex items-end bg-ink-950/40 backdrop-blur-[2px] md:items-center md:justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            role="dialog" aria-modal="true" aria-label="Encontrar células perto de mim"
            className="pb-safe max-h-[90dvh] w-full overflow-y-auto rounded-t-[28px] bg-white px-5 pt-5 md:max-w-md md:rounded-[28px] md:pb-6"
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold">Células perto de você</h2>
                <p className="mt-1 text-sm text-ink-500">Escolha como prefere nos dizer onde você está.</p>
              </div>
              <button onClick={onClose} aria-label="Fechar" className="grid h-9 w-9 place-items-center rounded-full hover:bg-ink-100"><X className="h-5 w-5" /></button>
            </div>

            <div className="mt-5 rounded-2xl bg-brand-50 p-4">
              <Button className="w-full" size="lg" onClick={useGps} loading={busy && !results}>
                {!busy && <Crosshair className="h-5 w-5" />} Usar minha localização
              </Button>
              <p className="mt-3 flex items-start gap-2 text-xs text-ink-600">
                <ShieldCheck className="mt-px h-4 w-4 shrink-0 text-brand-600" />
                Sua localização é usada só no seu aparelho para ordenar as células por distância. Ela não é salva nem enviada.
              </p>
            </div>

            <div className="my-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-ink-400"><span className="h-px flex-1 bg-ink-100" />ou<span className="h-px flex-1 bg-ink-100" /></div>

            {neighborhoods.length > 0 && (
              <div className="space-y-2">
                <label htmlFor="hood" className="flex items-center gap-2 text-sm font-semibold"><Home className="h-4 w-4 text-brand-600" /> Escolha seu bairro</label>
                <Select id="hood" value={hood} onChange={(e) => e.target.value && pickHood(e.target.value)}>
                  <option value="">Selecione…</option>
                  {neighborhoods.map((n) => <option key={n} value={n}>{n}</option>)}
                </Select>
              </div>
            )}

            <form onSubmit={findAddr} className="mt-4 space-y-2">
              <label htmlFor="addr" className="flex items-center gap-2 text-sm font-semibold"><Search className="h-4 w-4 text-brand-600" /> {neighborhoods.length ? 'Seu bairro não está na lista? Digite o endereço' : 'Digite seu endereço ou bairro'}</label>
              <div className="flex gap-2">
                <Input id="addr" value={addr} onChange={(e) => setAddr(e.target.value)} placeholder="Ex.: Rua ..., bairro ..." />
                <Button type="submit" variant="dark" loading={busy && results === null && addr.length > 0}>Buscar</Button>
              </div>
            </form>

            {results && results.length > 0 && (
              <ul className="mt-3 divide-y divide-ink-100 overflow-hidden rounded-2xl border border-ink-100">
                {results.map((r) => (
                  <li key={r.label}>
                    <button className="w-full px-4 py-3 text-left text-sm hover:bg-ink-50" onClick={() => { onPick({ pos: { lat: r.lat, lng: r.lng }, source: 'endereco', label: r.label.split(',').slice(0, 2).join(',') }); onClose() }}>
                      {r.label}
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {err && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{err}</p>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
