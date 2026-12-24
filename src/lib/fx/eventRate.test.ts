import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  BCCR_VENTA_CRC_PER_USDC,
  catalogCrc,
  chargeForProduct,
  crcToUsdc,
  formatUsdc,
  usdcToCrc,
} from './eventRate.ts'

const MENU = [500, 1500, 2000, 3000, 4500, 8500, 10000]

test('la venta BCCR del 12 dic 2026 es 445.67', () => {
  assert.equal(BCCR_VENTA_CRC_PER_USDC, 445.67)
})

test('recarga y devolución cierran al mismo colón', () => {
  for (const crc of MENU) {
    const usdc = crcToUsdc(crc)
    assert.equal(usdcToCrc(usdc), crc, `${crc} → ${usdc}`)
  }
})

test('la cerveza de ₡1,500 se cobra en USDC y vuelve a ₡1,500', () => {
  const charge = chargeForProduct({ price: '1.5', asset: 'ROJOS', qty: 1 })
  assert.equal(charge.unitCrc, 1500)
  assert.equal(charge.lineCrc, 1500)
  assert.equal(usdcToCrc(charge.lineUsdc), 1500)
  assert.equal(catalogCrc('1.5', 'ROJOS'), 1500)
})

test('dos cervezas cierran en ₡3,000', () => {
  const charge = chargeForProduct({ price: '1.5', asset: 'ROJOS', qty: 2 })
  assert.equal(charge.lineCrc, 3000)
})

test('el dólar en pantalla usa dos decimales', () => {
  assert.equal(formatUsdc('22.4492731'), '22,45')
  assert.equal(formatUsdc('3.3679806'), '3,37')
  assert.equal(formatUsdc(0), '0,00')
})

test('₡10,000 menos una cerveza devuelve ₡8,500', () => {
  const loaded = amount(crcToUsdc(10000))
  const beer = amount(chargeForProduct({ price: '1.5', asset: 'ROJOS', qty: 1 }).lineUsdc)
  const left = loaded - beer
  assert.equal(usdcToCrc(stroops(left)), 8500)
})

function amount(value: string): bigint {
  const [whole, frac = ''] = value.split('.')
  return BigInt(whole) * 10_000_000n + BigInt(`${frac}0000000`.slice(0, 7))
}

function stroops(value: bigint): string {
  const whole = value / 10_000_000n
  const frac = (value % 10_000_000n).toString().padStart(7, '0').replace(/0+$/, '')
  return frac ? `${whole}.${frac}` : whole.toString()
}
