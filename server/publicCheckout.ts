/** Circle USDC on the Stellar public network. */
export const CIRCLE_USDC_ISSUER =
  'GA5ZSEJYB37JRC5RCJAELWUHTMYHMEKPVGFBMDLM5AH4VEKBE4SKZU7Z'

/** Same platform fee the event contract already uses when the venue turns it on. */
export const PLATFORM_FEE_BPS = 250

const TX_HASH = /^[0-9a-f]{64}$/i

export type PublicCheckoutTarget = {
  network: 'public'
  assetCode: 'USDC'
  issuer: string
  feeBps: number
  contractId: string | null
  hash: string | null
  status: 'pendiente' | 'contrato' | 'cobrado'
  note: string
}

/**
 * First Instaward cut: one SKU settled in Circle USDC on the public network.
 * A contract id in ESCROW_PUBLIC_CONTRACT_ID means the contract exists.
 * It does not mean a payment happened. That still needs a transaction hash.
 */
export function publicCheckoutTarget(): PublicCheckoutTarget {
  const contractId = (process.env.ESCROW_PUBLIC_CONTRACT_ID ?? '').trim()
  const hash = publicCutHash()
  const status = hash ? 'cobrado' : contractId ? 'contrato' : 'pendiente'
  return {
    network: 'public',
    assetCode: 'USDC',
    issuer: CIRCLE_USDC_ISSUER,
    feeBps: PLATFORM_FEE_BPS,
    contractId: contractId || null,
    hash,
    status,
    note: hash
      ? 'Un producto cobrado en USDC de Circle en la red pública.'
      : 'Un producto en USDC de Circle. La comisión de red la paga la cuenta del contrato. Sin hash de esa red, el corte no está hecho.',
  }
}

export function publicCutHash(): string | null {
  const hash = (process.env.TRACTION_PUBLIC_HASH ?? '').trim().toLowerCase()
  return TX_HASH.test(hash) ? hash : null
}
