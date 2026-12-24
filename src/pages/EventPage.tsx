import { useEffect, useState } from 'react'
import { ErrorModal } from '@/components/feedback/ErrorModal'
import { LoadingHint } from '@/components/feedback/LoadingHint'
import { useSearchParams } from 'react-router-dom'
import { CustomerEventMenu } from '@/components/event/CustomerEventMenu'
import { MerchantEventCatalog } from '@/components/event/MerchantEventCatalog'
import { MerchantOrderQueue } from '@/components/event/MerchantOrderQueue'
import { QrScanLog } from '@/components/event/QrScanLog'
import { useAuth } from '@/lib/auth/AuthContext'
import { fetchEventVenues } from '@/lib/events/api'
import { readableError } from '@/lib/auth/readableError'
import type { EventVenue } from '@/types/event'

export default function EventPage() {
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const merchantFromUrl = params.get('merchant') ?? ''
  const [venues, setVenues] = useState<EventVenue[]>([])
  const [venuesLoading, setVenuesLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [tab, setTab] = useState<'carta' | 'pedidos'>('carta')

  useEffect(() => {
    if (user?.role !== 'customer') {
      return
    }
    let cancelled = false
    setVenuesLoading(true)
    void fetchEventVenues()
      .then((venuesResult) => {
        if (!cancelled) {
          setVenues(venuesResult.venues)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(readableError(err))
        }
      })
      .finally(() => {
        if (!cancelled) {
          setVenuesLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [user?.role])

  if (!user) {
    return null
  }

  if (user.role === 'merchant' && user.id) {
    return (
      <div className="space-y-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-app-accent">
            Empresa
          </p>
          <h1 className="mt-1 text-xl font-semibold">Barra o tienda</h1>
        </div>
        <QrScanLog />
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            className={`rounded-2xl py-2.5 text-sm ${
              tab === 'carta' ? 'bg-app-accent' : 'bg-app-chip'
            }`}
            onClick={() => setTab('carta')}
          >
            Productos
          </button>
          <button
            type="button"
            className={`rounded-2xl py-2.5 text-sm ${
              tab === 'pedidos' ? 'bg-app-accent' : 'bg-app-chip'
            }`}
            onClick={() => setTab('pedidos')}
          >
            Pedidos
          </button>
        </div>
        {tab === 'carta' ? (
          <MerchantEventCatalog merchantId={user.id} />
        ) : (
          <MerchantOrderQueue />
        )}
      </div>
    )
  }

  if (user.role !== 'customer') {
    return (
      <p className="text-sm text-app-muted">
        Esta pantalla es para clientes y empresas del evento.
      </p>
    )
  }

  if (merchantFromUrl) {
    return (
      <CustomerEventMenu
        merchantId={merchantFromUrl}
        onBack={
          venues.length > 1
            ? () => {
                params.delete('merchant')
                setParams(params)
              }
            : undefined
        }
      />
    )
  }

  if (venues.length === 1) {
    return <CustomerEventMenu merchantId={venues[0].merchantId} />
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-app-accent">Evento</p>
        <h1 className="mt-1 text-2xl font-semibold">Barras y tiendas</h1>
        <p className="mt-2 text-base text-app-muted">
          Elige una barra o una tienda, ordena y muestra tu número al retirar.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {venues.map((venue) => (
          <button
            key={venue.merchantId}
            type="button"
            className="w-full rounded-[28px] bg-app-card px-5 py-6 text-left"
            onClick={() => setParams({ merchant: venue.merchantId })}
          >
            <h2 className="text-2xl font-semibold">{venue.title}</h2>
            <p className="mt-2 text-base text-app-muted">
              {venue.mode === 'store' ? 'Tienda' : 'Evento'} · {venue.productCount} productos ·
              retiro en {venue.pickupLabel}
            </p>
          </button>
        ))}
      </div>
      {venuesLoading ? <LoadingHint label="Cargando la carta…" /> : null}
      {!venuesLoading && venues.length === 0 ? (
        <p className="text-sm text-app-muted">Todavía no hay cartas publicadas.</p>
      ) : null}
      {error ? <ErrorModal message={error} onClose={() => setError(null)} /> : null}
    </div>
  )
}
