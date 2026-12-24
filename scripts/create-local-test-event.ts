/**
 * Evento de prueba para local. Queda apagado en el almacén compartido
 * para que no salga en el evento real. En local se ve; en Vercel no.
 *
 *   npx tsx scripts/create-local-test-event.ts --apply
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
  listMerchantProducts,
  listVenues,
  saveEventForMerchant,
} = await import('../server/events/service.js')

const APPLY = process.argv.includes('--apply')
const EMAIL = 'prueba.local@stellarpay.local'
const PASSWORD = 'LocalUSDC#12Dic'
const TITLE = 'Prueba local · USDC'
const PICKUP = 'Barra'

const MENU = [
  { name: 'Imperial', price: '1.5', stock: 40 },
  { name: 'Agua', price: '1', stock: 40 },
  { name: 'Cuba Libre', price: '2.5', stock: 40 },
]

async function main() {
  console.log(APPLY ? 'APPLY' : 'DRY-RUN')
  const existing = await findUserByEmail(EMAIL)
  if (existing && existing.role !== 'merchant') {
    throw new Error(`${EMAIL} existe y no es empresa`)
  }

  let merchantId = existing?.id ?? '(nuevo)'
  if (!existing && APPLY) {
    const sealed = sealPassword(PASSWORD)
    const user = await createApprovedMerchant({
      email: EMAIL,
      salt: sealed.salt,
      passwordHash: sealed.passwordHash,
      business: {
        businessName: 'Prueba local',
        contactName: 'Prueba local',
        phone: '00000000',
        taxId: 'pending',
        category: 'bar',
        address: 'Local',
        description: 'Evento de prueba USDC. No publicar.',
        acceptsRojos: true,
      },
    })
    merchantId = user.id
    console.log(`Empresa nueva ${EMAIL}`)
    console.log(`Password ${PASSWORD}`)
  } else if (existing) {
    console.log(`Reutiliza ${EMAIL} id=${existing.id}`)
  } else {
    console.log(`[dry] crearía ${EMAIL}`)
  }

  if (!APPLY) {
    console.log('[dry] evento apagado + 3 productos. Corre con --apply.')
    return
  }

  const settings = await saveEventForMerchant(merchantId, {
    title: TITLE,
    pickupLabel: PICKUP,
    feeBps: 0,
    feePercent: 0,
    active: false,
  })
  console.log(`Evento guardado active=${settings.active} title=${settings.title}`)

  const already = await listMerchantProducts(merchantId)
  const byName = new Map(already.map((product) => [product.name.trim().toLowerCase(), product]))
  for (const item of MENU) {
    const found = byName.get(item.name.toLowerCase())
    if (found) {
      console.log(`  skip ${found.name} ${found.price} ${found.asset} id=${found.id}`)
      continue
    }
    const product = await createProductForMerchant(merchantId, {
      name: item.name,
      price: item.price,
      stock: item.stock,
      asset: 'ROJOS',
      active: true,
      pickupLabel: PICKUP,
    })
    console.log(`  OK ${product.name} ${product.price} ROJOS id=${product.id}`)
  }

  process.env.LOCAL_TEST_EVENTS = '1'
  const open = await listVenues()
  const mine = open.find((venue) => venue.merchantId === merchantId)
  process.env.LOCAL_TEST_EVENTS = '0'
  const hidden = await listVenues()
  const leaked = hidden.find((venue) => venue.merchantId === merchantId)
  delete process.env.LOCAL_TEST_EVENTS
  if (!mine) {
    throw new Error('Con LOCAL_TEST_EVENTS=1 el evento no aparece')
  }
  if (leaked) {
    throw new Error('Sin LOCAL_TEST_EVENTS el evento de prueba quedó visible')
  }
  console.log('')
  console.log('=== LISTO ===')
  console.log(`email=${EMAIL}`)
  console.log(`password=${PASSWORD}`)
  console.log(`merchantId=${merchantId}`)
  console.log(`title=${TITLE} active=false (solo local)`)
  console.log(`local lo muestra: ${mine.title} · ${mine.productCount} productos`)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
