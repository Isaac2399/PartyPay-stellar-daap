/**
 * Crea (o reutiliza) una empresa + evento Instaward en ROJOS,
 * clona el catálogo de Halloween como productos NUEVOS y los
 * registra en partypay-escrow. Opcionalmente apaga otros eventos.
 *
 * Uso:
 *   npx tsx scripts/create-instaward-event.ts            # dry-run
 *   npx tsx scripts/create-instaward-event.ts --apply    # escribe KV + contrato
 *
 * Flags opcionales:
 *   --email=rumors5dic2026@eureka.test
 *   --password=RumorsRojo#5Dic26
 *   --business="Eureka Tickets"
 *   --title="Rumors After · Desfile de Luces"
 *   --pickup=Barra
 *   --fee-bps=0
 *   --stock=100
 *   --source=c54cdb4e3bdad758b39e22da   # Halloween merchant id
 *   --keep-others                       # no desactiva Ballena/Halloween/etc.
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
  saveEventForMerchant,
} = await import('../server/events/service.js')
const { loadEventStore, saveEventStore } = await import('../server/events/store.js')
const { loadStore } = await import('../server/userStore.js')
const { catalogProductExists } = await import('../server/escrowContract.js')

const APPLY = process.argv.includes('--apply')
const KEEP_OTHERS = process.argv.includes('--keep-others')

function flag(name: string, fallback: string): string {
  const prefix = `--${name}=`
  const hit = process.argv.find((arg) => arg.startsWith(prefix))
  return hit ? hit.slice(prefix.length).trim() : fallback
}

const EMAIL = flag('email', 'rumors5dic2026@eureka.test').toLowerCase()
const PASSWORD = flag('password', 'RumorsRojo#5Dic26')
const BUSINESS = flag('business', 'Eureka Tickets')
const TITLE = flag('title', 'Rumors After · Desfile de Luces')
const PICKUP = flag('pickup', 'Barra')
const FEE_BPS = Number(flag('fee-bps', '0'))
const STOCK = Number(flag('stock', '100'))
const SOURCE_ID = flag('source', 'c54cdb4e3bdad758b39e22da')

/** Catálogo Halloween (precios ROJOS). Stock se reinicia. */
const FALLBACK_MENU: Array<{
  name: string
  price: string
  stock?: number
}> = [
  { name: 'Adan y Eva Frutos Rojos', price: '2' },
  { name: 'Smirnoff Black', price: '2' },
  { name: 'Smirnoff Original', price: '2' },
  { name: 'Smirnoff Green Apple', price: '2' },
  { name: 'Smirnoff Guarana', price: '2' },
  { name: 'Botella de Jagger', price: '25' },
  { name: 'Botella Cacique', price: '15' },
  { name: 'Shot Jagger', price: '2.5' },
  { name: 'Shot de Cacique', price: '1.5' },
  { name: 'Imperial', price: '1.5' },
  { name: 'Imperial Light', price: '1.5' },
  { name: 'Imperial Silver', price: '1.5' },
  { name: 'Imperial ultra', price: '1.5' },
  { name: 'Pilsen', price: '1.5' },
  { name: 'Pilsen 6.0', price: '1.5' },
  { name: 'Botella  de agua', price: '1.5' },
]

type MenuItem = {
  name: string
  price: string
  stock: number
  image?: string
  promo?: { label: string; discountPct?: number; buyQty?: number; getQty?: number }
  pickupLabel?: string
}

function log(msg: string) {
  console.log(msg)
}

async function sourceMenu(): Promise<MenuItem[]> {
  const products = await listMerchantProducts(SOURCE_ID)
  if (products.length === 0) {
    log(`[warn] source ${SOURCE_ID} sin productos; uso FALLBACK_MENU`)
    return FALLBACK_MENU.map((row) => ({
      name: row.name,
      price: row.price,
      stock: STOCK,
    }))
  }
  return products
    .filter((p) => p.active !== false)
    .map((p) => ({
      name: p.name,
      price: p.price,
      stock: STOCK,
      image: p.image,
      promo: p.promo,
      pickupLabel: p.pickupLabel || PICKUP,
    }))
}

async function ensureMerchant(): Promise<{ id: string; email: string; publicKey: string; created: boolean }> {
  const existing = await findUserByEmail(EMAIL)
  if (existing) {
    if (existing.role !== 'merchant') {
      throw new Error(`${EMAIL} existe pero no es merchant (role=${existing.role})`)
    }
    if (!existing.publicKey) {
      throw new Error(`${EMAIL} no tiene publicKey Stellar`)
    }
    return {
      id: existing.id,
      email: existing.email,
      publicKey: existing.publicKey,
      created: false,
    }
  }
  if (!APPLY) {
    return {
      id: '(dry-run-new)',
      email: EMAIL,
      publicKey: '(dry-run)',
      created: true,
    }
  }
  const sealed = sealPassword(PASSWORD)
  const user = await createApprovedMerchant({
    email: EMAIL,
    salt: sealed.salt,
    passwordHash: sealed.passwordHash,
    business: {
      businessName: BUSINESS,
      contactName: 'Isaac Camacho',
      phone: '00000000',
      taxId: 'pending',
      category: 'bar',
      address: 'Salón de Eventos El Prado',
      description: 'Instaward pre-award · Rumors After 5 dic 2026 · ROJOS',
      acceptsRojos: true,
    },
  })
  return {
    id: user.id,
    email: user.email,
    publicKey: user.publicKey,
    created: true,
  }
}

async function deactivateOtherEvents(keepMerchantId: string) {
  if (KEEP_OTHERS) {
    log('Otros eventos: se dejan como están (--keep-others)')
    return
  }
  const store = await loadEventStore()
  const users = await loadStore()
  let changed = 0
  for (const [merchantId, settings] of Object.entries(store.settings)) {
    if (merchantId === keepMerchantId) continue
    if (settings.active === false) continue
    const merchant = users.users.find((u) => u.id === merchantId)
    if (!APPLY) {
      log(`  [dry] apagar evento de ${merchant?.email ?? merchantId} (${settings.title})`)
      continue
    }
    await saveEventForMerchant(merchantId, {
      title: settings.title,
      pickupLabel: settings.pickupLabel,
      feeBps: settings.feeBps ?? 0,
      feeAccount: settings.feeAccount ?? '',
      active: false,
    })
    changed += 1
    log(`  apagado: ${merchant?.email ?? merchantId} · ${settings.title}`)
  }
  if (APPLY) log(`Eventos apagados: ${changed}`)
}

async function main() {
  log(`Modo: ${APPLY ? 'APPLY (escribe KV + contrato)' : 'DRY-RUN (no escribe)'}`)
  log(`Email empresa: ${EMAIL}`)
  log(`Evento: ${TITLE}`)
  log(`Pickup: ${PICKUP} · feeBps=${FEE_BPS} · stock=${STOCK}`)
  log(`Fuente catálogo: ${SOURCE_ID}`)
  log('')

  const menu = await sourceMenu()
  log(`Productos a crear: ${menu.length}`)
  for (const item of menu) {
    log(`  - ${item.name} · ${item.price} ROJOS · stock ${item.stock}`)
  }
  log('')

  const merchant = await ensureMerchant()
  log(
    merchant.created
      ? `Empresa: NUEVA ${merchant.email} id=${merchant.id}`
      : `Empresa: reutiliza ${merchant.email} id=${merchant.id}`,
  )
  log(`Public key: ${merchant.publicKey}`)
  if (merchant.created && APPLY) {
    log(`Password: ${PASSWORD}`)
  }
  log('')

  if (!APPLY) {
    log('[dry] publicaría evento + fee on-chain, luego register_product por cada ítem')
    await deactivateOtherEvents(merchant.id === '(dry-run-new)' ? '' : merchant.id)
    log('\nSin --apply no se escribió nada. Corre de nuevo con --apply.')
    return
  }

  const settings = await saveEventForMerchant(merchant.id, {
    title: TITLE,
    pickupLabel: PICKUP,
    feeBps: FEE_BPS,
    feePercent: FEE_BPS / 100,
    active: true,
  })
  log(`Evento activo. fee chainHash=${settings.chainHash || '(sin cambio / 0)'}`)

  const already = await listMerchantProducts(merchant.id)
  const byName = new Map(already.map((p) => [p.name.trim().toLowerCase(), p]))

  const created: Array<{ name: string; id: string; price: string; hash?: string; reused: boolean }> =
    []

  for (const item of menu) {
    const key = item.name.trim().toLowerCase()
    const existing = byName.get(key)
    if (existing) {
      const onChain = await catalogProductExists(merchant.publicKey, existing.id)
      log(
        `  skip (ya existe): ${existing.name} id=${existing.id} onChain=${onChain} hash=${existing.chainHash ?? ''}`,
      )
      created.push({
        name: existing.name,
        id: existing.id,
        price: existing.price,
        hash: existing.chainHash,
        reused: true,
      })
      continue
    }

    const product = await createProductForMerchant(merchant.id, {
      name: item.name,
      price: item.price,
      stock: item.stock,
      asset: 'ROJOS',
      active: true,
      pickupLabel: item.pickupLabel || PICKUP,
      image: item.image,
      promo: item.promo,
    })
    log(`  OK ${product.name} id=${product.id} hash=${product.chainHash ?? ''}`)
    created.push({
      name: product.name,
      id: product.id,
      price: product.price,
      hash: product.chainHash,
      reused: false,
    })
  }

  await deactivateOtherEvents(merchant.id)

  // Sanity: evento sigue activo y productos en store
  const finalStore = await loadEventStore()
  const finalSettings = finalStore.settings[merchant.id]
  const finalProducts = finalStore.products.filter(
    (p) => p.merchantId === merchant.id && p.active,
  )
  if (!finalSettings?.active) {
    throw new Error('El evento quedó inactivo; abortando')
  }
  if (finalProducts.length < menu.length) {
    log(
      `[warn] activos=${finalProducts.length} esperados≥${menu.length} (puede haber skips)`,
    )
  }

  // Touch save to ensure KV flush consistency after many writes
  await saveEventStore(finalStore)

  log('')
  log('=== LISTO ===')
  log(`merchantId=${merchant.id}`)
  log(`email=${merchant.email}`)
  if (merchant.created) log(`password=${PASSWORD}`)
  log(`title=${finalSettings.title}`)
  log(`active=${finalSettings.active} feeBps=${finalSettings.feeBps}`)
  log(`productos activos=${finalProducts.length}`)
  log('Catálogo API:')
  log(
    `https://partypay-stellar-daap.vercel.app/api/events/catalog?merchantId=${merchant.id}`,
  )
  log('')
  log('Hashes register_product:')
  for (const row of created) {
    log(
      `  ${row.reused ? 'reuse' : 'new '} ${row.name} · ${row.price} · ${row.hash ?? '(sin hash)'}`,
    )
  }
  log('')
  log(
    'Tip: si la demo de juez sigue en Ballena, pon GUEST_DEMO_MERCHANT_EMAIL=' +
      EMAIL +
      ' en Vercel.',
  )
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
