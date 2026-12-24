/**
 * Prueba de recarga por correo, sin el Gmail de Ballena.
 * Usa tu cuenta (por defecto camachonavarroi@gmail.com) como el buzón
 * que reenviaría a sinpehalloween@voriixwan.resend.app.
 *
 * Un comprobante con colones y código sc…ts acredita USDC solo.
 * --apply hace ese crédito. Sin --apply solo muestra el código y el monto.
 *
 *   npx tsx scripts/test-sinpe-gmail-deposit.ts
 *   npx tsx scripts/test-sinpe-gmail-deposit.ts --apply
 *   npx tsx scripts/test-sinpe-gmail-deposit.ts --apply --email=otro@gmail.com --crc=500
 */
import { Horizon } from '@stellar/stellar-sdk'
import { loadLocalEnv } from '../server/loadLocalEnv.js'

loadLocalEnv()

const APPLY = process.argv.includes('--apply')
const BUYER_EMAIL = (
  process.argv.find((arg) => arg.startsWith('--email='))?.slice('--email='.length) ||
  'camachonavarroi@gmail.com'
).toLowerCase()
const CRC = Number(
  process.argv.find((arg) => arg.startsWith('--crc='))?.slice('--crc='.length) || '500',
)
const INBOX = 'sinpehalloween@voriixwan.resend.app'

function assetBalance(
  account: Horizon.AccountResponse,
  code: string,
  issuer: string,
): number {
  const line = account.balances.find(
    (balance) =>
      balance.asset_type !== 'native' &&
      balance.asset_type !== 'liquidity_pool_shares' &&
      'asset_code' in balance &&
      balance.asset_code === code &&
      balance.asset_issuer === issuer,
  )
  return line && 'balance' in line ? Number(line.balance) : 0
}

function receipt(input: { code: string; crc: number; reference: string; phone: string }) {
  const amount = input.crc.toFixed(2)
  return `
Estimado cliente, el Banco Popular le informa que ha recibido un Sinpe Móvil
por un monto de ${amount} CRC de CAMACHO NAVARRO ISAAC.
Referencia ${input.reference}.
Transacción SINPE
Referencia SINPE: ${input.reference}
Estado de la Transacción: Aplicado
Canal Origen: SM Entrante
Servicio SINPE: Sinpe Móvil
Teléfono Destino: ${input.phone}
Monto Neto: ${amount}
Monto Comisión: 00.00
Moneda: CRC
Descripción: ${input.code}
Tipo de Movimiento: Crédito
`.trim()
}

async function main() {
  if (!Number.isFinite(CRC) || CRC <= 0) {
    throw new Error('--crc tiene que ser un monto en colones mayor que 0')
  }

  const { findUserByEmail, ensureUserSinpeCode } = await import('../server/auth.js')
  const { processSinpeSmsWebhook } = await import('../server/sinpe/service.js')
  const { sinpeReceivePhone } = await import('../server/sinpe/code.js')
  const { horizonUrl, usdcAssetFromEnv, loyaltyAssetFromEnv } = await import(
    '../server/provisionAccount.js'
  )
  const { usdcEventEnabled } = await import('../src/lib/fx/eventRate.js')

  const user = await findUserByEmail(BUYER_EMAIL)
  if (!user?.publicKey || !user.id) {
    throw new Error(`No existe la cuenta ${BUYER_EMAIL}`)
  }
  const withCode = await ensureUserSinpeCode(user.id)
  const code = withCode?.sinpeCode
  if (!code) {
    throw new Error(`${BUYER_EMAIL} no tiene código sc…ts`)
  }

  const reference = `20261217${String(Date.now()).slice(-14)}`
  const phone = sinpeReceivePhone()
  const message = receipt({ code, crc: CRC, reference, phone })
  const useUsdc = usdcEventEnabled()
  const asset = useUsdc ? usdcAssetFromEnv() : loyaltyAssetFromEnv()
  const server = new Horizon.Server(horizonUrl())
  const beforeAccount = await server.loadAccount(user.publicKey)
  const before = assetBalance(beforeAccount, asset.getCode(), asset.getIssuer())

  console.log('=== Prueba de recarga por correo ===')
  console.log(`buzón de prueba: ${BUYER_EMAIL}`)
  console.log(`reenvío real, cuando lo tengas: ese Gmail → ${INBOX}`)
  console.log(`cliente: ${BUYER_EMAIL}`)
  console.log(`código en la nota: ${code}`)
  console.log(`colones: ${CRC}`)
  console.log(`referencia: ${reference}`)
  console.log(`celular destino: ${phone}`)
  console.log(`saldo antes: ${before} ${asset.getCode()}`)
  console.log('Con monto y código sc…ts el correo acredita USDC solo.')

  if (!APPLY) {
    console.log('\nEsta corrida no movió saldo. Para acreditar este comprobante de prueba:')
    console.log(`  npx tsx scripts/test-sinpe-gmail-deposit.ts --apply --email=${BUYER_EMAIL} --crc=${CRC}`)
    return
  }

  const result = await processSinpeSmsWebhook(
    {
      sender: 'bpnotifica@bpdc.fi.cr',
      message,
      timestamp: Date.now(),
    },
    { trustedSender: true },
  )
  const status = String((result as { status?: string }).status ?? '')
  const hash = (result as { transaction?: { stellarHash?: string } }).transaction?.stellarHash
  await new Promise((resolve) => setTimeout(resolve, 2000))
  const afterAccount = await server.loadAccount(user.publicKey)
  const after = assetBalance(afterAccount, asset.getCode(), asset.getIssuer())
  const delta = after - before

  console.log(`estado: ${status}`)
  console.log(`hash: ${hash ?? '-'}`)
  console.log(`saldo después: ${after} ${asset.getCode()} (subió ${delta.toFixed(7)})`)
  if (delta <= 0) {
    throw new Error(`El correo con código no acreditó. status=${status}`)
  }
  console.log('OK: el comprobante con colones y código recargó USDC solo.')
}

main().catch((error) => {
  console.error('FAIL:', error instanceof Error ? error.message : error)
  process.exit(1)
})
