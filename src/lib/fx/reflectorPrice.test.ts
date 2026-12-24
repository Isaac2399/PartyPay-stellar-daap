import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  crcPerUsdcFromReflector,
  reflectorQuoteIsFresh,
} from './reflectorPrice.ts'

test('un precio de 10^14 / 500 dólares por colón son ₡500 por USDC', () => {
  assert.equal(crcPerUsdcFromReflector(200_000_000_000n, 14), 500)
})

test('la lectura CRC del 17 dic 2026 queda en ₡442.09241', () => {
  assert.equal(crcPerUsdcFromReflector(226_197_052_137n, 14), 442.09241)
})

test('un precio invertido o viejo no se usa', () => {
  assert.throws(() => crcPerUsdcFromReflector(226_197_052_137n, 7))
  const quoted = Date.parse('2026-12-18T00:15:00.000Z') / 1000
  assert.equal(reflectorQuoteIsFresh(quoted, quoted + 60), true)
  assert.equal(reflectorQuoteIsFresh(quoted, quoted + 25 * 60 * 60), false)
})
