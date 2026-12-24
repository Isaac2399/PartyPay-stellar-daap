import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { AuthError } from '../errors.js'
import { databaseConfigured, ensureSchema, getPool, withDb, withDbTransaction } from '../db/client.js'
import {
  EVENTS_IMPORTED_KEY,
  loadEventStoreRow,
  lockEventStoreRow,
  normalizeEventStore,
  saveEventStoreRow,
} from '../db/events.js'
import type { EventStoreData } from './types.js'

const EVENT_FILE = join('data', 'event-bar.json')
const KV_KEY = 'stellar-web-app:event-bar'

let eventsImported = false

export async function loadEventStore(): Promise<EventStoreData> {
  if (await eventsPostgresReady()) {
    return withDb((sql) => loadEventStoreRow(sql))
  }
  if (databaseConfigured()) {
    throw new AuthError(
      'Los pedidos y cierres del evento ya no se leen de KV. Corre npm run db:migrate-events.',
      503,
    )
  }

  if (kvConfigured()) {
    const raw = await kvCommand<string | EventStoreData | null>(['GET', KV_KEY])
    if (!raw) {
      return emptyStore()
    }
    if (typeof raw === 'string') {
      return parseStore(raw)
    }
    return normalizeStore(raw)
  }

  if (process.env.VERCEL) {
    throw new AuthError(
      'En Vercel hace falta Postgres para guardar el bar del evento.',
      503,
    )
  }

  if (!existsSync(EVENT_FILE)) {
    return emptyStore()
  }
  return parseStore(readFileSync(EVENT_FILE, 'utf8'))
}

let writeTail: Promise<unknown> = Promise.resolve()

/** Lee, cambia y guarda el bar en orden. Un escaneo y un "no hay" no se pisan. */
export function updateEventStore<T>(
  mutate: (store: EventStoreData) => T | Promise<T>,
): Promise<T> {
  const run = writeTail.then(async () => {
    if (await eventsPostgresReady()) {
      return withDbTransaction(async (sql) => {
        const store = await lockEventStoreRow(sql)
        const result = await mutate(store)
        await saveEventStoreRow(sql, store)
        return result
      })
    }
    const store = await loadEventStore()
    const result = await mutate(store)
    await saveEventStore(store)
    return result
  })
  writeTail = run.then(
    () => undefined,
    () => undefined,
  )
  return run
}

export async function saveEventStore(store: EventStoreData): Promise<void> {
  if (await eventsPostgresReady()) {
    await withDb((sql) => saveEventStoreRow(sql, store))
    return
  }
  if (databaseConfigured()) {
    throw new AuthError(
      'Los pedidos y cierres del evento ya no se escriben en KV. Corre npm run db:migrate-events.',
      503,
    )
  }

  if (kvConfigured()) {
    await kvCommand(['SET', KV_KEY, JSON.stringify(store)])
    return
  }

  if (process.env.VERCEL) {
    throw new AuthError(
      'En Vercel hace falta Postgres para guardar el bar del evento.',
      503,
    )
  }

  mkdirSync(dirname(EVENT_FILE), { recursive: true })
  writeFileSync(EVENT_FILE, JSON.stringify(store, null, 2), 'utf8')
}

export async function eventsPostgresReady(): Promise<boolean> {
  if (eventsImported) {
    return true
  }
  if (!databaseConfigured()) {
    return false
  }
  await ensureSchema()
  const result = await getPool().query<{ value: string }>(
    'SELECT value FROM schema_meta WHERE key = $1',
    [EVENTS_IMPORTED_KEY],
  )
  eventsImported = result.rows.length > 0
  if (eventsImported) {
    console.info('[db] carta y pedidos del evento leen Postgres')
  }
  return eventsImported
}

function emptyStore(): EventStoreData {
  return {
    products: [],
    orders: [],
    counters: {},
    settings: {},
    closeouts: [],
    payouts: [],
    rateLog: [],
  }
}

function parseStore(raw: string): EventStoreData {
  try {
    return normalizeStore(JSON.parse(raw) as EventStoreData)
  } catch {
    return emptyStore()
  }
}

function normalizeStore(raw: Partial<EventStoreData> | null): EventStoreData {
  return normalizeEventStore(raw)
}

function kvConfigured(): boolean {
  return Boolean(kvUrl() && kvToken())
}

function kvUrl(): string {
  return stripQuotes(
    process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL ?? '',
  )
}

function kvToken(): string {
  return stripQuotes(
    process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN ?? '',
  )
}

function stripQuotes(value: string): string {
  return value.replace(/^['"]+|['"]+$/g, '').trim()
}

async function kvCommand<T>(command: unknown[]): Promise<T> {
  const response = await fetch(kvUrl(), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${kvToken()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
  })
  if (!response.ok) {
    throw new AuthError('No se pudo acceder al almacén KV del evento', 500)
  }
  const payload = (await response.json()) as { result: T }
  return payload.result
}
