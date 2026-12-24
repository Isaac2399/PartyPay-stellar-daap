export type TreasuryCandidate = {
  available: number
}

/**
 * La recarga en dólares sale de la cuenta que sí tiene USDC.
 * La cuenta de ROJOS puede estar en cero dólares y no sirve para este pago.
 */
export function pickTreasuryCandidate<T extends TreasuryCandidate>(
  candidates: T[],
  amount: number,
): T | undefined {
  if (!(amount > 0)) {
    return undefined
  }
  return candidates.find((row) => row.available + 1e-7 >= amount)
}
