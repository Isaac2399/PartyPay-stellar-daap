import assert from 'node:assert/strict'
import { test } from 'node:test'
import { refundSentEmail, waitingRefundMessage } from './refundCopy.js'

test('el cliente queda en espera del monto hasta que el evento confirme', () => {
  const message = waitingRefundMessage(3500)
  assert.match(message, /En espera del reembolso de ₡/)
  assert.match(message, /3[\s.]?500/)
  assert.match(message, /correo electrónico/)
  assert.match(message, /evento confirme/)
})

test('el correo solo dice que el dinero ya salió', () => {
  const mail = refundSentEmail({ crcAmount: 3500, phoneDisplay: '8585-0071' })
  assert.match(mail.subject, /ya salió/)
  assert.match(mail.text, /El evento confirmó/)
  assert.match(mail.text, /8585-0071/)
  assert.equal(mail.text.includes('En espera'), false)
})
