import { databaseConfigured, postgresReady, withDb } from './client.js'
import type { Sql } from './sql.js'

export type PilotBalanceRow = {
  email: string
  role: string
  publicKey: string
  guestDemo: boolean
  rojos: string
  usdc: string
  xlm: string
}

export type PilotOpeningRow = {
  email: string
  role: string
  publicKey: string
  guestDemo: boolean
  createdAt: string
}

export type PilotLedger = {
  startedAt: string | null
  funded: PilotBalanceRow[]
  openings: PilotOpeningRow[]
}

const EMPTY: PilotLedger = { startedAt: null, funded: [], openings: [] }

export async function loadPilotLedger(): Promise<PilotLedger> {
  if (!databaseConfigured() || !(await postgresReady())) {
    return EMPTY
  }
  return withDb(readPilotLedger)
}

/** Guarda el alta de la cuenta cuando Postgres ya es la fuente de las cuentas. */
export async function recordAccountOpening(input: {
  id: string
  email: string
  role: string
  publicKey: string
  guestDemo?: boolean
  createdAt: string
}): Promise<void> {
  if (!(await postgresReady())) {
    return
  }
  await withDb((sql) =>
    sql.query(
      `INSERT INTO account_openings (user_id, email, role, public_key, guest_demo, created_at)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (user_id) DO NOTHING`,
      [
        input.id,
        input.email,
        input.role,
        input.publicKey,
        Boolean(input.guestDemo),
        input.createdAt,
      ],
    ),
  )
}

async function readPilotLedger(sql: Sql): Promise<PilotLedger> {
  const started = await sql.query<{ value: string }>(
    `SELECT value FROM schema_meta WHERE key = 'pilot_started_at'`,
  )
  const startedAt = started.rows[0]?.value ?? null
  const funded = await sql.query<{
    email: string
    role: string
    public_key: string
    guest_demo: boolean
    rojos: string
    usdc: string
    xlm: string
  }>(
    `SELECT email, role, public_key, guest_demo, rojos, usdc, xlm
     FROM pilot_balance_snapshot
     ORDER BY email ASC`,
  )
  const openings = startedAt
    ? await sql.query<{
        email: string
        role: string
        public_key: string
        guest_demo: boolean
        created_at: string | Date
      }>(
        `SELECT email, role, public_key, guest_demo, created_at
         FROM (
           SELECT email, role, public_key, guest_demo, created_at
           FROM users
           WHERE created_at >= $1::timestamptz
           UNION
           SELECT email, role, public_key, guest_demo, created_at
           FROM account_openings
           WHERE created_at >= $1::timestamptz
         ) openings
         ORDER BY created_at ASC`,
        [startedAt],
      )
    : { rows: [] }

  return {
    startedAt,
    funded: funded.rows.map((row) => ({
      email: row.email,
      role: row.role,
      publicKey: row.public_key,
      guestDemo: row.guest_demo,
      rojos: row.rojos,
      usdc: row.usdc,
      xlm: row.xlm,
    })),
    openings: openings.rows
      .map((row) => ({
        email: row.email,
        role: row.role,
        publicKey: row.public_key,
        guestDemo: row.guest_demo,
        createdAt:
          row.created_at instanceof Date
            ? row.created_at.toISOString()
            : new Date(row.created_at).toISOString(),
      }))
      .filter((row, index, all) => {
        return all.findIndex((item) => item.publicKey === row.publicKey) === index
      }),
  }
}
