import { useEffect, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronRight, CircleHelp, Copy, Landmark, LogOut, QrCode, Shield, Store, User, X } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { Link, useNavigate } from 'react-router-dom'
import { PasswordField } from '@/components/auth/formHelpers'
import { useAuth } from '@/lib/auth/AuthContext'
import { changePassword } from '@/lib/auth/api'
import { readableError } from '@/lib/auth/readableError'
import { categoryLabel } from '@/lib/places/categories'

const APP_LOGIN_URL = 'https://partypay-stellar-daap.vercel.app/iniciar'

export default function ProfilePage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [copied, setCopied] = useState(false)

  if (!user) {
    return null
  }

  const account = user

  async function copyKey() {
    await navigator.clipboard.writeText(account.publicKey)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  async function onLogout() {
    await logout()
    navigate('/iniciar', { replace: true })
  }

  return (
    <section className="mx-auto max-w-2xl space-y-5">
      <div>
        <h1 className="text-xl font-semibold">Perfil</h1>
        <p className="mt-1 text-sm text-app-muted">Cuenta y sesión</p>
      </div>

      <div className="space-y-3 rounded-[24px] bg-app-card p-4">
        <div>
          <p className="text-xs text-app-muted">Email</p>
          <p className="mt-1 break-all text-sm">{account.email}</p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          {account.role === 'admin' ? (
            <Shield className="h-4 w-4 text-app-accent" />
          ) : account.role === 'merchant' ? (
            <Store className="h-4 w-4 text-app-accent" />
          ) : account.role === 'cashier' || account.role === 'sinpe_ops' ? (
            <Shield className="h-4 w-4 text-app-accent" />
          ) : (
            <User className="h-4 w-4 text-app-accent" />
          )}
          {account.role === 'admin'
            ? 'Super admin / Distribuidor'
            : account.role === 'merchant'
              ? 'Empresa'
              : account.role === 'cashier'
                ? 'Caja del evento'
                : account.role === 'sinpe_ops'
                  ? 'Mesa SINPE'
                  : 'Cliente'}
        </div>
        {account.role === 'merchant' && account.business ? (
          <div>
            <p className="text-xs text-app-muted">Empresa</p>
            <p className="mt-1 text-sm">{account.business.businessName}</p>
            <p className="mt-1 text-xs text-white/70">
              {account.business.contactName} · {account.business.phone}
            </p>
            <p className="mt-1 text-xs text-white/70">Cédula {account.business.taxId}</p>
            <p className="mt-1 text-xs text-app-accent">
              {categoryLabel(account.business.category)}
            </p>
            <p className="mt-1 text-xs text-white/70">{account.business.address}</p>
            <p className="mt-1 text-xs leading-relaxed text-white/70">
              {account.business.description}
            </p>
          </div>
        ) : null}
        {account.role === 'merchant' && account.place ? (
          <div>
            <p className="text-xs text-app-muted">Local</p>
            <p className="mt-1 text-sm">{account.place.name}</p>
            <p className="mt-1 text-xs text-app-accent">
              {categoryLabel(account.place.category)}
            </p>
            <p className="mt-1 text-xs text-white/70">{account.place.address}</p>
          </div>
        ) : null}
        {account.role !== 'cashier' && account.role !== 'sinpe_ops' && account.role !== 'admin' ? (
          <div>
            <p className="text-xs text-app-muted">Código SINPE</p>
            <p className="mt-1 text-sm text-white/80">
              Se genera al copiarlo en Agregar → SINPE Móvil y dura 5 minutos.
            </p>
            {account.sinpeCode ? (
              <p className="mt-1 break-all font-mono text-xs tracking-wide text-app-muted">
                Último emitido: {account.sinpeCode}
              </p>
            ) : null}
          </div>
        ) : null}
        {account.role === 'customer' ? (
          <div>
            <p className="text-xs text-app-muted">Cuenta del evento</p>
            <p className="mt-1 text-sm text-white/80">
              Tu saldo vive en la app. No necesitas copiar una clave para pedir.
            </p>
          </div>
        ) : (
          <div>
            <p className="text-xs text-app-muted">Public key</p>
            <p className="mt-1 break-all font-mono text-xs text-white/80">
              {account.publicKey}
            </p>
            <button
              type="button"
              onClick={() => void copyKey()}
              className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-app-chip px-3 py-1.5 text-xs text-white/80"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-green-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copiada' : 'Copiar'}
            </button>
          </div>
        )}
      </div>

      <AppLoginQr />

      {account.role === 'customer' ? (
        <Link
          to="/profile/faq"
          className="inline-flex w-full items-center justify-between gap-2 rounded-2xl bg-app-card px-4 py-3 text-sm font-medium"
        >
          <span className="inline-flex items-center gap-2">
            <CircleHelp className="h-4 w-4 text-app-accent" />
            Preguntas frecuentes
          </span>
          <ChevronRight className="h-4 w-4 text-app-muted" />
        </Link>
      ) : null}

      {account.role === 'admin' ? (
        <Link
          to="/rwa"
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-app-card py-3 text-sm font-medium"
        >
          <Landmark className="h-4 w-4 text-app-accent" />
          Activos reales (RWA)
        </Link>
      ) : null}

      {account.isGuestDemo ? null : <ChangePasswordForm />}

      <button
        type="button"
        onClick={() => void onLogout()}
        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-app-card py-3 text-sm font-medium text-red-400"
      >
        <LogOut className="h-4 w-4" />
        Cerrar sesión
      </button>
    </section>
  )
}

function AppLoginQr() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) {
      return
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex w-full items-center justify-between gap-2 rounded-2xl bg-app-card px-4 py-3 text-left text-sm font-medium"
      >
        <span className="inline-flex items-center gap-2">
          <QrCode className="h-4 w-4 text-app-accent" />
          <span>
            <span className="block">QR de la app</span>
            <span className="mt-0.5 block text-xs font-normal text-app-muted">
              Ábrelo y enséñalo para que entren
            </span>
          </span>
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-app-muted" />
      </button>
      {open
        ? createPortal(
            <div
              className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-white px-6 text-neutral-950"
              role="dialog"
              aria-modal="true"
              aria-labelledby="app-login-qr-title"
            >
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="absolute right-4 inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-3 py-2 text-sm font-medium"
                style={{ top: 'max(1rem, env(safe-area-inset-top))' }}
              >
                <X className="h-4 w-4" />
                Cerrar
              </button>
              <p id="app-login-qr-title" className="text-center text-2xl font-semibold tracking-tight">
                Escanea para entrar
              </p>
              <p className="mt-2 max-w-xs text-center text-sm text-neutral-500">
                Abre el inicio de sesión de PartyPay
              </p>
              <div className="mt-6 rounded-3xl border border-neutral-200 bg-white p-4">
                <QRCodeSVG value={APP_LOGIN_URL} size={280} level="M" bgColor="#ffffff" fgColor="#171717" />
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  )
}

function ChangePasswordForm() {
  const [currentPassword, setCurrentPassword] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setMessage('')
    if (password !== confirmPassword) {
      setError('Las contraseñas nuevas no coinciden')
      return
    }
    setSubmitting(true)
    try {
      const result = await changePassword({ currentPassword, password })
      setCurrentPassword('')
      setPassword('')
      setConfirmPassword('')
      setMessage(result.message)
    } catch (err) {
      setError(readableError(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={(event) => void onSubmit(event)} className="space-y-3 rounded-[24px] bg-app-card p-4">
      <div>
        <h2 className="text-sm font-semibold">Cambiar contraseña</h2>
        <p className="mt-1 text-xs text-app-muted">
          Pide la contraseña actual y cierra las otras sesiones.
        </p>
      </div>
      <PasswordField
        label="Contraseña actual"
        name="current-password"
        autoComplete="current-password"
        value={currentPassword}
        onChange={setCurrentPassword}
      />
      <PasswordField
        label="Contraseña nueva"
        name="new-password"
        autoComplete="new-password"
        value={password}
        onChange={setPassword}
      />
      <PasswordField
        label="Repite la contraseña nueva"
        name="confirm-password"
        autoComplete="new-password"
        value={confirmPassword}
        onChange={setConfirmPassword}
      />
      {error ? <p className="text-sm text-red-400">{error}</p> : null}
      {message ? <p className="text-sm text-green-400">{message}</p> : null}
      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-2xl bg-app-accent py-3 text-sm font-medium text-white disabled:opacity-60"
      >
        {submitting ? 'Guardando…' : 'Actualizar contraseña'}
      </button>
    </form>
  )
}
