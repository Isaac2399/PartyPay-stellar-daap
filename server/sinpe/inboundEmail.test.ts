import assert from 'node:assert/strict'
import { test } from 'node:test'
import { emailCanAutoCredit, isForwardingConfirmation, looksLikeIncomingCredit } from './inboundEmail.js'

const receipt = `
Estimado cliente, ha recibido un Sinpe Móvil por un monto de 500.00 CRC.
Referencia SINPE: 2026121712345678901234567
Estado de la Transacción: Aplicado
Canal Origen: SM Entrante
Teléfono Destino: 70095505
Monto Neto: 500.00
Descripción: scNB8B8RQZts
Tipo de Movimiento: Crédito
`.trim()

test('un correo con colones y código sc…ts acredita solo', () => {
  assert.equal(emailCanAutoCredit(receipt), true)
})

test('sin el código queda fuera del crédito automático', () => {
  const bare = receipt.replace('scNB8B8RQZts', 'j***********')
  assert.equal(emailCanAutoCredit(bare), false)
  assert.equal(looksLikeIncomingCredit(bare), true)
})

test('la confirmación de reenvío de Gmail no es un SINPE', () => {
  const notice = `
Gmail Confirmación de reenvío - Recibir correos de camachonavarroi@gmail.com
camachonavarroi@gmail.com solicitó reenviar automáticamente el correo.
https://mail-settings.google.com/mail/vf-abc
por qué recibiste este mensaje
`.trim()
  assert.equal(isForwardingConfirmation(notice), true)
  assert.equal(looksLikeIncomingCredit(notice), false)
  assert.equal(emailCanAutoCredit(notice), false)
})

test('un SINPE a otro celular no acredita solo', () => {
  const other = receipt.replace('70095505', '86266696')
  assert.equal(emailCanAutoCredit(other), false)
})
