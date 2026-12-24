import { useEffect, useState } from 'react'
import { LoadingHint } from '@/components/feedback/LoadingHint'
import { fetchQrScans } from '@/lib/events/api'

type QrScan = {
  id: string
  createdAt: string
  device: string
  email: string | null
}

export function QrScanLog() {
  const [scans, setScans] = useState<QrScan[] | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const result = await fetchQrScans()
        if (!cancelled) {
          setScans(result.scans)
        }
      } catch {
        if (!cancelled) {
          setScans([])
        }
      }
    }

    void load()
    const id = window.setInterval(() => void load(), 8000)
    return () => {
      cancelled = true
      window.clearInterval(id)
    }
  }, [])

  const named = scans?.filter((scan) => scan.email).length ?? 0

  return (
    <section className="space-y-3 rounded-[24px] bg-app-card p-4">
      <div>
        <h2 className="text-[17px] font-semibold">Registro del QR</h2>
        <p className="mt-1 text-sm text-app-muted">
          Cada escaneo queda aquí, gratis. Si la persona entra con su cuenta, se guarda el correo.
        </p>
      </div>
      {scans === null ? <LoadingHint label="Cargando escaneos…" /> : null}
      {scans && scans.length === 0 ? (
        <p className="text-sm text-app-muted">Nadie ha escaneado el QR todavía.</p>
      ) : null}
      {scans && scans.length > 0 ? (
        <>
          <p className="text-sm">
            {scans.length} escaneos · {named} con cuenta
          </p>
          <ul className="max-h-80 space-y-2 overflow-y-auto">
            {scans.map((scan) => (
              <li key={scan.id} className="rounded-2xl bg-app-chip px-3 py-2 text-sm">
                <p className="font-medium">{scan.email ?? 'Sin cuenta todavía'}</p>
                <p className="text-xs text-app-muted">
                  {scan.device} · {formatWhen(scan.createdAt)}
                </p>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  )
}

function formatWhen(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return ''
  }
  return date.toLocaleString('es-CR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}
