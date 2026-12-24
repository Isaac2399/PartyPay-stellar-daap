/**
 * Carta inicial de La Confi en modo tienda.
 *
 *   npx tsx scripts/create-laconfi-store.ts --apply
 */
import { loadLocalEnv } from '../server/loadLocalEnv.js'

loadLocalEnv()

const {
  createApprovedMerchant,
  findUserByEmail,
  sealPassword,
} = await import('../server/auth.js')
const {
  createProductForMerchant,
  freezeEventRateForMerchant,
  listMerchantProducts,
  saveEventForMerchant,
} = await import('../server/events/service.js')

const APPLY = process.argv.includes('--apply')
const EMAIL = 'laconfi@test.com'
const PASSWORD = process.env.LACONFI_PASSWORD?.trim() || ''
const TITLE = 'La Confi'
const PICKUP = 'Retiro'

const MENU = [
  { name: 'Envío estándar', price: '11.2814', stock: 50 },
  { name: 'Compra asistida', price: '5.6407', stock: 50 },
  { name: 'Empaque', price: '2.2563', stock: 50 },
]

async function main() {
  const existing = await findUserByEmail(EMAIL)
  if (existing && existing.role !== 'merchant') {
    throw new Error(`${EMAIL} existe y no es empresa`)
  }
  if (!APPLY) {
    console.log(existing ? `Reutilizaría ${EMAIL}` : `Crearía ${EMAIL}`)
    console.log('Carta: modo tienda, 3 productos USDC. Corre con --apply.')
    return
  }
  if (!existing && PASSWORD.length < 8) {
    throw new Error('Para crear La Confi define LACONFI_PASSWORD con al menos 8 caracteres')
  }

  let merchantId = existing?.id
  if (!existing) {
    const sealed = sealPassword(PASSWORD)
    const user = await createApprovedMerchant({
      email: EMAIL,
      salt: sealed.salt,
      passwordHash: sealed.passwordHash,
      business: {
        businessName: 'La Confi',
        contactName: 'La Confi',
        phone: '00000000',
        taxId: 'pending',
        category: 'store',
        address: 'Costa Rica',
        description: 'Tienda de compras y envíos. Carta inicial de staging.',
        acceptsRojos: false,
      },
    })
    merchantId = user.id
    console.log(`Empresa nueva ${EMAIL}`)
  } else {
    console.log(`Reutiliza ${EMAIL}`)
  }
  if (!merchantId) {
    throw new Error('No quedó la empresa')
  }

  const settings = await saveEventForMerchant(merchantId, {
    title: TITLE,
    pickupLabel: PICKUP,
    feeBps: 0,
    feePercent: 0,
    active: true,
    mode: 'store',
  })
  if (!settings.crcPerUsd) {
    const frozen = await freezeEventRateForMerchant(merchantId)
    console.log(`Tasa ${frozen.crcPerUsd} ${frozen.rateSource}`)
  } else {
    console.log(`Tasa ya congelada ${settings.crcPerUsd}`)
  }

  const already = await listMerchantProducts(merchantId)
  const byName = new Map(already.map((product) => [product.name.trim().toLowerCase(), product]))
  for (const item of MENU) {
    if (byName.has(item.name.toLowerCase())) {
      console.log(`  skip ${item.name}`)
      continue
    }
    const product = await createProductForMerchant(merchantId, {
      name: item.name,
      price: item.price,
      stock: item.stock,
      asset: 'USDC',
      active: true,
      pickupLabel: PICKUP,
    })
    console.log(`  OK ${product.name} ${product.price} ${product.asset}`)
  }
  console.log(`merchantId=${merchantId} mode=store active=true`)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
