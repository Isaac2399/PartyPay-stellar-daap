import type { EventStoreData } from '../events/types.js'
import { asJson, jsonParam, type Sql } from './sql.js'

export const EVENTS_IMPORTED_KEY = 'events_imported_at'
const EVENT_ROW_ID = 'bar'

export function emptyEventStore(): EventStoreData {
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

export function normalizeEventStore(raw: unknown): EventStoreData {
  const value = asJson<Partial<EventStoreData>>(raw) ?? (raw as Partial<EventStoreData> | null)
  return {
    products: Array.isArray(value?.products) ? value.products : [],
    orders: Array.isArray(value?.orders) ? value.orders : [],
    counters: value?.counters && typeof value.counters === 'object' ? value.counters : {},
    settings: value?.settings && typeof value.settings === 'object' ? value.settings : {},
    closeouts: Array.isArray(value?.closeouts) ? value.closeouts : [],
    payouts: Array.isArray(value?.payouts) ? value.payouts : [],
    rateLog: Array.isArray(value?.rateLog) ? value.rateLog : [],
  }
}

export async function loadEventStoreRow(sql: Sql): Promise<EventStoreData> {
  const result = await sql.query<{ payload: unknown }>(
    'SELECT payload FROM event_bar WHERE id = $1',
    [EVENT_ROW_ID],
  )
  return normalizeEventStore(result.rows[0]?.payload ?? emptyEventStore())
}

export async function lockEventStoreRow(sql: Sql): Promise<EventStoreData> {
  await sql.query(
    `INSERT INTO event_bar (id, payload, updated_at)
     VALUES ($1, $2::jsonb, now())
     ON CONFLICT (id) DO NOTHING`,
    [EVENT_ROW_ID, jsonParam(emptyEventStore())],
  )
  const result = await sql.query<{ payload: unknown }>(
    'SELECT payload FROM event_bar WHERE id = $1 FOR UPDATE',
    [EVENT_ROW_ID],
  )
  return normalizeEventStore(result.rows[0]?.payload ?? emptyEventStore())
}

export async function saveEventStoreRow(sql: Sql, store: EventStoreData): Promise<void> {
  await sql.query(
    `INSERT INTO event_bar (id, payload, updated_at)
     VALUES ($1, $2::jsonb, now())
     ON CONFLICT (id) DO UPDATE SET payload = EXCLUDED.payload, updated_at = now()`,
    [EVENT_ROW_ID, jsonParam(store)],
  )
}
