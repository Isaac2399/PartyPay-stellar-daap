import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  crcFromUsdc,
  crcPerUsdFromReflector,
  rateAlreadyFrozen,
  requireFrozenUsdcRate,
  roundRate,
} from './rate.js'

test('el precio Reflector de CRC se convierte a colones por dólar', () => {
  const crcPerUsd = crcPerUsdFromReflector(226161242426n, 14)
  assert.equal(crcPerUsd, 442.1624)
})

test('un precio USDC se muestra en colones con la tasa congelada', () => {
  assert.equal(crcFromUsdc('3.3929559', 442.1), 1500)
  assert.equal(roundRate(442.16241000143964), 442.1624)
})

test('la tasa queda fija una vez por evento y el cobro en USDC la exige', () => {
  assert.equal(rateAlreadyFrozen({ crcPerUsd: 442.1624 }), true)
  assert.equal(rateAlreadyFrozen({}), false)
  assert.throws(() => requireFrozenUsdcRate('USDC', {}), /Congela la tasa/)
  requireFrozenUsdcRate('USDC', { crcPerUsd: 442.1624 })
  requireFrozenUsdcRate('ROJOS', {})
})
