import { useEffect, useState } from 'react'
import { enableOrderReadyPush } from '@/lib/events/push'
import {
  isIos,
  isMobile,
  isStandalone,
  type HomeInstallPrompt,
} from '@/lib/pwa/homeScreen'

export function HomeScreenNotifications() {
  const [standalone, setStandalone] = useState(isStandalone)
  const [mobile] = useState(isMobile)
  const [installEvent, setInstallEvent] = useState<HomeInstallPrompt | null>(null)
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(
    readPermission,
  )
  const [acceptedInstall, setAcceptedInstall] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      void navigator.serviceWorker.register('/sw.js').catch(() => undefined)
    }

    function onPrompt(event: Event) {
      event.preventDefault()
      setInstallEvent(event as HomeInstallPrompt)
    }
    function onInstalled() {
      setStandalone(true)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const installed = standalone || acceptedInstall
  if (installed && permission === 'granted') {
    return null
  }
  if (!mobile && !installEvent && !installed) {
    return null
  }

  async function addToHome() {
    setBusy(true)
    setMessage('')
    try {
      if (installEvent) {
        await installEvent.prompt()
        const choice = await installEvent.userChoice
        setInstallEvent(null)
        if (choice.outcome !== 'accepted') {
          return
        }
        setAcceptedInstall(true)
        setStandalone(isStandalone())
        await enableOrderReadyPush()
        setPermission(readPermission())
        return
      }

      if (isIos() && typeof navigator.share === 'function') {
        await navigator.share({
          title: 'PartyPay',
          url: `${window.location.origin}/`,
        })
        return
      }

      setMessage('Este navegador todavía no puede instalar la app.')
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return
      }
      setMessage('No se pudo añadir al inicio. Inténtalo de nuevo.')
    } finally {
      setBusy(false)
    }
  }

  async function allowNotifications() {
    setBusy(true)
    setMessage('')
    try {
      const result = await enableOrderReadyPush()
      setPermission(readPermission())
      if (result === 'denied') {
        setMessage('Las notificaciones quedaron bloqueadas. Actívalas en los ajustes del celular.')
      }
    } catch {
      setMessage('No se pudieron activar las notificaciones. Inténtalo de nuevo.')
    } finally {
      setBusy(false)
    }
  }

  if (!installed) {
    return (
      <div>
        <button
          type="button"
          disabled={busy}
          onClick={() => void addToHome()}
          className="w-full rounded-2xl bg-app-accent py-3 text-sm font-medium text-white disabled:opacity-60"
        >
          {busy ? 'Esperando…' : 'Añadir al inicio'}
        </button>
        {message ? <p className="mt-2 text-sm text-white/70">{message}</p> : null}
      </div>
    )
  }

  return (
    <div>
      <button
        type="button"
        disabled={busy || permission === 'unsupported'}
        onClick={() => void allowNotifications()}
        className="w-full rounded-2xl bg-app-accent py-3 text-sm font-medium text-white disabled:opacity-60"
      >
        {busy ? 'Esperando…' : 'Activar notificaciones'}
      </button>
      {message ? <p className="mt-2 text-sm text-white/70">{message}</p> : null}
    </div>
  )
}

function readPermission(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported'
  }
  return Notification.permission
}
