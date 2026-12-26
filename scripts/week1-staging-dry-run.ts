/**
 * Ensayo de staging de la semana 1: recarga, checkout, cierre y reembolso.
 * Usa La Confi. No cierra Ballena Vibes.
 *
 *   npx tsx scripts/week1-staging-dry-run.ts
 *   npx tsx scripts/week1-staging-dry-run.ts --apply
 */
import { randomBytes } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { loadLocalEnv } from '../server/loadLocalEnv.ts'

loadLocalEnv()
process.env.EVENT_SETTLE_ON_CLOSE = '1'

const { createUser, findUserByEmail, findUserById, ensureUserUsdcTrustline, toPublicUser } =
  await import('../server/auth.ts')
const { loadEventStore } = await import('../server/events/store.ts')
const { closeMerchantEvent, listMerchantProducts, placeOrder } = await import(
  '../server/events/service.ts'
)
const { refundCustomerBalance } = await import('../server/cash/service.ts')
const { creditFromTreasury } = await import('../server/submitPayment.ts')
const { usdcAssetFromEnv } = await import('../server/provisionAccount.ts')
const { escrowContractId } = await import('../server/escrowContract.ts')
const { ensureUsdcEventRate } = await import('../server/fx/eventRate.ts')

const APPLY = process.argv.includes('--apply')
const MERCHANT_EMAIL = 'laconfi@test.com'
const BUYER_EMAIL = 'week1-staging@test.com'
const BUYER_FILE = resolve(process.cwd(), '.week1-staging.local')
const TOPUP = '5'
const REFUND_PHONE = '88880001'
const BLOCKED_MERCHANT = 'ballenavibes@test.com'

function buyerPassword(): string {
  if (existsSync(BUYER_FILE)) {
    const saved = readFileSync(BUYER_FILE, 'utf8').trim()
    if (saved.length >= 8) {
      return saved
    }
  }
  const password = `W1${randomBytes(9).toString('base64url')}!`
  writeFileSync(BUYER_FILE, `${password}\n`, { encoding: 'utf8' })
  return password
}

async function main() {
  await ensureUsdcEventRate()
  const merchantUser = await findUserByEmail(MERCHANT_EMAIL)
  if (!merchantUser || merchantUser.role !== 'merchant') {
    throw new Error('No está la tienda de La Confi')
  }
  if (merchantUser.email === BLOCKED_MERCHANT) {
    throw new Error('Este ensayo no cierra Ballena Vibes')
  }
  const products = (await listMerchantProducts(merchantUser.id)).filter((product) => product.active)
  const product = [...products].sort((a, b) => Number(a.price) - Number(b.price))[0]
  if (!product) {
    throw new Error('La Confi no tiene productos activos')
  }
  const store = await loadEventStore()
  const paidBallena = store.orders.filter(
    (order) =>
      order.merchantId !== merchantUser.id &&
      Boolean(order.stellarHash) &&
      order.status !== 'cancelled',
  )
  console.log(`contrato ${escrowContractId()}`)
  console.log(`tienda ${merchantUser.id} ${product.name} ${product.price} USDC`)
  console.log(`pedidos ajenos con hash, no se cierran: ${paidBallena.length}`)
  if (!APPLY) {
    console.log('Nada corrido. Pasa --apply para recargar, cobrar, cerrar y reembolsar.')
    return
  }

  let buyer = await findUserByEmail(BUYER_EMAIL)
  if (!buyer) {
    const created = await createUser({
      email: BUYER_EMAIL,
      password: buyerPassword(),
      role: 'customer',
    })
    buyer = await findUserById(created.id)
  }
  if (!buyer) {
    throw new Error('No quedó la cuenta de staging')
  }
  await ensureUserUsdcTrustline(buyer.id)
  const topup = await creditFromTreasury({
    destination: buyer.publicKey,
    amount: TOPUP,
    asset: usdcAssetFromEnv(),
    memo: 'SEMANA1',
  })
  console.log(`recarga ${topup.hash}`)

  const customer = toPublicUser(buyer)
  const placed = await placeOrder(customer, {
    merchantId: merchantUser.id,
    items: [{ productId: product.id, qty: 1 }],
  })
  console.log(`checkout ${placed.order.orderNumber} ${placed.hash}`)

  const merchant = await findUserById(merchantUser.id)
  if (!merchant) {
    throw new Error('No quedó el comercio')
  }
  const closeout = await closeMerchantEvent(toPublicUser(merchant))
  console.log(`cierre ${closeout.settleHash ?? 'sin hash'} pedidos ${closeout.orderCount}`)

  const refund = await refundCustomerBalance(customer, REFUND_PHONE)
  console.log(`reembolso ${refund.refund.stellarHash} ${refund.refund.rojos} USDC`)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
