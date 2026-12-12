import { useEffect, useRef, useState } from 'react'
import { ImagePlus, Loader2, MapPin, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, Input, Textarea } from '@/components/ui/field'
import { Skeleton } from '@/components/ui/misc'
import { LocationPicker } from '@/components/admin/LocationPicker'
import { LogoMark } from '@/components/layout/Logo'
import { getChurch, saveChurch, uploadImage } from '@/lib/api'
import { useData } from '@/hooks/useData'
import { useToast } from '@/hooks/useToast'
import { onlyDigits } from '@/lib/utils'
import type { Church } from '@/types'

export default function AdminChurch() {
  const { reload } = useData()
  const toast = useToast()
  const [c, setC] = useState<Church | null>(null)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => { document.title = 'Igreja · Painel'; getChurch().then(setC).catch((e) => toast(e.message, 'error')) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  if (!c) return <div className="mx-auto max-w-4xl space-y-4"><Skeleton className="h-12 w-64" /><Skeleton className="h-96 rounded-3xl" /></div>

  const set = <K extends keyof Church>(k: K, v: Church[K]) => setC({ ...c, [k]: v })
  const txt = (k: keyof Church) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(k, (e.target.value || null) as never)

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!c.name.trim()) { toast('Informe o nome da igreja.', 'error'); return }
    setSaving(true)
    try {
      const saved = await saveChurch({
        ...c,
        name: c.name.trim(),
        phone: c.phone ? onlyDigits(c.phone) : null,
        whatsapp: c.whatsapp ? onlyDigits(c.whatsapp) : null,
        instagram: c.instagram ? c.instagram.replace(/^@/, '').trim() : null,
      })
      setC(saved)
      toast('Dados da igreja salvos.')
      void reload()
    } catch (err) { toast(err instanceof Error ? err.message : 'Erro ao salvar.', 'error') }
    finally { setSaving(false) }
  }

  const onLogo = async (f?: File) => {
    if (!f) return
    setUploading(true)
    try { set('logo_url', await uploadImage(f, 'church')); toast('Logo enviada. Clique em salvar para aplicar.') }
    catch (err) { toast(err instanceof Error ? err.message : 'Erro', 'error') }
    finally { setUploading(false); if (fileRef.current) fileRef.current.value = '' }
  }

  const hasLoc = c.latitude != null && c.longitude != null

  return (
    <form onSubmit={save} className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Igreja</h1>
          <p className="text-ink-500">Dados institucionais e localização da sede (marcador especial no mapa).</p>
        </div>
        <Button type="submit" loading={saving}>{!saving && <Save className="h-4 w-4" />} Salvar</Button>
      </div>

      <section className="space-y-4 rounded-3xl bg-white p-5 shadow-sm sm:p-7">
        <div className="flex items-center gap-4">
          <LogoMark src={c.logo_url} className="h-20 w-20 rounded-2xl" />
          <div className="flex flex-wrap gap-2">
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onLogo(e.target.files?.[0])} />
            <Button type="button" variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading}>{uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />} {c.logo_url ? 'Trocar logo' : 'Enviar logo'}</Button>
            {c.logo_url && <Button type="button" variant="ghost" onClick={() => set('logo_url', null)}>Remover</Button>}
          </div>
        </div>
        <Field label="Nome *" htmlFor="cname"><Input id="cname" value={c.name} onChange={(e) => set('name', e.target.value)} /></Field>
        <Field label="Endereço" htmlFor="caddr"><Input id="caddr" value={c.address ?? ''} onChange={txt('address')} placeholder="Rua, número, bairro — Dom Eliseu – PA" /></Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Telefone" htmlFor="cphone"><Input id="cphone" type="tel" value={c.phone ?? ''} onChange={txt('phone')} /></Field>
          <Field label="WhatsApp" htmlFor="cwa" hint="Usado quando o líder não autorizou o próprio número."><Input id="cwa" type="tel" value={c.whatsapp ?? ''} onChange={txt('whatsapp')} /></Field>
          <Field label="Instagram" htmlFor="cig"><Input id="cig" value={c.instagram ?? ''} onChange={txt('instagram')} placeholder="@perfil" /></Field>
        </div>
        <Field label="Horários de culto" htmlFor="cst" hint="Aparece ao clicar no marcador da igreja."><Textarea id="cst" value={c.service_times ?? ''} onChange={txt('service_times')} placeholder={'Ex.: Domingo 19h — Culto da Família'} /></Field>
        <Field label="Sobre a igreja" htmlFor="cdesc"><Textarea id="cdesc" value={c.description ?? ''} onChange={txt('description')} /></Field>
      </section>

      <section className="space-y-4 rounded-3xl bg-white p-5 shadow-sm sm:p-7">
        <div>
          <h2 className="flex items-center gap-2 font-display text-lg font-bold"><MapPin className="h-5 w-5 text-brand-500" /> Localização da sede</h2>
          <p className="text-sm text-ink-500">Fica fixa no mapa público até você alterar aqui.</p>
        </div>
        <LocationPicker variant="church" initialQuery={c.address ?? ''} value={hasLoc ? { lat: c.latitude!, lng: c.longitude! } : null} onChange={(p) => setC({ ...c, latitude: p.lat, longitude: p.lng })} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Latitude" htmlFor="clat"><Input id="clat" type="number" step="any" value={c.latitude ?? ''} onChange={(e) => set('latitude', e.target.value === '' ? null : parseFloat(e.target.value))} /></Field>
          <Field label="Longitude" htmlFor="clng"><Input id="clng" type="number" step="any" value={c.longitude ?? ''} onChange={(e) => set('longitude', e.target.value === '' ? null : parseFloat(e.target.value))} /></Field>
        </div>
        {hasLoc && <button type="button" onClick={() => setC({ ...c, latitude: null, longitude: null })} className="text-sm font-semibold text-red-600">Remover localização</button>}
      </section>

      <div className="flex justify-end"><Button type="submit" size="lg" loading={saving}>{!saving && <Save className="h-5 w-5" />} Salvar dados da igreja</Button></div>
    </form>
  )
}
