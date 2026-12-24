import {
  Account,
  Contract,
  Keypair,
  Networks,
  TransactionBuilder,
  rpc,
  scValToNative,
  xdr,
} from '@stellar/stellar-sdk'
import { AuthError } from '../errors.js'

export const REFLECTOR_FX_CONTRACT =
  'CBKGPWGKSKZF52CFHMTRR23TBWTPMRDIYZ4O2P5VS65BMHYH4DXMCJZC'

const MAINNET_RPC = 'https://mainnet.sorobanrpc.com'
const HACIENDA_URL = 'https://api.hacienda.go.cr/indicadores/tc/dolar'

export type RateSource = 'reflector' | 'bccr'

export type FrozenRate = {
  crcPerUsd: number
  source: RateSource
  sourceId: string
  recordedAt: string
  feedTimestamp: string
  fallbackUsed: boolean
  fallbackReason?: string
}

type PriceData = {
  price: bigint | number | string
  timestamp: bigint | number | string
}

/** Colones por dólar a partir del precio Reflector (USD por 1 CRC, 14 decimales). */
export function crcPerUsdFromReflector(price: bigint, decimals: number): number {
  if (price <= 0n || decimals < 0 || decimals > 18) {
    throw new AuthError('El oráculo no devolvió un precio usable', 502)
  }
  const scale = 10 ** decimals
  const usdPerCrc = Number(price) / scale
  const crcPerUsd = 1 / usdPerCrc
  if (!Number.isFinite(crcPerUsd) || crcPerUsd <= 0) {
    throw new AuthError('El oráculo no devolvió un precio usable', 502)
  }
  return roundRate(crcPerUsd)
}

export function roundRate(value: number): number {
  return Math.round(value * 10000) / 10000
}

export function rateAlreadyFrozen(
  settings?: { crcPerUsd?: number } | null,
): boolean {
  return Boolean(settings?.crcPerUsd && settings.crcPerUsd > 0)
}

export function requireFrozenUsdcRate(
  asset: string,
  settings?: { crcPerUsd?: number } | null,
): void {
  if (asset.toUpperCase() !== 'USDC') {
    return
  }
  if (!rateAlreadyFrozen(settings)) {
    throw new AuthError(
      'Congela la tasa del evento antes de cobrar en USDC. La carta tiene que mostrar colones.',
      409,
    )
  }
}

export function crcFromUsdc(usdc: string, crcPerUsd: number): number {
  const amount = Number(usdc)
  if (!Number.isFinite(amount) || !Number.isFinite(crcPerUsd)) {
    return 0
  }
  return Math.round(amount * crcPerUsd)
}

export async function readEventRate(): Promise<FrozenRate> {
  const recordedAt = new Date().toISOString()
  try {
    const reflector = await readReflectorCrc()
    return {
      crcPerUsd: reflector.crcPerUsd,
      source: 'reflector',
      sourceId: REFLECTOR_FX_CONTRACT,
      recordedAt,
      feedTimestamp: reflector.feedTimestamp,
      fallbackUsed: false,
    }
  } catch (error) {
    const reason =
      error instanceof Error ? error.message : 'Reflector no respondió'
    const bccr = await readBccrVenta()
    return {
      crcPerUsd: bccr.crcPerUsd,
      source: 'bccr',
      sourceId: 'BCCR venta',
      recordedAt,
      feedTimestamp: bccr.feedTimestamp,
      fallbackUsed: true,
      fallbackReason: reason.slice(0, 180),
    }
  }
}

async function readReflectorCrc(): Promise<{
  crcPerUsd: number
  feedTimestamp: string
}> {
  const server = new rpc.Server(MAINNET_RPC)
  const source = Keypair.random()
  const account = new Account(source.publicKey(), '0')
  const contract = new Contract(REFLECTOR_FX_CONTRACT)
  const decimals = await simulateU32(server, account, contract, 'decimals')
  const price = await simulatePrice(server, account, contract)
  const feedTimestamp = new Date(Number(price.timestamp) * 1000).toISOString()
  return {
    crcPerUsd: crcPerUsdFromReflector(BigInt(price.price), decimals),
    feedTimestamp,
  }
}

async function simulateU32(
  server: rpc.Server,
  account: Account,
  contract: Contract,
  method: string,
): Promise<number> {
  const value = await simulate(server, account, contract, method, [])
  const parsed = Number(value)
  if (!Number.isInteger(parsed)) {
    throw new AuthError('Reflector no devolvió los decimales', 502)
  }
  return parsed
}

async function simulatePrice(
  server: rpc.Server,
  account: Account,
  contract: Contract,
): Promise<PriceData> {
  const asset = xdr.ScVal.scvVec([
    xdr.ScVal.scvSymbol('Other'),
    xdr.ScVal.scvSymbol('CRC'),
  ])
  const value = await simulate(server, account, contract, 'lastprice', [asset])
  if (!value || typeof value !== 'object') {
    throw new AuthError('Reflector no tiene precio de CRC', 502)
  }
  const row = value as PriceData
  if (row.price == null || row.timestamp == null) {
    throw new AuthError('Reflector no tiene precio de CRC', 502)
  }
  return row
}

async function simulate(
  server: rpc.Server,
  account: Account,
  contract: Contract,
  method: string,
  args: xdr.ScVal[],
): Promise<unknown> {
  const tx = new TransactionBuilder(account, {
    fee: '100',
    networkPassphrase: Networks.PUBLIC,
  })
    .addOperation(contract.call(method, ...args))
    .setTimeout(30)
    .build()
  const result = await server.simulateTransaction(tx)
  if (rpc.Api.isSimulationError(result) || !result.result?.retval) {
    throw new AuthError('Reflector no respondió', 502)
  }
  return scValToNative(result.result.retval)
}

async function readBccrVenta(): Promise<{
  crcPerUsd: number
  feedTimestamp: string
}> {
  const response = await fetch(HACIENDA_URL, {
    headers: { Accept: 'application/json', 'User-Agent': 'PartyPay' },
  })
  if (!response.ok) {
    throw new AuthError('No se pudo leer la tasa del BCCR', 502)
  }
  const body = (await response.json()) as {
    venta?: { valor?: number; fecha?: string }
  }
  const valor = Number(body.venta?.valor)
  if (!Number.isFinite(valor) || valor <= 0) {
    throw new AuthError('El BCCR no devolvió la tasa de venta', 502)
  }
  return {
    crcPerUsd: roundRate(valor),
    feedTimestamp: body.venta?.fecha
      ? `${body.venta.fecha}T00:00:00-06:00`
      : new Date().toISOString(),
  }
}
