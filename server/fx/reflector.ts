import {
  Account,
  BASE_FEE,
  Contract,
  Networks,
  TransactionBuilder,
  scValToNative,
  xdr,
  rpc,
} from '@stellar/stellar-sdk'
import {
  REFLECTOR_CRC_ASSET,
  REFLECTOR_ORACLE_ID,
  crcPerUsdcFromReflector,
  reflectorQuoteIsFresh,
  type EventRatePin,
} from '../../src/lib/fx/reflectorPrice.js'

const SOURCE =
  'GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN'
const CALL_TIMEOUT_MS = 12_000
const ATTEMPTS = 2

const RPCS = [
  'https://mainnet.sorobanrpc.com',
  'https://soroban-rpc.mainnet.stellar.gateway.fm',
]

type Simulation = {
  error?: string
  result?: { retval?: xdr.ScVal }
}

export async function readReflectorEventRate(now = new Date()): Promise<EventRatePin> {
  let last = 'El oráculo no respondió'
  for (const url of RPCS) {
    for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
      try {
        return await readOnce(url, now)
      } catch (error) {
        last = error instanceof Error ? error.message : last
        console.error(`[fx] Reflector ${url} intento ${attempt}: ${last}`)
      }
    }
  }
  throw new Error('No se pudo leer el tipo de cambio de Reflector')
}

async function readOnce(url: string, now: Date): Promise<EventRatePin> {
  const server = new rpc.Server(url)
  const [decimals, quote] = await Promise.all([
    simulate(server, 'decimals'),
    simulate(server, 'lastprice', [crcAsset()]),
  ])
  const places = Number(decimals)
  const row = quote as { price?: bigint | number | string; timestamp?: bigint | number | string } | null
  if (!row || row.price == null || row.timestamp == null) {
    throw new Error('Reflector no devolvió el precio del colón')
  }
  const price = BigInt(row.price)
  const timestamp = Number(row.timestamp)
  if (!reflectorQuoteIsFresh(timestamp, Math.floor(now.getTime() / 1000))) {
    throw new Error('El precio de Reflector no está al día')
  }
  const crcPerUsdc = crcPerUsdcFromReflector(price, places)
  return {
    crcPerUsdc,
    source: 'reflector',
    oracle: REFLECTOR_ORACLE_ID,
    asset: 'CRC',
    quotedAt: new Date(timestamp * 1000).toISOString(),
    price: price.toString(),
    decimals: places,
  }
}

function crcAsset(): xdr.ScVal {
  return xdr.ScVal.scvVec([
    xdr.ScVal.scvSymbol('Other'),
    xdr.ScVal.scvSymbol(REFLECTOR_CRC_ASSET),
  ])
}

async function simulate(
  server: rpc.Server,
  method: string,
  args: xdr.ScVal[] = [],
): Promise<unknown> {
  const account = new Account(SOURCE, '0')
  const contract = new Contract(REFLECTOR_ORACLE_ID)
  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: Networks.PUBLIC,
  })
    .addOperation(contract.call(method, ...args))
    .setTimeout(30)
    .build()
  const sim = (await withTimeout(
    server.simulateTransaction(tx),
    CALL_TIMEOUT_MS,
  )) as Simulation
  if (sim.error || !sim.result?.retval) {
    throw new Error(sim.error || `Reflector no respondió ${method}`)
  }
  return scValToNative(sim.result.retval)
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('El oráculo no respondió a tiempo')), ms)
    promise.then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      (error: unknown) => {
        clearTimeout(timer)
        reject(error)
      },
    )
  })
}
