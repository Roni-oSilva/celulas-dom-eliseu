import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Lock, ShieldAlert } from 'lucide-react'
import { Logo } from '@/components/layout/Logo'
import { Button } from '@/components/ui/button'
import { Field, Input } from '@/components/ui/field'
import { useAdmin } from '@/hooks/useAdmin'
import { isSupabaseConfigured, localPasswordExists, signIn } from '@/lib/api'

export default function AdminLogin() {
  const { isAdmin, checking, refresh } = useAdmin()
  const nav = useNavigate()
  const loc = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const firstLocal = !isSupabaseConfigured && !localPasswordExists()

  useEffect(() => { document.title = 'Entrar · Painel' }, [])
  if (!checking && isAdmin) return <Navigate to={(loc.state as { from?: string })?.from ?? '/admin'} replace />

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true); setErr(null)
    try { await signIn(email.trim(), password); await refresh(); nav('/admin', { replace: true }) }
    catch (e2) { setErr(e2 instanceof Error ? e2.message : 'Erro ao entrar.') }
    finally { setBusy(false) }
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-ink-950 p-12 text-white lg:flex lg:flex-col">
        <div className="pointer-events-none absolute -left-20 bottom-0 h-96 w-96 rounded-full bg-brand-500/30 blur-[120px]" />
        <Logo light />
        <div className="relative mt-auto">
          <h1 className="font-display text-5xl font-extrabold leading-tight">Painel das células</h1>
          <p className="mt-4 max-w-md text-white/60">Cadastre, edite e acompanhe as células da Igreja do Evangelho Pleno sem precisar mexer em código.</p>
        </div>
      </div>
      <div className="flex items-center justify-center p-6">
        <motion.form onSubmit={submit} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm space-y-5">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 hover:text-ink-900"><ArrowLeft className="h-4 w-4" /> Voltar ao site</Link>
          <div>
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600"><Lock className="h-6 w-6" /></span>
            <h2 className="mt-4 font-display text-3xl font-extrabold">{firstLocal ? 'Criar senha do painel' : 'Entrar no painel'}</h2>
            <p className="mt-1 text-sm text-ink-500">Acesso restrito a administradores autorizados.</p>
          </div>

          {!isSupabaseConfigured && (
            <div className="flex gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
              <ShieldAlert className="h-5 w-5 shrink-0" />
              <p><b>Modo local de teste.</b> O Supabase ainda não foi configurado, então os dados ficam só neste navegador. Configure o <code>.env</code> para publicar de verdade.</p>
            </div>
          )}

          {isSupabaseConfigured && (
            <Field label="E-mail" htmlFor="email">
              <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
          )}
          <Field label={firstLocal ? 'Crie uma senha (mín. 6 caracteres)' : 'Senha'} htmlFor="pass">
            <Input id="pass" type="password" autoComplete={firstLocal ? 'new-password' : 'current-password'} required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          {err && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{err}</p>}
          <Button type="submit" size="lg" className="w-full" loading={busy}>{firstLocal ? 'Criar e entrar' : 'Entrar'}</Button>
        </motion.form>
      </div>
    </div>
  )
}
