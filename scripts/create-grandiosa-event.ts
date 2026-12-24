/**
 * Evento Ballena Vibes. No es evidencia del Instaward.
 * Reutiliza ballenavibes@test.com, apaga los otros eventos y deja
 * solo este menú activo. La carta se guarda en colones (1.5 = ₡1.500)
 * y el contrato registra el precio en USDC de testnet.
 *
 *   npx tsx scripts/create-grandiosa-event.ts
 *   npx tsx scripts/create-grandiosa-event.ts --apply
 */
import { loadLocalEnv } from '../server/loadLocalEnv.js'

loadLocalEnv()

const { findUserByEmail } = await import('../server/auth.js')
const {
  createProductForMerchant,
  listMerchantProducts,
  saveEventForMerchant,
  updateProduct,
} = await import('../server/events/service.js')
const { loadEventStore } = await import('../server/events/store.js')
const { loadStore } = await import('../server/userStore.js')
const { catalogCrc, crcToUsdc, eventRateCrcPerUsdc } = await import('../src/lib/fx/eventRate.js')
const { ensureEventRate } = await import('../server/fx/eventRate.js')

const APPLY = process.argv.includes('--apply')
const EMAIL = 'ballenavibes@test.com'
const TITLE = 'Ballena Vibes'
const PICKUP = 'Barra'
const STOCK = 50

const MENU: Array<{ name: string; price: string; asset?: 'USDC'; photoOf?: string[] }> = [
  { name: 'Imperial', price: '1.5' },
  { name: 'Pilsen', price: '1.5' },
  { name: 'Imperial Silver', price: '1.5' },
  { name: 'Heineken', price: '2.5' },
  { name: 'Imperial Light', price: '1.5' },
  { name: 'Adán y Eva Frutos Rojos', price: '2.5', photoOf: ['adan y eva frutos rojos'] },
  { name: 'Smirnoff Manzana Verde', price: '2.5', photoOf: ['smirnoff green apple', 'smirnoff manzana verde'] },
  { name: 'Smirnoff Negra', price: '2.5', photoOf: ['smirnoff black', 'smirnoff negra'] },
  { name: 'Smirnoff Guaraná', price: '2.5', photoOf: ['smirnoff guarana'] },
  { name: 'Tika', price: '3.5' },
  { name: 'Tragos de chiliguaro', price: '1.5', asset: 'USDC' },
]

function storedOffer(item: { price: string; asset?: 'USDC' }): { price: string; asset: string } {
  if (item.asset === 'USDC') {
    return { price: crcToUsdc(catalogCrc(item.price, 'ROJOS')), asset: 'USDC' }
  }
  return { price: item.price, asset: 'ROJOS' }
}

function plainName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLocaleLowerCase('es')
    .replace(/\s+/g, ' ')
    .trim()
}

function photoFor(
  item: { name: string; photoOf?: string[] },
  ownImage: string | undefined,
  catalog: Array<{ name: string; image?: string }>,
): string | undefined {
  if (plainName(item.name) === 'tika') {
    return ownImage
  }
  if (ownImage) {
    return ownImage
  }
  const wanted = new Set((item.photoOf ?? [plainName(item.name)]).map(plainName))
  const matches = catalog.filter(
    (product) => product.image && wanted.has(plainName(product.name)),
  )
  matches.sort((left, right) => (right.image?.length ?? 0) - (left.image?.length ?? 0))
  return matches[0]?.image
}

function keyOf(name: string): string {
  return name.trim().toLocaleLowerCase('es')
}

function log(msg: string) {
  console.log(msg)
}

async function deactivateOtherEvents(keepMerchantId: string) {
  const store = await loadEventStore()
  const users = await loadStore()
  let changed = 0
  for (const [merchantId, settings] of Object.entries(store.settings)) {
    if (merchantId === keepMerchantId) continue
    if (settings.active === false) continue
    const merchant = users.users.find((user) => user.id === merchantId)
    const label = `${merchant?.email ?? merchantId} · ${settings.title}`
    if (!APPLY) {
      log(`  [dry] apagar ${label}`)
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
    log(`  apagado: ${label}`)
  }
  if (APPLY) log(`Eventos apagados: ${changed}`)
}

async function main() {
  await ensureEventRate()
  const rate = eventRateCrcPerUsdc()
  log(APPLY ? 'APPLY (escribe almacén + contrato)' : 'DRY-RUN (no escribe)')
  log(`Evento: ${TITLE} · ${EMAIL}`)
  log(`Comisión 0 % · stock ${STOCK} · pickup ${PICKUP}`)
  log(`Tipo de cambio del contrato: ₡${rate} por USDC`)
  log('Este evento no cuenta como evidencia del Instaward.')
  log('')
  log('Menú:')
  for (const item of MENU) {
    const crc = catalogCrc(item.price, 'ROJOS')
    log(`  - ${item.name} · ₡${crc.toLocaleString('es-CR')} · contrato ${crcToUsdc(crc, rate)} USDC`)
  }
  log('')

  const merchant = await findUserByEmail(EMAIL)
  if (!merchant || merchant.role !== 'merchant' || !merchant.publicKey) {
    throw new Error(`${EMAIL} no está como empresa con cuenta Stellar`)
  }
  log(`Empresa: ${merchant.email} id=${merchant.id}`)
  log(`Public key: ${merchant.publicKey}`)

  const existing = await listMerchantProducts(merchant.id)
  const catalog = (await loadEventStore()).products
  const wanted = new Set(MENU.map((item) => keyOf(item.name)))
  const byName = new Map(existing.map((product) => [keyOf(product.name), product]))
  log('')
  log(`Productos actuales: ${existing.length}`)
  for (const product of existing) {
    const keep = wanted.has(keyOf(product.name))
    log(
      `  ${keep ? 'queda' : 'sale '} ${product.name} · ${product.price} ${product.asset} · activo=${product.active !== false}`,
    )
  }
  log('')

  if (!APPLY) {
    await deactivateOtherEvents(merchant.id)
    log('\nSin --apply no se escribió nada.')
    return
  }

  const settings = await saveEventForMerchant(merchant.id, {
    title: TITLE,
    pickupLabel: PICKUP,
    feeBps: 0,
    feePercent: 0,
    active: true,
  })
  log(`Evento activo. fee chainHash=${settings.chainHash || '(sin cambio)'}`)

  for (const item of MENU) {
    const found = byName.get(keyOf(item.name))
    const image = photoFor(item, found?.image, catalog)
    const offer = storedOffer(item)
    if (found) {
      const product = await updateProduct(merchant.id, {
        id: found.id,
        name: item.name,
        price: offer.price,
        asset: offer.asset,
        stock: STOCK,
        active: true,
        pickupLabel: PICKUP,
        ...(image ? { image } : {}),
      })
      log(
        `  actualizado ${product.name} id=${product.id} foto=${product.image ? 'sí' : 'no'} hash=${product.chainHash ?? ''}`,
      )
      continue
    }
    const product = await createProductForMerchant(merchant.id, {
      name: item.name,
      price: offer.price,
      stock: STOCK,
      asset: offer.asset,
      active: true,
      pickupLabel: PICKUP,
      ...(image ? { image } : {}),
    })
    log(
      `  nuevo ${product.name} id=${product.id} foto=${product.image ? 'sí' : 'no'} hash=${product.chainHash ?? ''}`,
    )
  }

  const fresh = await listMerchantProducts(merchant.id)
  for (const product of fresh) {
    if (wanted.has(keyOf(product.name)) || product.active === false) continue
    const hidden = await updateProduct(merchant.id, {
      id: product.id,
      active: false,
    })
    log(`  oculto ${hidden.name} id=${hidden.id} hash=${hidden.chainHash ?? ''}`)
  }

  await deactivateOtherEvents(merchant.id)

  const finalStore = await loadEventStore()
  const finalSettings = finalStore.settings[merchant.id]
  const activeProducts = finalStore.products.filter(
    (product) => product.merchantId === merchant.id && product.active !== false,
  )
  const otherLive = Object.entries(finalStore.settings).filter(
    ([id, row]) => id !== merchant.id && row.active !== false,
  )
  if (!finalSettings?.active || finalSettings.title !== TITLE) {
    throw new Error('Ballena Vibes no quedó activo')
  }
  if (activeProducts.length !== MENU.length) {
    throw new Error(`Menú activo=${activeProducts.length}, esperados ${MENU.length}`)
  }
  if (otherLive.length > 0) {
    throw new Error(`Siguen activos: ${otherLive.map(([, row]) => row.title).join(', ')}`)
  }

  log('')
  log('=== LISTO ===')
  log(`title=${finalSettings.title} active=${finalSettings.active} feeBps=${finalSettings.feeBps}`)
  log(`productos activos=${activeProducts.length}`)
  for (const product of activeProducts) {
    const crc = catalogCrc(product.price, product.asset)
    log(
      `  ${product.name} · ₡${crc.toLocaleString('es-CR')} · foto=${product.image ? 'sí' : 'no'} · ${product.chainHash ?? '(sin hash)'}`,
    )
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.stack || error.message : error)
  process.exit(1)
})
