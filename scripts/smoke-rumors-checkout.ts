/**
 * Verifica que el evento Rumors (Instaward) es NUEVO (sin IDs de Halloween)
 * y que una compra real pasa por partypay-escrow.
 *
 *   npx tsx scripts/smoke-rumors-checkout.ts
 */
import { Horizon } from '@stellar/stellar-sdk'
import { loadLocalEnv } from '../server/loadLocalEnv.js'

loadLocalEnv()

const { findUserByEmail, findUserById, secretKeyForUser } = await import('../server/auth.js')
const { placeOrder, listMerchantProducts } = await import('../server/events/service.js')
const { loadEventStore } = await import('../server/events/store.js')
const { catalogProductExists } = await import('../server/escrowContract.js')
const { creditLoyaltyFromTreasury } = await import('../server/submitPayment.js')
const { horizonUrl, loyaltyAssetFromEnv, ensureLoyaltyTrustline } =
  await import('../server/provisionAccount.js')

const RUMORS_ID = 'df00e459d95402f6c787bbc8'
const HALLOWEEN_ID = 'c54cdb4e3bdad758b39e22da'
const BUYER_CANDIDATES = [
  'jclabs@test.com',
  'camachonavarroi@gmail.com',
  'halloween2026@secrets.com',
]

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

async function main() {
  const store = await loadEventStore()
  const halloweenIds = new Set(
    store.products.filter((p) => p.merchantId === HALLOWEEN_ID).map((p) => p.id),
  )
  const rumorsProducts = store.products.filter((p) => p.merchantId === RUMORS_ID)
  const settings = store.settings[RUMORS_ID]
  const overlap = rumorsProducts.filter((p) => halloweenIds.has(p.id))

  console.log('=== 1. ¿Es nuevo? ===')
  console.log(`evento: ${settings?.title} active=${settings?.active} feeBps=${settings?.feeBps}`)
  console.log(`productos Rumors: ${rumorsProducts.length}`)
  console.log(`IDs que también están en Halloween: ${overlap.length}`)
  if (overlap.length > 0) {
    throw new Error(`DUPLICADOS: ${overlap.map((p) => p.name).join(', ')}`)
  }
  console.log('OK: ningún productId de Halloween se reutilizó')

  console.log('\n=== 2. ¿Están en el contrato? ===')
  const merchant = await findUserById(RUMORS_ID)
  if (!merchant?.publicKey) throw new Error('Merchant Rumors sin publicKey')
  let onChain = 0
  for (const p of rumorsProducts.filter((row) => row.active)) {
    const ok = await catalogProductExists(merchant.publicKey, p.id)
    if (!ok) throw new Error(`NO está on-chain: ${p.name} ${p.id}`)
    onChain += 1
  }
  console.log(`OK: ${onChain} productos activos leídos en partypay-escrow`)

  console.log('\n=== 3. Compra de prueba ===')
  const loyalty = loyaltyAssetFromEnv()
  const server = new Horizon.Server(horizonUrl())
  let buyer =
    (await findUserByEmail(BUYER_CANDIDATES[0])) ||
    (await findUserByEmail(BUYER_CANDIDATES[1])) ||
    (await findUserByEmail(BUYER_CANDIDATES[2]))

  // Prefer any customer with custodial key + some ROJOS
  if (!buyer || buyer.role === 'merchant') {
    const { loadStore } = await import('../server/userStore.js')
    const users = await loadStore()
    buyer = undefined
    for (const u of users.users) {
      if (u.role !== 'customer' || !u.secretKeyEnc || !u.publicKey) continue
      const acc = await server.loadAccount(u.publicKey).catch(() => null)
      if (!acc) continue
      if (loyaltyBalance(acc, loyalty.getCode(), loyalty.getIssuer()) >= 1.5) {
        buyer = u
        break
      }
    }
  }
  if (!buyer?.publicKey) {
    throw new Error('No hay cliente custodial con saldo para probar')
  }

  let account = await server.loadAccount(buyer.publicKey)
  let bal = loyaltyBalance(account, loyalty.getCode(), loyalty.getIssuer())
  console.log(`buyer: ${buyer.email} role=${buyer.role} balance=${bal} ROJOS`)
  const buyerSecret = await secretKeyForUser(buyer.id)
  await ensureLoyaltyTrustline(buyerSecret)

  if (bal < 1.5) {
    console.log('acreditando 5 ROJOS de tesorería para la prueba…')
    const top = await creditLoyaltyFromTreasury({
      destination: buyer.publicKey,
      amount: '5',
      memo: 'smoke',
    })
    console.log(`top-up hash=${top.hash ?? top}`)
    account = await server.loadAccount(buyer.publicKey)
    bal = loyaltyBalance(account, loyalty.getCode(), loyalty.getIssuer())
    console.log(`balance tras top-up: ${bal}`)
  }

  const menu = await listMerchantProducts(RUMORS_ID)
  const imperial = menu.find((p) => p.active && p.name === 'Imperial' && Number(p.price) > 0)
  if (!imperial) throw new Error('No hay Imperial activo en Rumors')

  const beforeStock = imperial.stock
  const result = await placeOrder(
    {
      id: buyer.id,
      email: buyer.email,
      role: 'customer',
      publicKey: buyer.publicKey,
    },
    {
      merchantId: RUMORS_ID,
      items: [{ productId: imperial.id, qty: 1 }],
    },
  )

  const order = result.order
  console.log('OK compra')
  console.log(`  orderNumber=${order.orderNumber}`)
  console.log(`  total=${order.total} ${order.asset}`)
  console.log(`  hash=${result.hash}`)
  console.log(`  stellar.expert=https://stellar.expert/explorer/testnet/tx/${result.hash}`)

  const after = (await listMerchantProducts(RUMORS_ID)).find((p) => p.id === imperial.id)
  console.log(`  stock ${beforeStock} → ${after?.stock}`)
  if (after && after.stock !== beforeStock - 1) {
    throw new Error(`Stock no bajó como se esperaba (${beforeStock} → ${after.stock})`)
  }

  console.log('\n=== TODO OK: nuevo + on-chain + compra ===')
}

main().catch((error) => {
  console.error('FAIL:', error instanceof Error ? error.message : error)
  process.exit(1)
})
