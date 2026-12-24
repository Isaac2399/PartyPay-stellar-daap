/**
 * Prueba de producción end-to-end (noche Instaward / Rumors):
 * 1) Código sc…ts real del cliente
 * 2) Crédito SINPE (mismo path que correo de Ricardo)
 * 3) Compra 1 producto en Rumors por contrato
 * 4) Devuelve a tesorería el saldo de prueba que quedó
 *
 *   npx tsx scripts/prod-readiness-test.ts
 *   npx tsx scripts/prod-readiness-test.ts --email=camachonavarroi@gmail.com
 *   npx tsx scripts/prod-readiness-test.ts --keep   # no devolváis el saldo
 */
import { writeFileSync } from 'node:fs'
import { Horizon, Keypair, StrKey } from '@stellar/stellar-sdk'
import { loadLocalEnv } from '../server/loadLocalEnv.js'

loadLocalEnv()

const RUMORS_ID = 'df00e459d95402f6c787bbc8'
const KEEP = process.argv.includes('--keep')
const BUYER_EMAIL = (
  process.argv.find((a) => a.startsWith('--email='))?.slice('--email='.length) ||
  'camachonavarroi@gmail.com'
).toLowerCase()

type Step = {
  name: string
  ok: boolean
  detail: Record<string, unknown>
}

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

function treasuryCandidates(): string[] {
  const keys: string[] = []
  for (const name of [
    'SINPE_TREASURY_SECRET_KEY',
    'ROJOS_DISTRIBUTOR_SECRET_KEY',
    'SUPER_ADMIN_SECRET_KEY',
  ]) {
    const secret = (process.env[name] ?? '').trim().replace(/^['"]+|['"]+$/g, '')
    if (secret && StrKey.isValidEd25519SecretSeed(secret)) {
      keys.push(Keypair.fromSecret(secret).publicKey())
    }
  }
  const issuer = (process.env.LOYALTY_ISSUER ?? process.env.VITE_LOYALTY_ISSUER ?? '')
    .trim()
    .replace(/^['"]+|['"]+$/g, '')
  if (issuer && StrKey.isValidEd25519PublicKey(issuer)) {
    keys.push(issuer)
  }
  return [...new Set(keys)]
}

async function pickReturnDestination(
  server: Horizon.Server,
  code: string,
  issuer: string,
): Promise<string> {
  for (const pub of treasuryCandidates()) {
    if (pub === issuer) {
      return pub // el emisor siempre puede recibir su asset
    }
    try {
      const account = await server.loadAccount(pub)
      if (loyaltyBalance(account, code, issuer) >= 0) {
        const has = account.balances.some(
          (b) =>
            b.asset_type !== 'native' &&
            b.asset_type !== 'liquidity_pool_shares' &&
            'asset_code' in b &&
            b.asset_code === code &&
            b.asset_issuer === issuer,
        )
        if (has) return pub
      }
    } catch {
      /* next */
    }
  }
  throw new Error('Ninguna cuenta de tesorería tiene trustline de ROJOS')
}

function formatAmt(n: number): string {
  return n.toFixed(7).replace(/\.?0+$/, '') || '0'
}

async function main() {
  const steps: Step[] = []
  const {
    findUserByEmail,
    ensureUserSinpeCode,
    secretKeyForUser,
  } = await import('../server/auth.js')
  const { processSinpeSmsWebhook } = await import('../server/sinpe/service.js')
  const { placeOrder, listMerchantProducts } = await import('../server/events/service.js')
  const { catalogProductExists } = await import('../server/escrowContract.js')
  const { loadEventStore } = await import('../server/events/store.js')
  const {
    horizonUrl,
    loyaltyAssetFromEnv,
    ensureLoyaltyTrustline,
  } = await import('../server/provisionAccount.js')
  const { submitCustodialPayment } = await import('../server/submitPayment.js')

  console.log('=== PRODUCCIÓN · prueba completa (SINPE código + compra + devolución) ===')
  console.log(`cliente=${BUYER_EMAIL}`)
  console.log(`merchant Rumors=${RUMORS_ID}`)

  const user = await findUserByEmail(BUYER_EMAIL)
  if (!user?.publicKey || user.role !== 'customer') {
    throw new Error(`Cliente inválido: ${BUYER_EMAIL}`)
  }
  const coded = await ensureUserSinpeCode(user.id)
  const code = coded?.sinpeCode
  if (!code || !/^sc[a-z0-9]+ts$/i.test(code)) {
    throw new Error(`Código sc…ts inválido: ${code}`)
  }
  steps.push({ name: 'código real', ok: true, detail: { email: BUYER_EMAIL, code } })
  console.log(`código real=${code}`)

  const store = await loadEventStore()
  const settings = store.settings[RUMORS_ID]
  if (!settings?.active) throw new Error('Evento Rumors no está activo')
  const merchant = await (await import('../server/auth.js')).findUserById(RUMORS_ID)
  if (!merchant?.publicKey) throw new Error('Merchant sin publicKey')

  const products = await listMerchantProducts(RUMORS_ID)
  const product = products.find((p) => p.active && p.name === 'Imperial' && Number(p.price) > 0)
  if (!product) throw new Error('No hay Imperial activo')
  const onChain = await catalogProductExists(merchant.publicKey, product.id)
  if (!onChain) throw new Error(`Producto ${product.id} no está en el contrato`)
  steps.push({
    name: 'evento+producto on-chain',
    ok: true,
    detail: { title: settings.title, product: product.name, productId: product.id, price: product.price },
  })

  const loyalty = loyaltyAssetFromEnv()
  const server = new Horizon.Server(horizonUrl())
  await ensureLoyaltyTrustline(await secretKeyForUser(user.id))

  const bal0 = loyaltyBalance(await server.loadAccount(user.publicKey), loyalty.getCode(), loyalty.getIssuer())
  console.log(`saldo inicial=${bal0} ROJOS`)

  // Siempre prueba el path SINPE con código real (₡1.000 = 1 ROJO).
  let creditHash = ''
  let creditRef = ''
  {
    const crc = 1000
    creditRef = `20261205${String(Date.now()).slice(-13)}`
    const message = `
Estimado cliente, el Banco Popular le informa que ha recibido un Sinpe Móvil por un monto de ${crc.toFixed(2)} CRC de PRUEBA PARTYPAY LISTA.
Referencia ${creditRef}. Fecha y hora 05/12/2026 08:55:00 PM
Transacción SINPE
Referencia SINPE: ${creditRef}
Estado de la Transacción: Aplicado
Canal Origen: SM Entrante
Servicio SINPE: Sinpe Móvil
Nombre Destino: GREIVIN RICARDO MADRIGAL HIDALGO
Teléfono Destino: 70095505
Monto Neto: ${crc.toFixed(2)}
Monto Comisión: 00.00
Moneda: CRC
Descripción: ${code} prod-readiness
Tipo de Movimiento: Crédito
`.trim()

    console.log(`\n1) Crédito SINPE ₡${crc} con código real ${code}…`)
    const beforeCredit = bal0
    const credited = await processSinpeSmsWebhook(
      { sender: 'bpnotifica@bpdc.fi.cr', message, timestamp: Date.now() },
      { trustedSender: true },
    )
    const status = String((credited as { status?: string }).status ?? '')
    creditHash = String(
      (credited as { transaction?: { stellarHash?: string } }).transaction?.stellarHash ?? '',
    )
    await new Promise((r) => setTimeout(r, 2500))
    const afterCredit = loyaltyBalance(
      await server.loadAccount(user.publicKey),
      loyalty.getCode(),
      loyalty.getIssuer(),
    )
    const delta = Number((afterCredit - beforeCredit).toFixed(7))
    const ok = /completed/i.test(status) && Boolean(creditHash) && delta >= 0.999
    steps.push({
      name: 'crédito SINPE con código real',
      ok,
      detail: {
        status,
        ref: creditRef,
        code,
        crc,
        delta,
        hash: creditHash,
        expert: creditHash
          ? `https://stellar.expert/explorer/testnet/tx/${creditHash}`
          : '',
      },
    })
    if (!ok) {
      console.error(JSON.stringify(credited, null, 2))
      throw new Error(`Crédito SINPE falló: status=${status} Δ=${delta}`)
    }
    console.log(`OK crédito +${delta} ROJOS hash=${creditHash}`)
  }

  const bal1 = loyaltyBalance(await server.loadAccount(user.publicKey), loyalty.getCode(), loyalty.getIssuer())
  console.log(`saldo tras crédito=${bal1} ROJOS`)
  if (bal1 < 1.5) throw new Error(`Saldo insuficiente para comprar: ${bal1}`)

  console.log('\n2) Compra Imperial en Rumors (contrato)…')
  const beforeStock = product.stock
  const purchase = await placeOrder(
    {
      id: user.id,
      email: user.email,
      role: 'customer',
      publicKey: user.publicKey,
    },
    {
      merchantId: RUMORS_ID,
      items: [{ productId: product.id, qty: 1 }],
    },
  )
  const buyHash = purchase.hash
  const order = purchase.order
  const afterProduct = (await listMerchantProducts(RUMORS_ID)).find((p) => p.id === product.id)
  const buyOk =
    Boolean(buyHash) &&
    Number(order.total) === 1.5 &&
    afterProduct != null &&
    afterProduct.stock === beforeStock - 1
  steps.push({
    name: 'compra contrato Rumors',
    ok: buyOk,
    detail: {
      orderNumber: order.orderNumber,
      total: order.total,
      asset: order.asset,
      hash: buyHash,
      stock: `${beforeStock}→${afterProduct?.stock}`,
      expert: `https://stellar.expert/explorer/testnet/tx/${buyHash}`,
    },
  })
  if (!buyOk) throw new Error('La compra no pasó los checks')
  console.log(`OK pedido ${order.orderNumber} hash=${buyHash}`)

  const bal2 = loyaltyBalance(await server.loadAccount(user.publicKey), loyalty.getCode(), loyalty.getIssuer())
  console.log(`saldo tras compra=${bal2} ROJOS`)

  let returnHash = ''
  if (!KEEP && bal2 > 0) {
    const treasury = await pickReturnDestination(
      server,
      loyalty.getCode(),
      loyalty.getIssuer(),
    )
    const amount = formatAmt(bal2)
    console.log(`\n3) Devolución ${amount} ROJOS → ${treasury.slice(0, 8)}…`)
    const ret = await submitCustodialPayment({
      userId: user.id,
      destination: treasury,
      amount,
      asset: loyalty.getCode(),
      memo: 'prod-test-return',
    })
    returnHash = ret.hash
    await new Promise((r) => setTimeout(r, 2500))
    const bal3 = loyaltyBalance(
      await server.loadAccount(user.publicKey),
      loyalty.getCode(),
      loyalty.getIssuer(),
    )
    const retOk = Boolean(returnHash) && bal3 < 0.0000001
    steps.push({
      name: 'devolución a tesorería',
      ok: retOk,
      detail: {
        amount,
        destination: treasury,
        hash: returnHash,
        balanceAfter: bal3,
        expert: `https://stellar.expert/explorer/testnet/tx/${returnHash}`,
      },
    })
    if (!retOk) throw new Error(`Devolución incompleta. saldo=${bal3}`)
    console.log(`OK devolución hash=${returnHash} saldo final=${bal3}`)
  } else {
    steps.push({
      name: 'devolución a tesorería',
      ok: true,
      detail: { skipped: KEEP, balanceLeft: bal2 },
    })
    console.log(KEEP ? '3) --keep: se deja el saldo' : '3) nada que devolver')
  }

  const failed = steps.filter((s) => !s.ok)
  const report = {
    at: new Date().toISOString(),
    email: BUYER_EMAIL,
    code,
    rumorsMerchantId: RUMORS_ID,
    steps,
    allOk: failed.length === 0,
  }
  writeFileSync('docs/prod-readiness-2026-12-05.json', JSON.stringify(report, null, 2))

  console.log('\n=== RESULTADO ===')
  for (const s of steps) {
    console.log(`${s.ok ? 'OK' : 'FAIL'} · ${s.name}`)
  }
  if (failed.length) {
    throw new Error(`${failed.length} paso(s) fallaron`)
  }
  console.log('\nTODO OK al 100%. Reporte: docs/prod-readiness-2026-12-05.json')
}

main().catch((error) => {
  console.error('FAIL:', error instanceof Error ? error.message : error)
  process.exit(1)
})
