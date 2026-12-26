/**
 * Publica otra vez la carta y la comisión en el contrato de ESCROW_CONTRACT_ID.
 *
 *   npx tsx scripts/republish-escrow-catalog.ts
 *   npx tsx scripts/republish-escrow-catalog.ts --apply
 *   npx tsx scripts/republish-escrow-catalog.ts --apply --merchant=laconfi@test.com
 */
import { loadLocalEnv } from '../server/loadLocalEnv.ts'

loadLocalEnv()

const { loadEventStore, updateEventStore } = await import('../server/events/store.ts')
const { loadStore } = await import('../server/userStore.ts')
const { ensureCatalogOffer, publishEventFee, escrowContractId } = await import(
  '../server/escrowContract.ts'
)
const { catalogCrc, crcToUsdc, usdcEventEnabled } = await import('../src/lib/fx/eventRate.ts')
const { ensureUsdcEventRate } = await import('../server/fx/eventRate.ts')

const APPLY = process.argv.includes('--apply')
const MERCHANT = process.argv.find((arg) => arg.startsWith('--merchant='))?.slice('--merchant='.length)

function contractOfferPrice(product: { price: string; asset: string }): string {
  if (!usdcEventEnabled()) {
    return product.price
  }
  return crcToUsdc(catalogCrc(product.price, product.asset))
}

async function main() {
  await ensureUsdcEventRate()
  const contractId = escrowContractId()
  const store = await loadEventStore()
  const users = await loadStore()
  const merchants = users.users.filter((user) => {
    if (user.role !== 'merchant' || !user.publicKey) {
      return false
    }
    if (!MERCHANT) {
      return true
    }
    return user.email === MERCHANT || user.id === MERCHANT
  })
  console.log(`contrato ${contractId}`)
  for (const merchant of merchants) {
    const settings = store.settings[merchant.id]
    const products = store.products.filter(
      (product) => product.merchantId === merchant.id && product.active,
    )
    if (products.length === 0) {
      continue
    }
    console.log(`${settings?.title ?? merchant.email}: ${products.length} productos`)
    if (!APPLY) {
      continue
    }
    const feeBps = settings?.feeBps ?? 0
    const treasury = feeBps > 0 && settings?.feeAccount ? settings.feeAccount : merchant.publicKey
    const feeHash = await publishEventFee({
      merchant: merchant.publicKey,
      feeBps,
      treasury,
    })
    if (feeHash) {
      console.log(`  fee ${feeHash}`)
    }
    for (const product of products) {
      const hash = await ensureCatalogOffer({
        merchant: merchant.publicKey,
        productId: product.id,
        price: contractOfferPrice(product),
        stock: product.stock,
        active: true,
        promo: product.promo,
      })
      if (hash) {
        await updateEventStore((current) => {
          const row = current.products.find((item) => item.id === product.id)
          if (row) {
            row.chainHash = hash
          }
        })
        console.log(`  ${product.name} ${hash}`)
      } else {
        console.log(`  ${product.name} ya estaba`)
      }
    }
  }
  if (!APPLY) {
    console.log('Nada publicado. Corre con --apply.')
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
