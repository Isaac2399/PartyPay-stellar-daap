/** El número de pedido avanza solo cuando el checkout ya quedó en Stellar. */
export function nextTicketNumber(current: number | undefined): {
  next: number
  label: string
} {
  const next = (current ?? 0) + 1
  return { next, label: String(next).padStart(3, '0') }
}
