import { databaseConfigured, withDb } from '../db/client.js'
import { usdcEventEnabled, setEventRate, eventRatePin } from '../../src/lib/fx/eventRate.js'
import { isEventRatePin, type EventRatePin } from '../../src/lib/fx/reflectorPrice.js'
import { readReflectorEventRate } from './reflector.js'

const RATE_KEY = 'event_fx_ballena_vibes'

let pending: Promise<EventRatePin> | null = null

/** Lee Reflector una vez y deja esa cifra para toda la noche. */
export function ensureEventRate(): Promise<EventRatePin> {
  const current = eventRatePin()
  if (current) {
    return Promise.resolve(current)
  }
  if (!pending) {
    pending = loadRate().catch((error: unknown) => {
      pending = null
      throw error
    })
  }
  return pending
}

export async function ensureUsdcEventRate(): Promise<void> {
  if (!usdcEventEnabled()) {
    return
  }
  await ensureEventRate()
}

async function loadRate(): Promise<EventRatePin> {
  const stored = await readStored()
  if (stored) {
    setEventRate(stored)
    return stored
  }
  const fresh = await readReflectorEventRate()
  const pinned = await storeIfAbsent(fresh)
  setEventRate(pinned)
  console.info(
    `[fx] tipo de cambio fijo ₡${pinned.crcPerUsdc} por USDC, Reflector ${pinned.quotedAt}`,
  )
  return pinned
}

async function readStored(): Promise<EventRatePin | null> {
  if (!databaseConfigured()) {
    return null
  }
  try {
    return await withDb(async (sql) => {
      const result = await sql.query<{ value: string }>(
        'SELECT value FROM schema_meta WHERE key = $1',
        [RATE_KEY],
      )
      const raw = result.rows[0]?.value
      if (!raw) {
        return null
      }
      const parsed = JSON.parse(raw) as unknown
      if (!isEventRatePin(parsed)) {
        throw new Error('La tasa guardada del evento no es válida')
      }
      return parsed
    })
  } catch (error) {
    if (error instanceof Error && error.message === 'La tasa guardada del evento no es válida') {
      throw error
    }
    console.error('[fx] no se pudo leer la tasa guardada', error)
    return null
  }
}

async function storeIfAbsent(fresh: EventRatePin): Promise<EventRatePin> {
  if (!databaseConfigured()) {
    return fresh
  }
  try {
    await withDb(async (sql) => {
      await sql.query(
        'INSERT INTO schema_meta (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING',
        [RATE_KEY, JSON.stringify(fresh)],
      )
    })
    return (await readStored()) ?? fresh
  } catch (error) {
    if (error instanceof Error && error.message === 'La tasa guardada del evento no es válida') {
      throw error
    }
    console.error('[fx] no se pudo guardar la tasa', error)
    return fresh
  }
}
