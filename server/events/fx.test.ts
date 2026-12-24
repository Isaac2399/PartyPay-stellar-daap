import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fxVarianceCrc, merchantCrcDue } from './fx.js'

test('si el pago en colones queda corto, el comercio igual recibe la tasa congelada', () => {
  assert.equal(fxVarianceCrc(18000, 17840), -160)
  assert.equal(merchantCrcDue(18000, 17840), 18000)
})

test('si el pago en colones alcanza, la diferencia queda registrada', () => {
  assert.equal(fxVarianceCrc(18000, 18000), 0)
  assert.equal(merchantCrcDue(18000, 18120), 18120)
})
