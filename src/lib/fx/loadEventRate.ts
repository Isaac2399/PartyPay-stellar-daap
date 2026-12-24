import { eventRatePin, setEventRate, usdcEventEnabled } from './eventRate.js'
import { isEventRatePin } from './reflectorPrice.js'

let loading: Promise<void> | null = null

/** Trae la tasa ya congelada. No muestra colones hasta que esta promesa resuelve. */
export function loadEventRate(): Promise<void> {
  if (!usdcEventEnabled() || eventRatePin()) {
    return Promise.resolve()
  }
  if (!loading) {
    loading = attempt().finally(() => {
      loading = null
    })
  }
  return loading
}

async function attempt(): Promise<void> {
  let last = 'No se pudo leer el tipo de cambio'
  for (let tryNumber = 1; tryNumber <= 4; tryNumber += 1) {
    try {
      const response = await fetch('/api/events/fx-rate', { cache: 'no-store' })
      const body = (await response.json()) as { error?: string; rate?: unknown }
      if (!response.ok || !isEventRatePin(body.rate)) {
        throw new Error(body.error || 'No se pudo leer el tipo de cambio')
      }
      setEventRate(body.rate)
      return
    } catch (error) {
      last = error instanceof Error ? error.message : last
      await new Promise((resolve) => setTimeout(resolve, 400 * tryNumber))
    }
  }
  throw new Error(last)
}
