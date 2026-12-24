import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pickTreasuryCandidate } from './treasuryPick.js'

test('el USDC sale de la cuenta que cubre el monto, no de la que está en cero', () => {
  const picked = pickTreasuryCandidate(
    [
      { name: 'rojos', available: 0 },
      { name: 'dolares', available: 988.78 },
    ],
    1.1219063,
  )
  assert.equal(picked?.name, 'dolares')
})

test('si ninguna cuenta cubre el monto, no elige una en cero', () => {
  assert.equal(
    pickTreasuryCandidate([{ name: 'rojos', available: 0 }], 1.12),
    undefined,
  )
})
