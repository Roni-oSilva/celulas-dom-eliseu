import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Eye, ImagePlus, Loader2, Save, ShieldCheck, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, Input, Select, Switch, Textarea } from '@/components/ui/field'
import { ConfirmDialog, Skeleton } from '@/components/ui/misc'
import { LocationPicker } from '@/components/admin/LocationPicker'
import { CellCard } from '@/components/map/CellCard'
import { TypePin } from '@/components/map/TypePin'
import { CELL_TYPES, cellTypeOf } from '@/lib/cellTypes'
import { createCell, deleteCell, getCell, listAllCells, updateCell, uploadImage } from '@/lib/api'
import { useData } from '@/hooks/useData'
import { useToast } from '@/hooks/useToast'
import { AGE_GROUPS, WEEKDAYS_FULL, onlyDigits } from '@/lib/utils'
import type { Cell, CellInput } from '@/types'

const blank: CellInput = {
  name: '', description: null, neighborhood: '', address: null, reference_point: null,
  latitude: null, longitude: null, location_approx: false, leader_name: null, leader_whatsapp: null, whatsapp_public: false,
  meeting_day: 3, meeting_time: '19:30', target_audience: null, age_group: null, extra_info: null,
  participants_count: null, cover_image: null, status: 'active',
}

type Errors = Partial<Record<keyof CellInput | 'location', string>>

function Section({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
return (
  <section className="rounded-3xl bg-white p-5 shadow-sm sm:p-7">
    <h2 className="font-display text-lg font-bold">{title}</h2>
    {desc && <p className="mt-0.5 text-sm text-ink-500">{desc}</p>}
    <div className="mt-5 space-y-4">{children}</div>
  </section>
)
}

export default function AdminCellForm() {
  const { id } = useParams()
  const isNew = !id
  const nav = useNavigate()
  const toast = useToast()
  const { church, reload } = useData()
  const [form, setForm] = useState<CellInput>(blank)
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [hoods, setHoods] = useState<string[]>([])
  const [confirmDel, setConfirmDel] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [preview, setPreview] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    document.title = `${isNew ? 'Nova célula' : 'Editar célula'} · Painel`
    listAllCells().then((all) => setHoods([...new Set(all.map((c) => c.neighborhood))].sort())).catch(() => {})
    if (!id) return
    getCell(id).then((c) => {
      if (!c) { toast('Célula não encontrada.', 'error'); nav('/admin/celulas'); return }
      const { id: _i, created_at: _c, updated_at: _u, ...rest } = c
      setForm({ ...rest, meeting_time: rest.meeting_time.slice(0, 5) })
    }).catch((e) => toast(e.message, 'error')).finally(() => setLoading(false))
  }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  const set = <K extends keyof CellInput>(k: K, v: CellInput[K]) => { setForm((f) => ({ ...f, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })) }
  const text = (k: keyof CellInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => set(k, (e.target.value || null) as never)

  const hasLocation = form.latitude != null && form.longitude != null && Number.isFinite(form.latitude) && Number.isFinite(form.longitude)

  const validate = () => {
    const e: Errors = {}
    if (!form.name.trim()) e.name = 'Informe o nome da célula.'
    if (!form.neighborhood.trim()) e.neighborhood = 'Informe o bairro.'
    if (cellTypeOf(form.target_audience).key === 'outros') e.target_audience = 'Escolha o tipo: Homens, Mulheres ou Crianças.'
    if (!/^\d{2}:\d{2}/.test(form.meeting_time)) e.meeting_time = 'Informe o horário.'
    if (form.leader_whatsapp && onlyDigits(form.leader_whatsapp).length < 10) e.leader_whatsapp = 'Número incompleto (inclua o DDD).'
    if (form.whatsapp_public && !form.leader_whatsapp) e.leader_whatsapp = 'Informe o número ou desmarque a autorização.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const save = async (ev: React.FormEvent) => {
    ev.preventDefault()
    if (!validate()) { toast('Confira os campos destacados.', 'error'); document.querySelector('[data-error="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return }
    setSaving(true)
    const payload: CellInput = {
      ...form,
      name: form.name.trim(),
      neighborhood: form.neighborhood.trim(),
      leader_whatsapp: form.leader_whatsapp ? onlyDigits(form.leader_whatsapp) : null,
    }
    try {
      if (isNew) await createCell(payload)
      else await updateCell(id!, payload)
      toast(isNew ? 'Célula cadastrada! Já está no mapa.' : 'Alterações salvas.')
      void reload()
      nav('/admin/celulas')
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Erro ao salvar.', 'error')
    } finally { setSaving(false) }
  }

  const onFile = async (f?: File) => {
    if (!f) return
    setUploading(true)
    try { set('cover_image', await uploadImage(f, 'cells')); toast('Foto enviada.') }
    catch (e) { toast(e instanceof Error ? e.message : 'Erro no envio.', 'error') }
    finally { setUploading(false); if (fileRef.current) fileRef.current.value = '' }
  }

  const remove = async () => {
    setDeleting(true)
    try { await deleteCell(id!); toast('Célula excluída.'); void reload(); nav('/admin/celulas') }
    catch (e) { toast(e instanceof Error ? e.message : 'Erro', 'error') }
    finally { setDeleting(false) }
  }

  const previewCell = useMemo<Cell>(() => ({ ...form, id: id ?? 'preview', created_at: '', updated_at: '', name: form.name || 'Nome da célula', neighborhood: form.neighborhood || 'Bairro', latitude: hasLocation ? form.latitude : null, longitude: hasLocation ? form.longitude : null }), [form, id])

  if (loading) return <div className="mx-auto max-w-5xl space-y-4"><Skeleton className="h-12 w-64" /><Skeleton className="h-96 rounded-3xl" /></div>

  return (
    <form onSubmit={save} className="mx-auto max-w-6xl" noValidate>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/admin/celulas" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 hover:text-ink-900"><ArrowLeft className="h-4 w-4" /> Células</Link>
          <h1 className="mt-1 font-display text-3xl font-extrabold">{isNew ? 'Nova célula' : form.name || 'Editar célula'}</h1>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="outline" className="lg:hidden" onClick={() => setPreview((v) => !v)}><Eye className="h-4 w-4" /> Prévia</Button>
          <Button type="submit" loading={saving}>{!saving && <Save className="h-4 w-4" />} Salvar</Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Section title="Informações básicas">
            <div data-error={!!errors.name}><Field label="Nome da célula *" htmlFor="name" error={errors.name}><Input id="name" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Ex.: Célula Ágape" /></Field></div>
            <Field label="Descrição" htmlFor="desc" hint="Um convite curto: como é o encontro, o que acontece, o clima.">
              <Textarea id="desc" value={form.description ?? ''} onChange={text('description')} maxLength={600} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <div data-error={!!errors.target_audience} className="sm:col-span-2">
                <Field label="Tipo de célula *" error={errors.target_audience} hint="Define a cor e o ícone do pino no mapa.">
                  <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Tipo de célula">
                    {CELL_TYPES.map((t) => {
                      const on = cellTypeOf(form.target_audience).key === t.key
                      return (
                        <button key={t.key} type="button" role="radio" aria-checked={on} onClick={() => set('target_audience', t.label)}
                          className="flex flex-col items-center gap-2 rounded-2xl border-2 bg-white px-2 py-4 text-sm font-semibold transition active:scale-95"
                          style={on ? { borderColor: t.color, background: `${t.color}12`, color: t.dark } : { borderColor: '#e7e6e3' }}>
                          <TypePin type={t} size={44} />
                          {t.label}
                        </button>
                      )
                    })}
                  </div>
                </Field>
              </div>
              <Field label="Faixa etária" htmlFor="age">
                <Input id="age" list="age-list" value={form.age_group ?? ''} onChange={text('age_group')} placeholder="Ex.: 18 a 30 anos" />
                <datalist id="age-list">{AGE_GROUPS.map((a) => <option key={a} value={a} />)}</datalist>
              </Field>
            </div>
            <Field label="Pessoas participando (opcional)" htmlFor="pc" hint="Se preenchido, entra no contador “Pessoas conectadas” da página inicial.">
              <Input id="pc" type="number" min={0} inputMode="numeric" value={form.participants_count ?? ''} onChange={(e) => set('participants_count', e.target.value === '' ? null : Math.max(0, parseInt(e.target.value, 10)))} className="sm:max-w-[200px]" />
            </Field>
          </Section>

          <Section title="Dia e horário">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Dia do encontro *" htmlFor="day">
                <Select id="day" value={form.meeting_day} onChange={(e) => set('meeting_day', parseInt(e.target.value, 10))}>
                  {WEEKDAYS_FULL.map((d, i) => <option key={d} value={i}>{d}</option>)}
                </Select>
              </Field>
              <div data-error={!!errors.meeting_time}><Field label="Horário *" htmlFor="time" error={errors.meeting_time}><Input id="time" type="time" value={form.meeting_time} onChange={(e) => set('meeting_time', e.target.value)} /></Field></div>
            </div>
          </Section>

          <Section title="Localização" desc="Pesquise o endereço, clique no mapa ou arraste o pino. As coordenadas são salvas automaticamente.">
            <div className="grid gap-4 sm:grid-cols-2">
              <div data-error={!!errors.neighborhood}>
                <Field label="Bairro *" htmlFor="hood" error={errors.neighborhood}>
                  <Input id="hood" list="hood-list" value={form.neighborhood} onChange={(e) => set('neighborhood', e.target.value)} placeholder="Ex.: Centro" />
                  <datalist id="hood-list">{hoods.map((h) => <option key={h} value={h} />)}</datalist>
                </Field>
              </div>
              <Field label="Endereço" htmlFor="addr"><Input id="addr" value={form.address ?? ''} onChange={text('address')} placeholder="Rua, número" /></Field>
            </div>
            <Field label="Ponto de referência" htmlFor="ref"><Input id="ref" value={form.reference_point ?? ''} onChange={text('reference_point')} placeholder="Ex.: ao lado da praça" /></Field>
            <div data-error={!!errors.location}>
              <LocationPicker
                church={church}
                audience={form.target_audience}
                initialQuery={[form.address, form.neighborhood].filter(Boolean).join(', ')}
                value={hasLocation ? { lat: form.latitude!, lng: form.longitude! } : null}
                onChange={(p) => { setForm((f) => ({ ...f, latitude: p.lat, longitude: p.lng, location_approx: false })); setErrors((e) => ({ ...e, location: undefined })) }}
              />
              {!hasLocation && <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900">Sem localização marcada, a célula aparece na lista com “localização a confirmar”, mas não ganha pino no mapa.</p>}
              {hasLocation && form.location_approx && <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900">Localização aproximada (meio da rua). Arraste o pino até a casa certa para ficar exata.</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Latitude" htmlFor="lat"><Input id="lat" type="number" step="any" value={form.latitude ?? ''} onChange={(e) => set('latitude', e.target.value === '' ? null : parseFloat(e.target.value))} /></Field>
              <Field label="Longitude" htmlFor="lng"><Input id="lng" type="number" step="any" value={form.longitude ?? ''} onChange={(e) => set('longitude', e.target.value === '' ? null : parseFloat(e.target.value))} /></Field>
            </div>
          </Section>

          <Section title="Liderança e contato">
            <Field label="Nome do líder" htmlFor="leader"><Input id="leader" value={form.leader_name ?? ''} onChange={text('leader_name')} /></Field>
            <div data-error={!!errors.leader_whatsapp}>
              <Field label="WhatsApp do líder" htmlFor="wa" error={errors.leader_whatsapp} hint="Com DDD. Ex.: (91) 99999-9999">
                <Input id="wa" type="tel" inputMode="tel" value={form.leader_whatsapp ?? ''} onChange={text('leader_whatsapp')} />
              </Field>
            </div>
            <div className="flex items-start gap-3 rounded-2xl bg-ink-50 p-4">
              <Switch id="wapub" checked={form.whatsapp_public} onChange={(v) => set('whatsapp_public', v)} label="Líder autorizou divulgar o WhatsApp" />
              <label htmlFor="wapub" className="text-sm">
                <span className="flex items-center gap-1.5 font-semibold"><ShieldCheck className="h-4 w-4 text-brand-600" /> O líder autorizou divulgar o WhatsApp</span>
                <span className="mt-0.5 block text-ink-500">Desligado: o número fica guardado só aqui no painel, e o botão “Quero participar” leva ao WhatsApp da igreja.</span>
              </label>
            </div>
          </Section>

          <Section title="Foto e detalhes">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="h-32 w-full overflow-hidden rounded-2xl bg-ink-100 sm:w-52">
                {form.cover_image ? <img src={form.cover_image} alt="Capa da célula" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-sm text-ink-400">Sem foto</div>}
              </div>
              <div className="flex flex-wrap gap-2">
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
                <Button type="button" variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading}>{uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />} {form.cover_image ? 'Trocar foto' : 'Adicionar foto'}</Button>
                {form.cover_image && <Button type="button" variant="ghost" onClick={() => set('cover_image', null)}>Remover</Button>}
              </div>
            </div>
            <Field label="Informações adicionais" htmlFor="extra" hint="Ex.: tem estacionamento, levar Bíblia, tem espaço para crianças."><Textarea id="extra" value={form.extra_info ?? ''} onChange={text('extra_info')} /></Field>
            <div className="flex items-center justify-between rounded-2xl bg-ink-50 p-4">
              <div>
                <p className="font-semibold">Célula ativa</p>
                <p className="text-sm text-ink-500">Só células ativas aparecem no mapa público.</p>
              </div>
              <Switch checked={form.status === 'active'} onChange={(v) => set('status', v ? 'active' : 'inactive')} label="Célula ativa" />
            </div>
          </Section>

          <div className="flex flex-col-reverse justify-between gap-3 sm:flex-row">
            {!isNew ? <Button type="button" variant="ghost" className="text-red-600 hover:bg-red-50" onClick={() => setConfirmDel(true)}><Trash2 className="h-4 w-4" /> Excluir célula</Button> : <span />}
            <Button type="submit" size="lg" loading={saving}>{!saving && <Save className="h-5 w-5" />} {isNew ? 'Cadastrar célula' : 'Salvar alterações'}</Button>
          </div>
        </div>

        <aside className={`${preview ? 'block' : 'hidden'} lg:block`}>
          <div className="lg:sticky lg:top-8">
            <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[.18em] text-ink-400"><Eye className="h-4 w-4" /> Como aparece no mapa</p>
            <div className="pointer-events-none select-none"><CellCard cell={previewCell} church={church} km={null} /></div>
          </div>
        </aside>
      </div>

      <ConfirmDialog open={confirmDel} danger loading={deleting} title="Excluir célula?" confirmLabel="Excluir" onClose={() => setConfirmDel(false)} onConfirm={remove}
        description="Essa ação não pode ser desfeita. Se for só uma pausa, prefira desativar." />
    </form>
  )
}
