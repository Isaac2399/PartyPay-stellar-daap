/**
 * Ajusta el catálogo Rumors (noche 5 dic):
 * - Apaga Pilsen 6.0 (Cacique se queda visible)
 * - Añade Sol y Red Bull a ₡2.000 = 2 ROJOS
 * - Añade Michelado a 0.5 ROJOS (₡500)
 * - Confirma cervezas a 1.5 ROJOS (₡1.500)
 * - Apaga Max Energy (no hay; usar Red Bull)
 *
 *   npx tsx scripts/update-rumors-menu.ts
 */
import { loadLocalEnv } from '../server/loadLocalEnv.js'

loadLocalEnv()

const MERCHANT_ID = 'df00e459d95402f6c787bbc8'
const STOCK = 100

/** 1 ROJO = ₡1.000. Precios en ROJOS como string canónico (sin ceros de más). */
const ADD: Array<{ name: string; price: string; crc: number }> = [
  { name: 'Sol', price: '2', crc: 2000 },
  { name: 'Red Bull', price: '2', crc: 2000 },
  { name: 'Michelado', price: '0.5', crc: 500 },
]

const DEACTIVATE_MATCH = [
  /^pilsen\s*6(\.0)?$/i,
  /^max\s*energy$/i,
]

const BEER_NAMES = [
  'Imperial',
  'Imperial Light',
  'Imperial Silver',
  'Imperial ultra',
  'Pilsen',
]

function crcOfRojos(price: string): number {
  return Math.round(Number(price) * 1000)
}

function assertPrice(name: string, price: string, expectedCrc: number) {
  const n = Number(price)
  if (!Number.isFinite(n)) throw new Error(`${name}: precio no numérico ${price}`)
  const crc = crcOfRojos(price)
  if (crc !== expectedCrc) {
    throw new Error(`${name}: ${price} ROJOS = ₡${crc}, esperado ₡${expectedCrc}`)
  }
}

async function main() {
  const {
    createProductForMerchant,
    updateProduct,
    listMerchantProducts,
  } = await import('../server/events/service.js')
  const { findUserById } = await import('../server/auth.js')
  const { catalogProductExists } = await import('../server/escrowContract.js')

  const merchant = await findUserById(MERCHANT_ID)
  if (!merchant?.publicKey) throw new Error('Merchant Rumors no encontrado')

  console.log('=== Catálogo Rumors · ajuste noche ===')
  console.log('Regla: 1 ROJO = ₡1.000')

  for (const item of ADD) {
    assertPrice(item.name, item.price, item.crc)
  }
  assertPrice('cerveza', '1.5', 1500)

  let products = await listMerchantProducts(MERCHANT_ID)
  console.log(`\nAntes: ${products.length} productos`)

  // 1) Deactivate Pilsen 6.0 + Max Energy
  for (const product of products) {
    const hit = DEACTIVATE_MATCH.some((re) => re.test(product.name.trim()))
    if (!hit) continue
    if (!product.active) {
      console.log(`  ya apagado: ${product.name}`)
      continue
    }
    const updated = await updateProduct(MERCHANT_ID, {
      id: product.id,
      active: false,
    })
    console.log(`  APAGADO ${updated.name} hash=${updated.chainHash ?? ''}`)
  }

  products = await listMerchantProducts(MERCHANT_ID)

  // 2) Ensure beers stay 1.5 ROJOS if present
  for (const product of products) {
    if (!BEER_NAMES.some((n) => n.toLowerCase() === product.name.trim().toLowerCase())) {
      continue
    }
    if (!product.active) continue
    if (Number(product.price) === 1.5) {
      console.log(`  OK cerveza ${product.name} = ${product.price} ROJOS (₡${crcOfRojos(product.price)})`)
      continue
    }
    const updated = await updateProduct(MERCHANT_ID, {
      id: product.id,
      price: '1.5',
    })
    console.log(
      `  precio cerveza ${updated.name} → ${updated.price} ROJOS (₡${crcOfRojos(updated.price)}) hash=${updated.chainHash ?? ''}`,
    )
  }

  products = await listMerchantProducts(MERCHANT_ID)

  // 3) Add Sol / Max Energy / Michelado (new IDs, on-chain)
  for (const item of ADD) {
    const existing = products.find(
      (p) => p.name.trim().toLowerCase() === item.name.toLowerCase() && p.active,
    )
    if (existing) {
      if (Number(existing.price) !== Number(item.price)) {
        const updated = await updateProduct(MERCHANT_ID, {
          id: existing.id,
          price: item.price,
          stock: STOCK,
          active: true,
        })
        console.log(
          `  actualizado ${updated.name} → ${updated.price} ROJOS (₡${item.crc}) hash=${updated.chainHash ?? ''}`,
        )
      } else {
        console.log(`  ya existe ${existing.name} @ ${existing.price} ROJOS (₡${item.crc})`)
      }
      continue
    }
    const created = await createProductForMerchant(MERCHANT_ID, {
      name: item.name,
      price: item.price,
      stock: STOCK,
      asset: 'ROJOS',
      active: true,
      pickupLabel: 'Barra',
    })
    console.log(
      `  NUEVO ${created.name} ${created.price} ROJOS (₡${item.crc}) id=${created.id} hash=${created.chainHash ?? ''}`,
    )
  }

  // 4) Verify on-chain + CRC mapping for every active product
  products = await listMerchantProducts(MERCHANT_ID)
  const active = products.filter((p) => p.active)
  console.log(`\n=== Activos (${active.length}) ===`)
  let bad = 0
  for (const p of active.sort((a, b) => a.name.localeCompare(b.name))) {
    const onChain = await catalogProductExists(merchant.publicKey, p.id)
    const crc = crcOfRojos(p.price)
    const line = `${p.name} · ${p.price} ROJOS = ₡${crc} · onChain=${onChain ? 'sí' : 'NO'}`
    console.log(`  ${line}`)
    if (!onChain) bad += 1
    if (DEACTIVATE_MATCH.some((re) => re.test(p.name))) bad += 1
  }

  const must = ['Sol', 'Red Bull', 'Michelado']
  for (const name of must) {
    const row = active.find((p) => p.name.toLowerCase() === name.toLowerCase())
    if (!row) {
      console.error(`FALTA ${name}`)
      bad += 1
      continue
    }
    const expect = ADD.find((a) => a.name === name)!
    if (Number(row.price) !== Number(expect.price)) {
      console.error(`PRECIO MAL ${name}: ${row.price} vs ${expect.price}`)
      bad += 1
    }
  }

  const forbidden = active.filter((p) => DEACTIVATE_MATCH.some((re) => re.test(p.name)))
  if (forbidden.length) {
    console.error('Siguen activos (no deberían):', forbidden.map((p) => p.name).join(', '))
    bad += 1
  }

  if (bad > 0) throw new Error(`Falló verificación (${bad})`)
  console.log('\nOK: catálogo listo. 1 ROJO = ₡1.000; Sol/Red Bull=₡2000; Michelado=₡500; sin Pilsen 6.0 ni Max Energy.')
}

main().catch((error) => {
  console.error('FAIL:', error instanceof Error ? error.message : error)
  process.exit(1)
})
