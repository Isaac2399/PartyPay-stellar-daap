/**
 * Corte del piloto: guarda qué cuentas tienen ROJOS o USDC ahora
 * y marca la hora desde la que se registran las cuentas nuevas.
 *
 * Si el corte ya existe, no lo mueve. Solo imprime lo guardado.
 *
 *   npx tsx scripts/pilot-baseline.ts
 */
import { loadLocalEnv } from '../server/loadLocalEnv.js'
import { ensureSchema, getPool } from '../server/db/client.js'
import { loadStore } from '../server/userStore.js'
import {
  horizonUrl,
  loyaltyAssetFromEnv,
  usdcAssetFromEnv,
} from '../server/provisionAccount.js'

loadLocalEnv()

type Line = {
  asset_type: string
  asset_code?: string
  asset_issuer?: string
  balance: string
}

function amountOf(lines: Line[], code: string, issuer: string): string {
  const line = lines.find(
    (entry) =>
      entry.asset_type !== 'native' &&
      entry.asset_type !== 'liquidity_pool_shares' &&
      entry.asset_code === code &&
      entry.asset_issuer === issuer,
  )
  return line?.balance ?? '0'
}

function nativeOf(lines: Line[]): string {
  return lines.find((entry) => entry.asset_type === 'native')?.balance ?? '0'
}

function hasMoney(rojos: string, usdc: string): boolean {
  return Number(rojos) > 0 || Number(usdc) > 0
}

async function mapPool<T, R>(items: T[], size: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = []
  for (let i = 0; i < items.length; i += size) {
    const chunk = items.slice(i, i + size)
    out.push(...(await Promise.all(chunk.map(fn))))
  }
  return out
}

async function main() {
  await ensureSchema()
  const pool = getPool()
  const existing = await pool.query<{ value: string }>(
    `SELECT value FROM schema_meta WHERE key = 'pilot_started_at'`,
  )
  if (existing.rows[0]) {
    const rows = await pool.query(
      `SELECT email, role, guest_demo, rojos, usdc, public_key
       FROM pilot_balance_snapshot
       ORDER BY email ASC`,
    )
    console.log(
      JSON.stringify(
        {
          alreadyRecorded: true,
          startedAt: existing.rows[0].value,
          funded: rows.rows,
        },
        null,
        2,
      ),
    )
    await pool.end()
    return
  }

  const loyalty = loyaltyAssetFromEnv()
  const usdc = usdcAssetFromEnv()
  const store = await loadStore()
  const recordedAt = new Date().toISOString()
  const funded = (
    await mapPool(store.users, 4, async (user) => {
      const response = await fetch(
        `${horizonUrl()}/accounts/${encodeURIComponent(user.publicKey)}`,
      )
      if (response.status === 404) {
        return null
      }
      if (!response.ok) {
        throw new Error(`Horizon ${response.status} para ${user.email}`)
      }
      const body = (await response.json()) as { balances?: Line[] }
      const lines = body.balances ?? []
      const rojos = amountOf(lines, loyalty.getCode(), loyalty.getIssuer())
      const dollars = amountOf(lines, usdc.getCode(), usdc.getIssuer())
      if (!hasMoney(rojos, dollars)) {
        return null
      }
      return {
        email: user.email,
        role: user.role,
        guestDemo: Boolean(user.guestDemo),
        publicKey: user.publicKey,
        rojos,
        usdc: dollars,
        xlm: nativeOf(lines),
      }
    })
  ).filter((row) => row !== null)

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    for (const row of funded) {
      await client.query(
        `INSERT INTO pilot_balance_snapshot (
           public_key, email, role, guest_demo, rojos, usdc, xlm, recorded_at
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          row.publicKey,
          row.email,
          row.role,
          row.guestDemo,
          row.rojos,
          row.usdc,
          row.xlm,
          recordedAt,
        ],
      )
    }
    await client.query(
      `INSERT INTO schema_meta (key, value) VALUES ('pilot_started_at', $1)`,
      [recordedAt],
    )
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }

  console.log(
    JSON.stringify(
      {
        startedAt: recordedAt,
        accounts: store.users.length,
        funded,
      },
      null,
      2,
    ),
  )
  await pool.end()
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : 'error'
  console.error(message)
  process.exit(1)
})
