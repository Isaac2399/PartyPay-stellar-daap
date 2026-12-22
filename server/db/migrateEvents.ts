import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { withDb, withDbTransaction } from './client.js'
import {
  EVENTS_IMPORTED_KEY,
  normalizeEventStore,
  saveEventStoreRow,
} from './events.js'
import { MigrationStopped } from './migrateKv.js'
import type { EventStoreData } from '../events/types.js'
import type { Sql } from './sql.js'

const EVENT_KEY = 'stellar-web-app:event-bar'
const EVENT_FILE = join('data', 'event-bar.json')

export async function migrateEventsToPostgres(): Promise<{
  source: 'kv' | 'files'
  products: number
  orders: number
}> {
  if (!process.env.DATABASE_URL?.trim()) {
    throw new MigrationStopped('Falta DATABASE_URL. No se escribió nada.')
  }

  const source = await readEventSource()
  const orderIds = source.store.orders.map((order) => order.id)
  const productIds = source.store.products.map((product) => product.id)
  const problems: string[] = []
  const orderDupes = duplicates(orderIds)
  const productDupes = duplicates(productIds)
  if (orderDupes.length > 0) {
    problems.push(`pedido repetido: ${orderDupes.join(', ')}`)
  }
  if (productDupes.length > 0) {
    problems.push(`producto repetido: ${productDupes.join(', ')}`)
  }
  if (problems.length > 0) {
    throw new MigrationStopped(`El pase se detuvo sin escribir. ${problems.join(' | ')}`)
  }

  const existing = await withDb((sql) => eventTargetState(sql))
  if (existing.marker || existing.rows > 0) {
    throw new MigrationStopped(
      'El pase se detuvo. Postgres ya tiene la carta del evento o el marcador del pase anterior. No se volvió a escribir.',
    )
  }

  await withDbTransaction(async (sql) => {
    await saveEventStoreRow(sql, source.store)
    await sql.query('INSERT INTO schema_meta (key, value) VALUES ($1, $2)', [
      EVENTS_IMPORTED_KEY,
      new Date().toISOString(),
    ])
  })

  return {
    source: source.origin,
    products: source.store.products.length,
    orders: source.store.orders.length,
  }
}

function duplicates(values: string[]): string[] {
  const counts = new Map<string, number>()
  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  return [...counts.entries()].filter(([, count]) => count > 1).map(([value]) => value)
}

async function eventTargetState(sql: Sql): Promise<{ marker: boolean; rows: number }> {
  const result = await sql.query<{ marker: number; rows: number }>(
    `SELECT
       (SELECT count(*)::int FROM schema_meta WHERE key = $1) AS marker,
       (SELECT count(*)::int FROM event_bar) AS rows`,
    [EVENTS_IMPORTED_KEY],
  )
  const row = result.rows[0]
  return {
    marker: (row?.marker ?? 0) > 0,
    rows: row?.rows ?? 0,
  }
}

async function readEventSource(): Promise<{ origin: 'kv' | 'files'; store: EventStoreData }> {
  if (kvConfigured()) {
    return { origin: 'kv', store: normalizeEventStore(await readKv(EVENT_KEY)) }
  }
  if (!existsSync(EVENT_FILE)) {
    return { origin: 'files', store: normalizeEventStore(null) }
  }
  return {
    origin: 'files',
    store: normalizeEventStore(JSON.parse(readFileSync(EVENT_FILE, 'utf8')) as unknown),
  }
}

function kvConfigured(): boolean {
  return Boolean(kvUrl() && kvToken())
}

function kvUrl(): string {
  return stripQuotes(process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL ?? '')
}

function kvToken(): string {
  return stripQuotes(
    process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN ?? '',
  )
}

function stripQuotes(value: string): string {
  return value.replace(/^['"]+|['"]+$/g, '').trim()
}

async function readKv(key: string): Promise<unknown> {
  const response = await fetch(kvUrl(), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${kvToken()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(['GET', key]),
  })
  if (!response.ok) {
    throw new MigrationStopped('No se pudo leer Vercel KV. El pase no escribió nada.')
  }
  const payload = (await response.json()) as { result: unknown }
  const raw = payload.result
  if (raw == null) {
    return null
  }
  if (typeof raw === 'string') {
    return JSON.parse(raw) as unknown
  }
  return raw
}
