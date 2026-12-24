import { Smartphone } from 'lucide-react'
import { EventRateNote } from '@/components/event/EventMoney'
import { usdcEventEnabled } from '@/lib/fx/eventRate'
import { ClaimLookupPanel } from '@/components/admin/ClaimLookupPanel'
import { SinpeRefundQueue } from '@/components/admin/SinpeRefundQueue'
import { UnassignedDepositsPanel } from '@/components/admin/UnassignedDepositsPanel'

export function SinpeOpsDashboard() {
  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-app-accent">
          Mesa SINPE
        </p>
        <h1 className="mt-1 text-xl font-semibold">Depósitos y reclamos</h1>
        <p className="mt-1 text-sm text-app-muted">
          Empareja correos sin cuenta y reclamos por número de referencia. Si
          otorgás a mano, ese comprobante queda marcado y no se acredita otra
          vez cuando llegue el correo.
        </p>
      </div>
      <p className="flex items-center gap-2 text-xs text-app-muted">
        <Smartphone className="h-4 w-4 text-app-accent" />
        {usdcEventEnabled()
          ? 'USDC al tipo de cambio fijo del evento, sin promo.'
          : 'Paridad ₡1,000 = 1 ROJO, sin promo.'}
      </p>
      <EventRateNote />
      <SinpeRefundQueue />
      <UnassignedDepositsPanel />
      <ClaimLookupPanel />
    </div>
  )
}
