import assert from 'node:assert/strict'
import { test } from 'node:test'
import { leftoverSpendAtStore, venueMode } from './leftover.js'

test('el modo tienda queda marcado y el resto sigue como evento', () => {
  assert.equal(venueMode({ mode: 'store' }), 'store')
  assert.equal(venueMode({ mode: 'event' }), 'event')
  assert.equal(venueMode(undefined), 'event')
})

test('el saldo de un evento se puede gastar después en una tienda', () => {
  const orders = [
    {
      customerId: 'ana',
      merchantId: 'barra',
      stellarHash: 'abc',
      status: 'completed' as const,
      channel: 'event' as const,
    },
  ]
  assert.equal(
    leftoverSpendAtStore({
      customerId: 'ana',
      merchantId: 'tienda',
      mode: 'store',
      orders,
    }),
    true,
  )
  assert.equal(
    leftoverSpendAtStore({
      customerId: 'ana',
      merchantId: 'barra',
      mode: 'event',
      orders,
    }),
    false,
  )
  assert.equal(
    leftoverSpendAtStore({
      customerId: 'luis',
      merchantId: 'tienda',
      mode: 'store',
      orders,
    }),
    false,
  )
})
