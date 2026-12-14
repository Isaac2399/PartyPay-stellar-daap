export function formatColones(amount: number): string {
  return `₡${Math.round(amount).toLocaleString('es-CR')}`
}

/** Lo que ve el cliente mientras el evento no ha confirmado el SINPE. */
export function waitingRefundMessage(crcAmount: number): string {
  return `En espera del reembolso de ${formatColones(crcAmount)}. Te avisaremos por correo electrónico cuando el evento confirme el envío.`
}

export function refundSentEmail(input: {
  crcAmount: number
  phoneDisplay?: string
}): { subject: string; text: string } {
  const amount = formatColones(input.crcAmount)
  const phone = input.phoneDisplay?.trim()
  const destination = phone
    ? `El SINPE Móvil salió al ${phone}.`
    : 'El SINPE Móvil salió al teléfono que dejaste en la app.'
  return {
    subject: `Tu reembolso de ${amount} ya salió`,
    text: [
      'El evento confirmó tu reembolso de Party Pay.',
      '',
      `Monto: ${amount}`,
      destination,
      '',
      'Revisa SINPE Móvil. Si no aparece, el número es el que escribiste al pedir el reembolso.',
    ].join('\n'),
  }
}
