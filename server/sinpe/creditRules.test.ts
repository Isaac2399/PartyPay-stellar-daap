import assert from 'node:assert/strict'
import { test } from 'node:test'
import { crcToUsdc, usdcEventEnabled } from '../../src/lib/fx/eventRate.js'
import {
  BALLENA_VIBES_SINPE_PHONE,
  sinpeDestinationMatches,
  sinpeReceivePhone,
} from './code.js'
import { amountFromBankText, autoCreditDecision, bankAmountReplaces, claimCreditDecision } from './creditRules.js'
import { parseCrcNumber, parseSinpeSms } from './parseSms.js'

const BANK = 'Ha recibido 5000 colones por SINPE Movil, sc23456789ts referencia 123456789'

test('el monto sale del texto del banco, no de un número inventado', () => {
  const priced = amountFromBankText(BANK)
  assert.equal(priced?.crcAmount, 5000)
  assert.equal(
    priced?.rojos,
    usdcEventEnabled() ? Number(crcToUsdc(5000)) : 5,
  )
  assert.equal(amountFromBankText('sin monto'), undefined)
})

test('el celular que ve el cliente es el de Ballena Vibes, no el número viejo', () => {
  const previous = process.env.SINPE_RECEIVE_PHONE
  process.env.SINPE_RECEIVE_PHONE = '86266696'
  assert.equal(sinpeReceivePhone(), BALLENA_VIBES_SINPE_PHONE)
  process.env.SINPE_RECEIVE_PHONE = '70095505'
  assert.equal(sinpeReceivePhone(), '70095505')
  const sms =
    'Ha recibido 4,500.00 Colones por SINPE Movil, scDR3VF6TDts Referencia 2026111481483001022258905.'
  assert.equal(sinpeDestinationMatches(sms), true)
  assert.equal(
    sinpeDestinationMatches('Teléfono Destino: 70095505\nMonto Neto: 1,500.00'),
    true,
  )
  assert.equal(
    sinpeDestinationMatches('Teléfono Destino: 86266696\nMonto Neto: 1,500.00'),
    false,
  )
  if (previous === undefined) {
    delete process.env.SINPE_RECEIVE_PHONE
  } else {
    process.env.SINPE_RECEIVE_PHONE = previous
  }
})

test('el crédito automático no sale si el reclamo no es del dueño del código', () => {
  assert.equal(autoCreditDecision({ ownerId: 'ana' }), 'credit')
  assert.equal(autoCreditDecision({ ownerId: 'ana', claimedId: 'ana' }), 'credit')
  assert.equal(autoCreditDecision({ ownerId: 'ana', claimedId: 'beto' }), 'hold')
  assert.equal(autoCreditDecision({ claimedId: 'beto' }), 'hold')
})

test('4,500.00 y 4.500 son cuatro mil quinientos colones', () => {
  assert.equal(parseCrcNumber('4,500.00'), 4500)
  assert.equal(parseCrcNumber('4.500'), 4500)
  assert.equal(parseCrcNumber('4.50'), 4.5)
  const parsed = parseSinpeSms(
    'Ha recibido 4,500.00 Colones por SINPE Movil, scDR3VF6TDts Referencia 2026111481483001022258905.',
  )
  assert.equal(parsed?.crcAmount, 4500)
  assert.equal(bankAmountReplaces(4.5, 4500), true)
  assert.equal(bankAmountReplaces(4500, 4500), false)
})

test('el reclamo con sesión acredita solo al dueño y solo con monto del banco', () => {
  assert.equal(claimCreditDecision({ ownerId: 'ana', userId: 'ana', bankRojos: 5 }), 'credit')
  assert.equal(claimCreditDecision({ ownerId: 'ana', userId: 'beto', bankRojos: 5 }), 'mismatch')
  assert.equal(claimCreditDecision({ userId: 'ana', bankRojos: 5 }), 'queue')
  assert.equal(claimCreditDecision({ ownerId: 'ana', userId: 'ana' }), 'queue')
})
