import { useState } from 'react'
import {
  catalogCrc,
  crcToUsdc,
  eventRateCrcPerUsdc,
  eventRateQuoteLabel,
  formatCrc,
  formatEventRate,
  formatUsdc,
  usdcEventEnabled,
  usdcToCrc,
} from '@/lib/fx/eventRate'
import { stellarConfig } from '@/lib/stellar/config'
import { formatAmount } from '@/lib/stellar/useAccountBalances'

const VIEW_KEY = 'partypay-money-view'

export function EventMoney({ amount, asset }: { amount: string; asset: string }) {
  if (!usdcEventEnabled()) {
    const hideCode = asset.toUpperCase() === stellarConfig.loyalty.code.toUpperCase()
    return (
      <>
        {formatAmount(amount)}
        {hideCode ? '' : ` ${asset}`}
      </>
    )
  }
  const crc = catalogCrc(amount, asset)
  const code = asset.trim().toUpperCase()
  const usdc =
    crc > 0 && code !== 'USDC' && code !== 'USD' ? crcToUsdc(crc) : amount
  return (
    <span className="inline-flex flex-col items-end text-right">
      <span className="tabular-nums">{crc > 0 ? formatCrc(crc) : formatAmount(amount)}</span>
      <span className="text-xs font-normal text-white/60">{formatUsdc(usdc)} USDC</span>
    </span>
  )
}

function readMoneyView(): 'crc' | 'usd' {
  try {
    return localStorage.getItem(VIEW_KEY) === 'usd' ? 'usd' : 'crc'
  } catch {
    return 'crc'
  }
}

/** Saldo del cliente: el colón siempre va más grande que el dólar. */
export function EventBalance({ usdc }: { usdc: string }) {
  const [view, setView] = useState<'crc' | 'usd'>(readMoneyView)
  const crc = Number(usdc) > 0 ? usdcToCrc(usdc) : 0

  function choose(next: 'crc' | 'usd') {
    setView(next)
    try {
      localStorage.setItem(VIEW_KEY, next)
    } catch {
      // El modo privado no guarda la preferencia.
    }
  }

  const dollarsActive = view === 'usd'

  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        <div
          className="inline-flex rounded-full bg-app-chip p-1"
          role="group"
          aria-label="Ver el saldo en colones o en dólares"
        >
          <button
            type="button"
            aria-pressed={view === 'crc'}
            onClick={() => choose('crc')}
            className={`rounded-full px-3 py-1 text-sm font-medium ${
              view === 'crc' ? 'bg-app-accent text-white' : 'text-white/70'
            }`}
          >
            Colones
          </button>
          <button
            type="button"
            aria-pressed={view === 'usd'}
            onClick={() => choose('usd')}
            className={`rounded-full px-3 py-1 text-sm font-medium ${
              view === 'usd' ? 'bg-white/15 text-white' : 'text-white/70'
            }`}
          >
            Dólares
          </button>
        </div>
        <EventRateNote />
      </div>
      <p className="text-4xl font-semibold tracking-tight tabular-nums min-[380px]:text-5xl">
        {formatCrc(crc)}
      </p>
      <p
        className={`mt-1 tabular-nums ${
          dollarsActive ? 'text-xl font-semibold text-white' : 'text-lg font-medium text-white/55'
        }`}
      >
        {formatUsdc(usdc)} USDC
      </p>
    </div>
  )
}

export function EventRateNote({ className = '' }: { className?: string }) {
  const [open, setOpen] = useState(false)
  if (!usdcEventEnabled()) {
    return null
  }
  const rate = eventRateCrcPerUsdc()
  const centered = className.includes('text-center')
  return (
    <div className={`${className} ${centered ? 'flex flex-col items-center' : ''}`}>
      <button
        type="button"
        aria-expanded={open}
        aria-label="Ver el tipo de cambio"
        onClick={() => setOpen((value) => !value)}
        className="grid h-7 w-7 place-items-center rounded-full bg-app-chip text-sm font-semibold leading-none text-white/80"
      >
        ?
      </button>
      {open ? (
        <p className="mt-2 max-w-sm text-left text-xs leading-relaxed text-app-muted">
          Tipo de cambio fijo: ₡{formatEventRate(rate)} por USDC. La misma cifra al
          recargar, comprar y devolver. {eventRateQuoteLabel()}.
        </p>
      ) : null}
    </div>
  )
}
