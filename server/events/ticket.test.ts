import assert from 'node:assert/strict'
import { test } from 'node:test'
import { nextTicketNumber } from './ticket.js'

test('el primer pedido confirmado es el 001', () => {
  assert.deepEqual(nextTicketNumber(undefined), { next: 1, label: '001' })
})

test('un cobro fallido no consume el número', () => {
  const reserved = 4
  const afterFailure = nextTicketNumber(reserved)
  assert.equal(afterFailure.label, '005')
  assert.equal(nextTicketNumber(reserved).label, '005')
})
