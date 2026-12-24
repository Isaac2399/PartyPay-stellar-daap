/** Oráculo FX de Reflector en mainnet. Solo lectura. SEP-40. */
export const REFLECTOR_ORACLE_ID =
  'CBKGPWGKSKZF52CFHMTRR23TBWTPMRDIYZ4O2P5VS65BMHYH4DXMCJZC'

/** La base del oráculo es USD. CRC es cuántos dólares vale un colón. */
export const REFLECTOR_CRC_ASSET = 'CRC'

const MICROS = 1_000_000n
const MIN_CRC_PER_USDC = 250
const MAX_CRC_PER_USDC = 900
const MAX_FUTURE_SEC = 10 * 60
const MAX_AGE_SEC = 24 * 60 * 60

export type EventRatePin = {
  crcPerUsdc: number
  source: 'reflector'
  oracle: string
  asset: 'CRC'
  quotedAt: string
  price: string
  decimals: number
}

/**
 * El oráculo publica dólares por colón, con `decimals` decimales.
 * El evento cobra al revés: colones por USDC, con 6 decimales.
 */
export function crcPerUsdcFromReflector(price: bigint, decimals: number): number {
  if (price <= 0n || !Number.isInteger(decimals) || decimals < 0 || decimals > 18) {
    throw new Error('El precio del oráculo no es válido')
  }
  const scale = 10n ** BigInt(decimals)
  const micros = (scale * MICROS + price / 2n) / price
  const rate = Number(micros) / 1_000_000
  if (!Number.isFinite(rate) || rate < MIN_CRC_PER_USDC || rate > MAX_CRC_PER_USDC) {
    throw new Error('El tipo de cambio del oráculo está fuera de rango')
  }
  if (Math.round(rate * 1_000_000) !== Number(micros)) {
    throw new Error('El tipo de cambio del oráculo no se puede guardar')
  }
  return rate
}

export function reflectorQuoteIsFresh(timestampSec: number, nowSec: number): boolean {
  if (!Number.isFinite(timestampSec) || !Number.isFinite(nowSec)) {
    return false
  }
  const age = nowSec - timestampSec
  return age >= -MAX_FUTURE_SEC && age <= MAX_AGE_SEC
}

export function isEventRatePin(value: unknown): value is EventRatePin {
  if (!value || typeof value !== 'object') {
    return false
  }
  const row = value as EventRatePin
  return (
    row.source === 'reflector' &&
    row.asset === REFLECTOR_CRC_ASSET &&
    row.oracle === REFLECTOR_ORACLE_ID &&
    typeof row.quotedAt === 'string' &&
    !Number.isNaN(Date.parse(row.quotedAt)) &&
    typeof row.crcPerUsdc === 'number' &&
    row.crcPerUsdc >= MIN_CRC_PER_USDC &&
    row.crcPerUsdc <= MAX_CRC_PER_USDC &&
    typeof row.price === 'string' &&
    /^\d+$/.test(row.price) &&
    Number.isInteger(row.decimals) &&
    row.decimals >= 0 &&
    row.decimals <= 18
  )
}
