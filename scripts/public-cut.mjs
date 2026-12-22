/**
 * Corte Instaward en la red pública: un producto, USDC de Circle, comisión 250 bps.
 * El evento en vivo sigue en testnet. Este script no inventa un hash.
 *
 * Hace falta:
 * - PUBLIC_ADMIN_SECRET_KEY con XLM en mainnet
 * - PUBLIC_CUSTOMER_SECRET_KEY con USDC de Circle y trustline
 * - PUBLIC_MERCHANT_PUBLIC_KEY con trustline de USDC
 * - wasm ya compilado en contracts/partypay-escrow/target/...
 */
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import {
  Address,
  Asset,
  Keypair,
  Networks,
  Operation,
  TransactionBuilder,
  rpc,
  StrKey,
} from '@stellar/stellar-sdk'
import { Client, KeypairSigner } from '@stellar/stellar-sdk/contract'

const CIRCLE_USDC = new Asset(
  'USDC',
  'GA5ZSEJYB37JRC5RCJAELWUHTMYHMEKPVGFBMDLM5AH4VEKBE4SKZU7Z',
)
const passphrase = Networks.PUBLIC
const rpcUrl = 'https://mainnet.sorobanrpc.com'
const horizonUrl = 'https://horizon.stellar.org'
const envPath = new URL('../.env', import.meta.url)
const wasmPath = new URL(
  '../contracts/partypay-escrow/target/wasm32v1-none/release/partypay_escrow.wasm',
  import.meta.url,
)

const env = loadEnv()
const adminSecret = requiredSecret('PUBLIC_ADMIN_SECRET_KEY')
const customerSecret = requiredSecret('PUBLIC_CUSTOMER_SECRET_KEY')
const merchantPublic = requiredPublic('PUBLIC_MERCHANT_PUBLIC_KEY')
const productId = (env.PUBLIC_CUT_PRODUCT_ID || 'instaward-cut').trim()
const priceUsdc = (env.PUBLIC_CUT_PRICE || '1').trim()
const stock = Number(env.PUBLIC_CUT_STOCK || '1')

const admin = Keypair.fromSecret(adminSecret)
const customer = Keypair.fromSecret(customerSecret)
const server = new rpc.Server(rpcUrl)

await assertAccount(admin.publicKey(), 'admin')
await assertAccount(customer.publicKey(), 'cliente')
await assertAccount(merchantPublic, 'comercio')
await assertUsdc(customer.publicKey(), priceUsdc)

if (!existsSync(wasmPath)) {
  throw new Error(
    'Falta el wasm. En contracts/partypay-escrow: stellar contract build',
  )
}

let contractId = (env.ESCROW_PUBLIC_CONTRACT_ID || process.argv[2] || '').trim()
if (!contractId) {
  const wasm = readFileSync(wasmPath)
  const wasmHash = createHash('sha256').update(wasm).digest()
  const upload = await submit(admin, Operation.uploadContractWasm({ wasm }))
  console.log('upload', upload.hash)
  const created = await submit(
    admin,
    Operation.createCustomContract({
      address: new Address(admin.publicKey()),
      wasmHash,
      salt: Keypair.random().rawPublicKey(),
    }),
  )
  contractId = created.contractId
  console.log('create', created.hash)
}
if (!contractId || !StrKey.isValidContract(contractId)) {
  throw new Error('No se pudo leer la dirección del contrato público')
}
console.log('contract', contractId)
writeEnv('ESCROW_PUBLIC_CONTRACT_ID', contractId)

const client = await Client.from({
  contractId,
  rpcUrl,
  networkPassphrase: passphrase,
  publicKey: admin.publicKey(),
  signTransaction: new KeypairSigner(admin, passphrase),
  signAuthEntry: new KeypairSigner(admin, passphrase),
})

try {
  const init = await client.initialize({ admin: admin.publicKey(), fee_bps: 250 })
  const sent = await init.signAndSend()
  console.log('initialize', sent.sendTransactionResponse?.hash)
} catch (error) {
  const message = error instanceof Error ? error.message : String(error)
  if (!/AlreadyInitialized|already initialized/i.test(message)) {
    throw error
  }
  console.log('initialize', 'ya estaba')
}

await ensureUsdcSac(admin)

const token = CIRCLE_USDC.contractId(passphrase)
try {
  const registered = await client.register_product({
    merchant: merchantPublic,
    product_id: productId,
    price: usdcToStroops(priceUsdc),
    stock,
    discount_bps: 0,
    buy_qty: 0,
    get_qty: 0,
  })
  const sent = await registered.signAndSend()
  console.log('register', sent.sendTransactionResponse?.hash)
} catch (error) {
  const message = error instanceof Error ? error.message : String(error)
  if (!/DuplicateProduct|already/i.test(message)) {
    throw error
  }
  console.log('register', 'el producto ya estaba')
}

const fee = await client.set_event_fee({
  caller: admin.publicKey(),
  merchant: merchantPublic,
  fee_bps: 250,
  treasury: admin.publicKey(),
})
const feeSent = await fee.signAndSend()
console.log('fee', feeSent.sendTransactionResponse?.hash)

const checkout = await client.checkout({
  customer: customer.publicKey(),
  merchant: merchantPublic,
  token,
  lines: [{ product_id: productId, qty: 1 }],
})
const needed = checkout.needsNonInvokerSigningBy()
if (needed.includes(customer.publicKey())) {
  await checkout.signAuthEntries({
    address: customer.publicKey(),
    signAuthEntry: new KeypairSigner(customer, passphrase),
  })
}
const paid = await checkout.signAndSend()
const hash = paid.sendTransactionResponse?.hash
if (!hash) {
  throw new Error('La red pública no devolvió el hash del cobro')
}
writeEnv('TRACTION_PUBLIC_HASH', hash)
console.log('checkout', hash)
console.log('explorer', `https://stellar.expert/explorer/public/tx/${hash}`)
console.log('El corte queda hecho solo cuando /traccion muestre este hash.')

function loadEnv() {
  if (!existsSync(envPath)) {
    return { ...process.env }
  }
  const parsed = Object.fromEntries(
    readFileSync(envPath, 'utf8')
      .split(/\r?\n/)
      .filter((line) => line && !line.trim().startsWith('#') && line.includes('='))
      .map((line) => {
        const cut = line.indexOf('=')
        let value = line.slice(cut + 1).trim()
        if (
          (value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))
        ) {
          value = value.slice(1, -1)
        }
        return [line.slice(0, cut).trim(), value]
      }),
  )
  return { ...parsed, ...process.env }
}

function requiredSecret(name) {
  const secret = (env[name] ?? '').trim()
  if (!secret || !StrKey.isValidEd25519SecretSeed(secret)) {
    throw new Error(`Falta ${name} con una secret key de mainnet. No se firmó nada.`)
  }
  return secret
}

function requiredPublic(name) {
  const key = (env[name] ?? '').trim()
  if (!key || !StrKey.isValidEd25519PublicKey(key)) {
    throw new Error(`Falta ${name}. No se firmó nada.`)
  }
  return key
}

async function assertAccount(publicKey, label) {
  const response = await fetch(`${horizonUrl}/accounts/${publicKey}`)
  if (response.status === 404) {
    throw new Error(
      `La cuenta ${label} no existe en mainnet. Hay que fondearla con XLM antes del corte.`,
    )
  }
  if (!response.ok) {
    throw new Error(`Horizon no pudo leer la cuenta ${label}`)
  }
}

async function assertUsdc(publicKey, minimum) {
  const response = await fetch(`${horizonUrl}/accounts/${publicKey}`)
  const account = await response.json()
  const line = (account.balances ?? []).find(
    (balance) =>
      balance.asset_code === 'USDC' &&
      balance.asset_issuer === CIRCLE_USDC.getIssuer(),
  )
  if (!line) {
    throw new Error('El cliente no tiene trustline de USDC de Circle en mainnet.')
  }
  if (Number(line.balance) < Number(minimum)) {
    throw new Error('El cliente no tiene USDC de Circle suficiente para el corte.')
  }
}

async function ensureUsdcSac(signer) {
  const id = CIRCLE_USDC.contractId(passphrase)
  try {
    await server.getContractInstance(id)
    return
  } catch {
    // Circle USDC SAC should already exist on public. Create only if missing.
  }
  await submit(signer, Operation.createStellarAssetContract({ asset: CIRCLE_USDC }))
}

function usdcToStroops(amount) {
  const [whole, fraction = ''] = amount.split('.')
  const padded = `${fraction}0000000`.slice(0, 7)
  return BigInt(whole || '0') * 10_000_000n + BigInt(padded)
}

function writeEnv(name, value) {
  if (!existsSync(envPath)) {
    console.log(name, value)
    return
  }
  const text = readFileSync(envPath, 'utf8')
  const line = `${name}=${value}`
  const next = new RegExp(`^${name}=`, 'm').test(text)
    ? text.replace(new RegExp(`^${name}=.*$`, 'm'), line)
    : `${text.trimEnd()}\n${line}\n`
  writeFileSync(envPath, next)
}

async function submit(signer, operation) {
  const account = await server.getAccount(signer.publicKey())
  let tx = new TransactionBuilder(account, {
    fee: '1000000',
    networkPassphrase: passphrase,
  })
    .addOperation(operation)
    .setTimeout(180)
    .build()
  const simulation = await server.simulateTransaction(tx)
  if (rpc.Api.isSimulationError(simulation)) {
    throw new Error(simulation.error)
  }
  tx = rpc.assembleTransaction(tx, simulation).build()
  tx.sign(signer)
  const sentTx = await server.sendTransaction(tx)
  if (sentTx.status === 'ERROR') {
    throw new Error(sentTx.errorResult?.toXDR('base64') ?? 'send error')
  }
  const hash = sentTx.hash
  for (let attempt = 0; attempt < 40; attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    const got = await server.getTransaction(hash)
    if (got.status === 'NOT_FOUND') {
      continue
    }
    if (got.status === 'FAILED') {
      throw new Error(`failed ${hash}`)
    }
    if (got.status === 'SUCCESS') {
      let createdId
      if (got.returnValue) {
        try {
          createdId = Address.fromScVal(got.returnValue).toString()
        } catch {
          createdId = undefined
        }
      }
      return { hash, contractId: createdId }
    }
  }
  throw new Error(`timeout ${hash}`)
}
