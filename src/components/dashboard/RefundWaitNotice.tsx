import { useEffect, useState } from 'react'
import { fetchMyRefunds, type CashRefund } from '@/lib/cash/api'

export function RefundWaitNotice({ refreshKey = 0 }: { refreshKey?: number }) {
  const [pending, setPending] = useState<CashRefund[]>([])

  useEffect(() => {
    let cancelled = false
    void fetchMyRefunds()
      .then((result) => {
        if (!cancelled) {
          setPending(result.refunds.filter((row) => row.status === 'pending_cash'))
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPending([])
        }
      })
    return () => {
      cancelled = true
    }
  }, [refreshKey])

  if (pending.length === 0) {
    return null
  }

  return (
    <div className="space-y-2">
      {pending.map((row) => (
        <p
          key={row.id}
          className="rounded-[24px] bg-app-card px-4 py-4 text-sm leading-relaxed text-white"
        >
          En espera del reembolso de{' '}
          <span className="font-semibold tabular-nums">
            ₡{row.crcAmount.toLocaleString('es-CR')}
          </span>
          . El saldo ya salió de tu cuenta. Te avisaremos por correo electrónico cuando el
          evento confirme el envío
          {row.phoneDisplay ? ` al ${row.phoneDisplay}` : ''}.
        </p>
      ))}
    </div>
  )
}
