import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PGlite } from '@electric-sql/pglite'
import { SCHEMA_SQL } from './schema.js'
import {
  emptyEventStore,
  loadEventStoreRow,
  lockEventStoreRow,
  saveEventStoreRow,
} from './events.js'
import type { Sql } from './sql.js'
import type { EventOrder, EventStoreData } from '../events/types.js'

test('dos pedidos seguidos en Postgres no se borran entre sí', async () => {
  const db = await openDb()
  const first = storeWith(order('ord-1', '001'))
  const second = storeWith(order('ord-1', '001'), order('ord-2', '002'))

  await db.transaction(async (tx) => {
    const locked = await lockEventStoreRow(asSql(tx))
    locked.orders = first.orders
    await saveEventStoreRow(asSql(tx), locked)
  })
  await db.transaction(async (tx) => {
    const locked = await lockEventStoreRow(asSql(tx))
    locked.orders = second.orders
    await saveEventStoreRow(asSql(tx), locked)
  })

  const loaded = await loadEventStoreRow(asSql(db))
  assert.deepEqual(
    loaded.orders.map((row) => row.id),
    ['ord-1', 'ord-2'],
  )
})

test('un candado lee el pedido que el anterior acaba de guardar', async () => {
  const db = await openDb()
  await db.transaction(async (tx) => {
    const locked = await lockEventStoreRow(asSql(tx))
    locked.orders.push(order('ord-9', '009'))
    await saveEventStoreRow(asSql(tx), locked)
  })
  await db.transaction(async (tx) => {
    const locked = await lockEventStoreRow(asSql(tx))
    assert.equal(locked.orders[0]?.orderNumber, '009')
    locked.orders.push(order('ord-10', '010'))
    await saveEventStoreRow(asSql(tx), locked)
  })
  const loaded = await loadEventStoreRow(asSql(db))
  assert.deepEqual(
    loaded.orders.map((row) => row.orderNumber),
    ['009', '010'],
  )
})

async function openDb(): Promise<PGlite> {
  const db = new PGlite()
  await db.exec(SCHEMA_SQL)
  return db
}

function asSql(db: { query: PGlite['query'] }): Sql {
  return {
    query: async <T>(text: string, params?: unknown[]) => {
      const result = await db.query<Record<string, unknown>>(text, params)
      return { rows: result.rows as T[] }
    },
  }
}

function storeWith(...orders: EventOrder[]): EventStoreData {
  return { ...emptyEventStore(), orders }
}

function order(id: string, orderNumber: string): EventOrder {
  return {
    id,
    merchantId: 'bar-1',
    merchantName: 'Ballena Vibes',
    customerId: 'cust-1',
    customerEmail: 'ana@party.test',
    orderNumber,
    pickupLabel: 'Barra',
    pickupToken: id,
    items: [],
    total: '1.5',
    asset: 'USDC',
    status: 'preparing',
    createdAt: '2026-12-22T18:00:00.000Z',
  }
}
