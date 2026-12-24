import { AuthError } from '../errors.js'

const MAX_CHARS = 350_000
const JPEG_DATA_URL = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/

/** Acepta la foto comprimida del comprobante, o nada si el reclamo no trae imagen. */
export function acceptedClaimReceipt(value: unknown): string | undefined {
  if (value == null || value === '') {
    return undefined
  }
  if (typeof value !== 'string' || value.length > MAX_CHARS || !JPEG_DATA_URL.test(value)) {
    throw new AuthError(
      'La foto del comprobante no es válida. Subila de nuevo.',
      400,
      'invalid_receipt',
    )
  }
  return value
}
