import {
  isEventRatePin,
  type EventRatePin,
} from './reflectorPrice.js'

/**
 * Tipo de cambio del evento. Ballena Vibes lo fija con Reflector (SEP-40):
 * una lectura, y esa cifra entra, cobra y sale. La venta BCCR del 12 dic
 * queda solo como respaldo de las pruebas y de una noche sin oráculo.
 */

export const BCCR_VENTA_CRC_PER_USDC = 445.67
export const BCCR_RATE_DATE = '2026-12-12'
export const BCCR_RATE_SOURCE = 'https://api.hacienda.go.cr/indicadores/tc/dolar'
export const CRC_PER_ROJO = 1000

export type { EventRatePin }

let pinnedRate: EventRatePin | null = null

export function eventRatePin(): EventRatePin | null {
  return pinnedRate
}

export function setEventRate(pin: EventRatePin): void {
  if (!isEventRatePin(pin)) {
    throw new Error('El tipo de cambio del evento no es válido')
  }
  pinnedRate = pin
}

const STROOPS = 10_000_000n
const RATE_SCALE = 1_000_000n

export type EventPromo = {
  discountPct?: number
  buyQty?: number
  getQty?: number
}

export type EventCharge = {
  unitCrc: number
  unitUsdc: string
  lineCrc: number
  lineUsdc: string
  asset: 'USDC'
}

function readEnv(name: string): string {
  try {
    const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } })
      .process
    const fromProcess = proc?.env?.[name]?.trim()
    if (fromProcess) {
      return fromProcess
    }
  } catch {
    // El bundle del navegador no tiene process.
  }
  try {
    const env = (import.meta as { env?: Record<string, string | undefined> }).env
    return (env?.[`VITE_${name}`] ?? env?.[name] ?? '').trim()
  } catch {
    return ''
  }
}

export function eventRateCrcPerUsdc(): number {
  if (pinnedRate) {
    return pinnedRate.crcPerUsdc
  }
  const parsed = Number(readEnv('EVENT_RATE_CRC_PER_USDC'))
  if (Number.isFinite(parsed) && parsed > 0) {
    return parsed
  }
  return BCCR_VENTA_CRC_PER_USDC
}

export function formatEventRate(rate = eventRateCrcPerUsdc()): string {
  return rate.toLocaleString('es-CR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  })
}

export function eventRateQuoteLabel(): string {
  if (!pinnedRate) {
    return ''
  }
  const when = new Date(pinnedRate.quotedAt)
  if (Number.isNaN(when.getTime())) {
    return 'Reflector'
  }
  const text = when.toLocaleString('es-CR', {
    timeZone: 'America/Costa_Rica',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  })
  return `Reflector, ${text}`
}

/**
 * Evento B: el saldo gastable es USDC de Circle en testnet, a este tipo fijo.
 * Sin variable, esta noche queda en USDC. EVENT_SETTLEMENT=rojos vuelve a la paridad vieja.
 */
export function usdcEventEnabled(): boolean {
  const value = readEnv('EVENT_SETTLEMENT').toLowerCase()
  if (value === 'rojos' || value === 'off' || value === '0' || value === 'false') {
    return false
  }
  return true
}

export function eventTokenCode(): string {
  return usdcEventEnabled() ? 'USDC' : 'ROJOS'
}

/** Créditos viejos están en ROJOS (₡1,000 = 1). Los de esta noche están en USDC. */
export function creditedTokenCode(crcAmount: number, tokenAmount: number): string {
  if (!usdcEventEnabled()) {
    return 'ROJOS'
  }
  if (!(crcAmount > 0) || !(tokenAmount > 0)) {
    return 'USDC'
  }
  const rojosGap = Math.abs(Math.round(tokenAmount * CRC_PER_ROJO) - Math.round(crcAmount))
  const usdcGap = Math.abs(usdcToCrc(tokenAmount) - Math.round(crcAmount))
  return rojosGap <= usdcGap ? 'ROJOS' : 'USDC'
}

function rateMicros(rate = eventRateCrcPerUsdc()): bigint {
  const micros = Math.round(rate * 1_000_000)
  if (!Number.isSafeInteger(micros) || micros <= 0) {
    throw new Error('El tipo de cambio del evento no es válido')
  }
  return BigInt(micros)
}

function stroopsToAmount(stroops: bigint): string {
  if (stroops <= 0n) {
    throw new Error('El monto USDC debe ser mayor que cero')
  }
  const whole = stroops / STROOPS
  const frac = (stroops % STROOPS).toString().padStart(7, '0').replace(/0+$/, '')
  return frac ? `${whole.toString()}.${frac}` : whole.toString()
}

export function amountToStroops(amount: string | number): bigint {
  const trimmed = String(amount).trim()
  if (!/^\d+(\.\d+)?$/.test(trimmed)) {
    throw new Error('El monto no es válido')
  }
  const [whole, frac = ''] = trimmed.split('.')
  const frac7 = `${frac}0000000`.slice(0, 7)
  return BigInt(whole) * STROOPS + BigInt(frac7)
}

/** Colones enteros → USDC con 7 decimales, redondeo mitad hacia arriba. */
export function crcToUsdc(crc: number, rate = eventRateCrcPerUsdc()): string {
  if (!Number.isFinite(crc) || crc <= 0) {
    throw new Error('El monto en colones no es válido')
  }
  const colones = BigInt(Math.round(crc))
  const den = rateMicros(rate)
  const num = colones * STROOPS * RATE_SCALE
  const stroops = (num + den / 2n) / den
  return stroopsToAmount(stroops)
}

/** USDC → colones enteros, el mismo tipo de cambio. */
export function usdcToCrc(usdc: number | string, rate = eventRateCrcPerUsdc()): number {
  const stroops = amountToStroops(usdc)
  const den = STROOPS * RATE_SCALE
  const num = stroops * rateMicros(rate)
  return Number((num + den / 2n) / den)
}

/**
 * Precio de carta en colones.
 * ROJOS guarda la carta histórica: 1.5 = ₡1,500.
 * USDC ya es el cobro del evento y se vuelve a colones con el tipo fijo.
 */
export function catalogCrc(price: string | number, asset: string): number {
  const amount = Number(price)
  if (!Number.isFinite(amount) || amount <= 0) {
    return 0
  }
  const code = asset.trim().toUpperCase()
  if (code === 'USDC' || code === 'USD') {
    return usdcToCrc(amount)
  }
  return Math.round(amount * CRC_PER_ROJO)
}

export function tokenAmountToCrc(amount: number): number {
  if (!Number.isFinite(amount) || amount <= 0) {
    return 0
  }
  if (usdcEventEnabled()) {
    return usdcToCrc(amount)
  }
  return Math.round(amount * CRC_PER_ROJO)
}

export function formatCrc(crc: number): string {
  return `₡${Math.round(crc).toLocaleString('es-CR')}`
}

/** Dólares en pantalla: dos decimales. El cobro en red sigue con la precisión del contrato. */
export function formatUsdc(amount: string | number): string {
  const numeric = Number(amount)
  if (!Number.isFinite(numeric)) {
    return String(amount)
  }
  return new Intl.NumberFormat('es-CR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numeric)
}

export function payableQty(qty: number, promo?: EventPromo): number {
  const buyQty = promo?.buyQty ?? 0
  const getQty = promo?.getQty ?? 0
  if (buyQty <= 0 || getQty <= 0) {
    return qty
  }
  const group = buyQty + getQty
  return qty - Math.floor(qty / group) * getQty
}

function multiplyStroops(amount: string, times: number): bigint {
  const timesUnits = BigInt(Math.round(times * 10_000_000))
  return (amountToStroops(amount) * timesUnits) / 10_000_000n
}

/** Lo que se cobra en el contrato: precio de carta en colones, pasado a USDC. */
export function scaleUsdc(amount: string, times: number): string {
  if (!(times > 0)) {
    return '0'
  }
  return stroopsToAmount(multiplyStroops(amount, times))
}

export function formatStroops(stroops: bigint): string {
  if (stroops === 0n) {
    return '0'
  }
  return stroopsToAmount(stroops)
}

export function chargeForProduct(input: {
  price: string | number
  asset: string
  qty: number
  promo?: EventPromo
}): EventCharge {
  const unitCrc = catalogCrc(input.price, input.asset)
  if (!(unitCrc > 0)) {
    return { unitCrc: 0, unitUsdc: '0', lineCrc: 0, lineUsdc: '0', asset: 'USDC' }
  }
  const unitUsdc = crcToUsdc(unitCrc)
  const paidQty = payableQty(input.qty, input.promo)
  const discount = Math.min(Math.max(input.promo?.discountPct ?? 0, 0), 100) / 100
  let lineStroops = multiplyStroops(unitUsdc, paidQty)
  if (discount > 0) {
    lineStroops = (lineStroops * BigInt(Math.round((1 - discount) * 10_000))) / 10_000n
  }
  const lineUsdc = stroopsToAmount(lineStroops)
  return {
    unitCrc,
    unitUsdc,
    lineCrc: usdcToCrc(lineUsdc),
    lineUsdc,
    asset: 'USDC',
  }
}

export function sameEventAsset(left: string, right: string): boolean {
  if (left.trim().toUpperCase() === right.trim().toUpperCase()) {
    return true
  }
  if (!usdcEventEnabled()) {
    return false
  }
  const menu = new Set(['USDC', 'USD', 'ROJOS'])
  return menu.has(left.trim().toUpperCase()) && menu.has(right.trim().toUpperCase())
}
