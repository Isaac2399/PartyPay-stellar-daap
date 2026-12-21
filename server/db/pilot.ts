import { postgresReady, withDb } from './client.js'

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
