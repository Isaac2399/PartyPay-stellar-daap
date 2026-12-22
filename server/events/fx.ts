/** Diferencia entre los colones pagados y los colones de la tasa congelada. */
export function fxVarianceCrc(crcAtFrozenRate: number, crcPaid: number): number {
  return Math.round(crcPaid) - Math.round(crcAtFrozenRate)
}

/** El comercio no absorbe una pérdida de cambio: si recibió menos, PartyPay cubre la diferencia. */
export function merchantCrcDue(crcAtFrozenRate: number, crcPaid: number): number {
  return Math.max(Math.round(crcAtFrozenRate), Math.round(crcPaid))
}
