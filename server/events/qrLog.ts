import { randomUUID } from 'node:crypto'
import type { PublicUser } from '../auth.js'
import { withDb } from '../db/client.js'
import { asIso } from '../db/sql.js'

const CAMPAIGN = 'barra-birra'
const SCAN_ID = /^[0-9a-f-]{36}$/i

export type QrScanRow = {
  id: string
  createdAt: string
  device: string
  email: string | null
}

export async function recordQrScan(input: {
  ip: string
  userAgent: string
  user?: PublicUser | null
}): Promise<{ id: string }> {
  const ip = input.ip.trim().slice(0, 64)
  const userAgent = input.userAgent.trim().slice(0, 300)
  const device = deviceLabel(userAgent)
  const recent = await withDb(async (sql) => {
    const found = await sql.query<{ id: string }>(
      `SELECT id FROM qr_scan_log
       WHERE campaign = $1 AND ip = $2 AND created_at > now() - interval '45 seconds'
       ORDER BY created_at DESC
       LIMIT 1`,
      [CAMPAIGN, ip],
    )
    return found.rows[0]?.id
  })

  if (recent) {
    if (input.user) {
      await claimQrScan(recent, input.user)
    }
    return { id: recent }
  }

  const id = randomUUID()
  await withDb(async (sql) => {
    await sql.query(
      `INSERT INTO qr_scan_log
        (id, created_at, campaign, ip, user_agent, device, user_id, email, claimed_at)
       VALUES ($1, now(), $2, $3, $4, $5, $6, $7, $8)`,
      [
        id,
        CAMPAIGN,
        ip,
        userAgent,
        device,
        input.user?.id ?? null,
        input.user?.email ?? null,
        input.user ? new Date() : null,
      ],
    )
  })
  return { id }
}

export async function claimQrScan(scanId: string, user: PublicUser): Promise<boolean> {
  if (!SCAN_ID.test(scanId)) {
    return false
  }
  const updated = await withDb(async (sql) => {
    const result = await sql.query<{ id: string }>(
      `UPDATE qr_scan_log
       SET user_id = $2, email = $3, claimed_at = now()
       WHERE id = $1
         AND created_at > now() - interval '2 days'
         AND (user_id IS NULL OR user_id = $2)
       RETURNING id`,
      [scanId, user.id, user.email],
    )
    return result.rows.length > 0
  })
  return updated
}

export async function listQrScans(): Promise<QrScanRow[]> {
  return withDb(async (sql) => {
    const result = await sql.query<{
      id: string
      created_at: unknown
      device: string
      email: string | null
    }>(
      `SELECT id, created_at, device, email
       FROM qr_scan_log
       WHERE campaign = $1
       ORDER BY created_at DESC
       LIMIT 80`,
      [CAMPAIGN],
    )
    return result.rows.map((row) => ({
      id: row.id,
      createdAt: asIso(row.created_at) ?? '',
      device: row.device,
      email: row.email,
    }))
  })
}

function deviceLabel(userAgent: string): string {
  const value = userAgent.toLowerCase()
  if (value.includes('iphone')) {
    return 'iPhone'
  }
  if (value.includes('ipad')) {
    return 'iPad'
  }
  if (value.includes('android')) {
    return 'Android'
  }
  if (value.includes('mac os')) {
    return 'Mac'
  }
  if (value.includes('windows')) {
    return 'Windows'
  }
  return userAgent ? 'Otro' : 'Desconocido'
}
