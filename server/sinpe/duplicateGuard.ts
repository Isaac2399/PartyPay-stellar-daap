/** Una referencia ya acreditada no se vuelve a pagar, venga por el camino que venga. */
export function duplicateCreditBlocked(input: {
  transactionCompleted?: boolean
  depositResolved?: boolean
}): boolean {
  return Boolean(input.transactionCompleted || input.depositResolved)
}

export const SINPE_CREDIT_PATHS = ['automatic', 'manual', 'claim', 'retry'] as const

export type SinpeCreditPath = (typeof SINPE_CREDIT_PATHS)[number]
