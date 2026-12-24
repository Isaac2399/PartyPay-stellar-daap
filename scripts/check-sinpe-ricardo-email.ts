/**
 * El SINPE entra por el correo reenviado a Resend y acredita USDC.
 * El webhook de SMS del celular está apagado.
 *
 *   npx tsx scripts/check-sinpe-ricardo-email.ts
 *   npx tsx scripts/check-sinpe-ricardo-email.ts --credit-test
 *
 * --credit-test: simula un comprobante con código y verifica USDC.
 */
import { Horizon } from '@stellar/stellar-sdk'
import { loadLocalEnv } from '../server/loadLocalEnv.js'

loadLocalEnv()

const RICARDO = 'rmadrigal.sb@gmail.com'
const RESEND_INBOX = 'sinpehalloween@voriixwan.resend.app'
const CREDIT_TEST = process.argv.includes('--credit-test')
const BUYER_EMAIL = (
  process.argv.find((a) => a.startsWith('--email='))?.slice('--email='.length) ||
  'camachonavarroi@gmail.com'
).toLowerCase()

function loyaltyBalance(account: Horizon.AccountResponse, code: string, issuer: string): number {
  const line = account.balances.find(
    (b) =>
      b.asset_type !== 'native' &&
      b.asset_type !== 'liquidity_pool_shares' &&
      'asset_code' in b &&
      b.asset_code === code &&
      b.asset_issuer === issuer,
  )
  return line && 'balance' in line ? Number(line.balance) : 0
}

async function showPipeline() {
  const forwarders = (process.env.SINPE_EMAIL_FORWARDERS ?? RICARDO).trim().toLowerCase()
  const inbound = (process.env.SINPE_INBOUND_EMAIL ?? RESEND_INBOX).trim().toLowerCase()
  console.log('=== Flujo SINPE por correo ===')
  console.log('1. El cliente envía el SINPE al celular que recibe el comprobante.')
  console.log(`2. Gmail reenvía el correo del banco a ${inbound || RESEND_INBOX}.`)
  console.log('3. Resend avisa a /api/payments/sinpe-email-webhook.')
  console.log('4. Si la nota trae sc…ts, se acredita USDC. Si no, queda en la mesa.')
  console.log('5. El webhook de SMS del celular responde 410 y no abre la base.')
  console.log('')
  console.log(`SINPE_EMAIL_FORWARDERS=${forwarders}`)
  console.log(
    `Ricardo en forwarders: ${forwarders.split(/[,;\s]+/).includes(RICARDO) ? 'OK' : 'FALTA — agrégalo'}`,
  )
  console.log(`RESEND_API_KEY local=${(process.env.RESEND_API_KEY ?? '').trim() ? 'OK' : 'no (vive en Vercel)'}`)
}

async function showRecentDeposits() {
  const { getPool, ensureSchema } = await import('../server/db/client.js')
  await ensureSchema()
  const pool = getPool()
  const dep = await pool.query(
    `SELECT status, crc_amount, calculated_rojos, sender, comment, last_error, created_at,
            left(raw_message, 220) AS preview
     FROM sinpe_deposits
     WHERE created_at >= now() - interval '7 days'
     ORDER BY created_at DESC
     LIMIT 8`,
  )
  console.log('\n=== Depósitos recientes (7 días) ===')
  if (dep.rows.length === 0) {
    console.log('Ninguno. Revisa el filtro de reenvío en el Gmail de Ricardo.')
  }
  let emailish = 0
  let withCode = 0
  for (const row of dep.rows) {
    const preview = String(row.preview ?? '')
    const isEmail = /estimado cliente|comprobante de transacci[oó]n sinpe/i.test(preview)
    const code = /sc[a-z0-9]{6,}ts/i.test(preview) || /sc[a-z0-9]{6,}ts/i.test(String(row.comment ?? ''))
    if (isEmail) emailish += 1
    if (code) withCode += 1
    console.log(
      `${row.created_at} ${row.status} ₡${row.crc_amount} sender=${row.sender} email=${isEmail ? 'sí' : '?'} código=${code ? 'sí' : 'NO'}`,
    )
    console.log(`  err=${row.last_error ?? '-'}`)
  }
  console.log(`\nresumen: ${dep.rows.length} filas · parecen correo=${emailish} · con código=${withCode}`)
  console.log(
    emailish > 0
      ? 'OK: sí estamos recibiendo el correo reenviado desde Ricardo.'
      : 'OJO: no hay comprobantes de correo recientes.',
  )
  // No cerrar el pool: el credit-test (y otros imports) lo reutilizan.
}

async function runCreditTest() {
  const { findUserByEmail, ensureUserSinpeCode } = await import('../server/auth.js')
  const { processSinpeSmsWebhook } = await import('../server/sinpe/service.js')
  const { horizonUrl, usdcAssetFromEnv } = await import('../server/provisionAccount.js')
  const { ensureUsdcTrustline } = await import('../server/provisionAccount.js')
  const { secretKeyForUser } = await import('../server/auth.js')

  const user = await findUserByEmail(BUYER_EMAIL)
  if (!user?.publicKey) throw new Error(`No existe ${BUYER_EMAIL}`)
  const withCode = await ensureUserSinpeCode(user.id)
  const code = withCode?.sinpeCode
  if (!code) throw new Error('El cliente no tiene código sc…ts')

  await ensureUsdcTrustline(await secretKeyForUser(user.id))
  const usdc = usdcAssetFromEnv()
  const server = new Horizon.Server(horizonUrl())
  const beforeAcc = await server.loadAccount(user.publicKey)
  const before = loyaltyBalance(beforeAcc, usdc.getCode(), usdc.getIssuer())

  const ref = `20261216${String(Date.now()).slice(-13)}`
  const amount = '100.00'
  const message = `Ha recibido ${amount} Colones por SINPE Movil, ${code} Referencia ${ref}.`

  console.log('\n=== Prueba de crédito (comprobante simulado, no el celular) ===')
  console.log(`cliente=${BUYER_EMAIL}`)
  console.log(`código=${code}`)
  console.log(`ref=${ref}`)
  console.log(`saldo antes=${before} USDC`)

  const result = await processSinpeSmsWebhook({
    sender: '2272',
    message,
    timestamp: Date.now(),
  })

  console.log('resultado=', JSON.stringify(result, null, 2))

  // wait a beat for horizon
  await new Promise((r) => setTimeout(r, 2000))
  const afterAcc = await server.loadAccount(user.publicKey)
  const after = loyaltyBalance(afterAcc, loyalty.getCode(), loyalty.getIssuer())
  console.log(`saldo después=${after} USDC (Δ=${(after - before).toFixed(7)})`)

  const status = (result as { status?: string }).status
  if (status !== 'COMPLETED' && status !== 'credited' && status !== 'DUPLICATE_IGNORED') {
    // service may return COMPLETED
  }
  if (after <= before && status !== 'DUPLICATE_IGNORED') {
    const st = String(status ?? '')
    if (!/COMPLETED|completed|credited/i.test(st)) {
      throw new Error(`No subió el saldo. status=${status}`)
    }
  }
  if (after > before) {
    console.log('OK: el comprobante con código acredita USDC en la cuenta del cliente.')
  } else {
    console.log('status OK pero saldo igual (posible duplicate o monto 0); revisa el JSON.')
  }
}

async function phoneChecklist() {
  console.log('\n=== Qué revisar en el celular / Gmail de Ricardo ===')
  console.log('En el iPhone NO se configura el reenvío. Tiene que ser mail.google.com escritorio.')
  console.log(`Cuenta: ${RICARDO}`)
  console.log('1. Ajustes → Reenvío y POP/IMAP → dirección verificada:')
  console.log(`   ${RESEND_INBOX}`)
  console.log('2. Filtros: De bpnotifica@bpdc.fi.cr / Popular / BCR → Reenviar a esa dirección.')
  console.log('3. El correo SÍ acredita si trae monto, el celular destino y el código sc…ts.')
  console.log('4. El reenvío SMS del celular ya no se usa. Apaga esa regla en el teléfono.')
}

async function main() {
  await showPipeline()
  await showRecentDeposits()
  await phoneChecklist()
  if (CREDIT_TEST) {
    await runCreditTest()
  } else {
    console.log('\nPara probar crédito real a un cliente:')
    console.log('  npx tsx scripts/check-sinpe-ricardo-email.ts --credit-test')
    console.log('  npx tsx scripts/check-sinpe-ricardo-email.ts --credit-test --email=alguien@gmail.com')
  }
}

main().catch((error) => {
  console.error('FAIL:', error instanceof Error ? error.message : error)
  process.exit(1)
})
