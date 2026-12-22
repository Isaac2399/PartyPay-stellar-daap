import assert from 'node:assert/strict'
import { test } from 'node:test'
import { crcFromUsdc, crcPerUsdFromReflector, roundRate } from './rate.js'

test('el precio Reflector de CRC se convierte a colones por dólar', () => {
  const crcPerUsd = crcPerUsdFromReflector(226161242426n, 14)
  assert.equal(crcPerUsd, 442.1624)
})

test('un precio USDC se muestra en colones con la tasa congelada', () => {
  assert.equal(crcFromUsdc('3.3929559', 442.1), 1500)
  assert.equal(roundRate(442.16241000143964), 442.1624)
})
