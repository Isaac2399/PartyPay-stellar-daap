import type { CashRefund } from './types.js'
import { refundSentEmail } from './refundCopy.js'

export async function notifyRefundConfirmed(
  refund: CashRefund,
): Promise<{ sent: boolean; notice?: string }> {
  const apiKey = (process.env.RESEND_API_KEY ?? '').trim()
  const from = (process.env.EMAIL_FROM ?? '').trim()
  if (!apiKey || !from) {
    return {
      sent: false,
      notice: 'El reembolso quedó confirmado. El correo no está configurado, así que no se avisó al cliente.',
    }
  }
  const mail = refundSentEmail({
    crcAmount: refund.crcAmount,
    phoneDisplay: refund.phoneDisplay ?? refund.phone,
  })
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [refund.email],
        subject: mail.subject,
        text: mail.text,
      }),
    })
    if (!response.ok) {
      console.error('[refund-mail] resend', response.status)
      return {
        sent: false,
        notice: 'El reembolso quedó confirmado. No se pudo enviar el correo al cliente.',
      }
    }
    return { sent: true }
  } catch (error) {
    console.error('[refund-mail]', error instanceof Error ? error.message : 'fetch')
    return {
      sent: false,
      notice: 'El reembolso quedó confirmado. No se pudo enviar el correo al cliente.',
    }
  }
}
