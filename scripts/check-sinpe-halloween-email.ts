/**
 * Sweep / ping del inbox Resend (destino del reenvío).
 * El buzón del banco es el de Ricardo: usa scripts/check-sinpe-ricardo-email.ts
 *
 * Flujo real:
 *   Banco → rmadrigal.sb@gmail.com → sinpehalloween@voriixwan.resend.app → PartyPay
 *
 *   npm run sinpe:ricardo
 *   npm run sinpe:ricardo:credit
 *
 * Este script:
 *   npx tsx scripts/check-sinpe-halloween-email.ts --prod
 *   npx tsx scripts/check-sinpe-halloween-email.ts --prod --sweep
 */
import { loadLocalEnv } from '../server/loadLocalEnv.js'

loadLocalEnv()

const SWEEP = process.argv.includes('--sweep')
const PROD = process.argv.includes('--prod') || !(process.env.RESEND_API_KEY ?? '').trim()
const limitFlag = process.argv.find((a) => a.startsWith('--limit='))
const LIMIT = Number(limitFlag?.slice('--limit='.length) || 20)
const PROD_BASE = (
  process.env.PARTYPAY_BASE_URL ?? 'https://partypay-stellar-daap.vercel.app'
).replace(/\/$/, '')

const EXPECTED_INBOX = 'sinpehalloween@voriixwan.resend.app'

function field(value: unknown): string {
  return String(value ?? '').trim()
}

function extractEmail(raw: string): string {
  const match = raw.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)
  return (match?.[0] ?? raw).trim().toLowerCase()
}

function emailPlainText(input: { subject: string; text: string; html: string }): string {
  if (input.text.trim()) return `${input.subject}\n${input.text}`
  const html = input.html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return `${input.subject}\n${html}`
}

async function listReceiving(limit: number) {
  const key = (process.env.RESEND_API_KEY ?? '').trim()
  if (!key) throw new Error('Falta RESEND_API_KEY en .env / .env.local')
  const response = await fetch(`https://api.resend.com/emails/receiving?limit=${limit}`, {
    headers: { Authorization: `Bearer ${key}` },
  })
  const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>
  if (!response.ok) {
    throw new Error(field(payload.message) || `Resend ${response.status}`)
  }
  return Array.isArray(payload.data) ? payload.data : []
}

async function fetchOne(id: string) {
  const key = (process.env.RESEND_API_KEY ?? '').trim()
  const response = await fetch(`https://api.resend.com/emails/receiving/${id}`, {
    headers: { Authorization: `Bearer ${key}` },
  })
  const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>
  if (!response.ok) {
    throw new Error(field(payload.message) || `Resend ${response.status}`)
  }
  const mail = (payload.data ?? payload) as Record<string, unknown>
  return {
    from: field(mail.from),
    to: mail.to,
    subject: field(mail.subject),
    text: field(mail.text),
    html: field(mail.html),
    created_at: field(mail.created_at),
  }
}

async function prodSweep() {
  const secret = (process.env.SINPE_SMS_API_KEY ?? '').trim()
  if (!secret) {
    throw new Error('Falta SINPE_SMS_API_KEY para llamar el sweep de producción')
  }
  const response = await fetch(`${PROD_BASE}/api/payments/sinpe-email-sweep`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${secret}`,
      'x-api-key': secret,
    },
    body: JSON.stringify({ secret, limit: LIMIT }),
  })
  const text = await response.text()
  let body: unknown = text
  try {
    body = JSON.parse(text)
  } catch {
    /* keep text */
  }
  return { status: response.status, body }
}

async function prodPing() {
  const response = await fetch(`${PROD_BASE}/api/payments/sinpe-sms-webhook`, {
    method: 'GET',
  })
  const text = await response.text()
  return { status: response.status, body: text.slice(0, 300) }
}

async function runLocalDiag() {
  const {
    extractSinpeCodes,
    isSecretsCode,
  } = await import('../server/sinpe/code.js')
  const {
    inboundEmailIsTrusted,
    isCompleteSinpeCreditEmail,
    looksLikeIncomingCredit,
    syncRecentSinpeEmails,
  } = await import('../server/sinpe/inboundEmail.js')
  const { parseSinpeSms } = await import('../server/sinpe/parseSms.js')

  const configured = (process.env.SINPE_INBOUND_EMAIL ?? '').trim().toLowerCase()
  console.log(`SINPE_INBOUND_EMAIL=${configured || '(vacío)'}`)
  console.log(`esperado=${EXPECTED_INBOX}`)

  const rows = await listReceiving(LIMIT)
  console.log(`\n=== Últimos ${rows.length} correos Resend ===`)
  if (rows.length === 0) {
    console.log(`Vacío. Manda un SINPE al inbox ${EXPECTED_INBOX}`)
    return
  }

  let credits = 0
  let withCode = 0
  let trusted = 0
  for (const row of rows) {
    const record = row as Record<string, unknown>
    const id = field(record.id) || field(record.email_id)
    const listedFrom = field(record.from)
    const createdAt = field(record.created_at)
    try {
      const mail = await fetchOne(id)
      const text = emailPlainText(mail)
      const from = extractEmail(mail.from) || extractEmail(listedFrom)
      const code = extractSinpeCodes(text).find((entry) => isSecretsCode(entry)) ?? ''
      const parsed = parseSinpeSms(text)
      const credit = looksLikeIncomingCredit(text)
      const complete = isCompleteSinpeCreditEmail(text)
      const isTrusted = inboundEmailIsTrusted({
        from,
        text,
        bankFrom: from.includes('bp') || from.includes('bcr') ? from : '',
      })
      if (credit) credits += 1
      if (code) withCode += 1
      if (isTrusted) trusted += 1
      console.log(`\n- ${createdAt} · ${id}`)
      console.log(`  from=${listedFrom} to=${JSON.stringify(mail.to)}`)
      console.log(`  subject=${mail.subject.slice(0, 80)}`)
      console.log(
        `  abono=${credit ? 'sí' : 'no'} completo=${complete ? 'sí' : 'no'} trusted=${isTrusted ? 'sí' : 'no'}`,
      )
      console.log(
        `  CRC=${parsed?.crcAmount ?? '—'} ref=${parsed?.referenceId ?? '—'} código=${code || 'no'}`,
      )
    } catch (error) {
      console.log(`\n- ${createdAt} · ${id}`)
      console.log(`  error: ${error instanceof Error ? error.message : error}`)
    }
  }
  console.log(`\nresumen total=${rows.length} abonos=${credits} con_código=${withCode} trusted=${trusted}`)

  if (!SWEEP) {
    console.log('\nPara acreditar: npx tsx scripts/check-sinpe-halloween-email.ts --sweep')
    return
  }
  console.log('\n=== Sweep local ===')
  const results = await syncRecentSinpeEmails({ limit: LIMIT })
  console.log(JSON.stringify(results, null, 2))
}

async function dbRecent() {
  try {
    const { getPool, ensureSchema } = await import('../server/db/client.js')
    await ensureSchema()
    const pool = getPool()
    const dep = await pool.query(
      `SELECT status, crc_amount, calculated_rojos, sender, created_at, stellar_hash, last_error
       FROM sinpe_deposits
       ORDER BY created_at DESC
       LIMIT 8`,
    )
    const tx = await pool.query(
      `SELECT status, crc_amount, calculated_rojos, sender, created_at, stellar_hash
       FROM sinpe_transactions
       ORDER BY created_at DESC
       LIMIT 5`,
    )
    console.log('\n=== Postgres SINPE (últimos) ===')
    for (const row of dep.rows) {
      console.log(
        `dep ${row.created_at} ${row.status} ₡${row.crc_amount} → ${row.calculated_rojos} ROJOS hash=${row.stellar_hash ?? '-'} err=${row.last_error ?? '-'}`,
      )
    }
    for (const row of tx.rows) {
      console.log(
        `tx  ${row.created_at} ${row.status} ₡${row.crc_amount} → ${row.calculated_rojos} ROJOS hash=${row.stellar_hash ?? '-'}`,
      )
    }
    await pool.end()
  } catch (error) {
    console.log(`DB SINPE: ${error instanceof Error ? error.message : error}`)
  }
}

async function runProd() {
  console.log(`modo=PRODUCCIÓN base=${PROD_BASE}`)
  console.log(`inbox esperado=${EXPECTED_INBOX}`)
  console.log(`SINPE_SMS_API_KEY=${(process.env.SINPE_SMS_API_KEY ?? '').trim() ? 'OK' : 'FALTA'}`)
  console.log(
    `RESEND_API_KEY local=${(process.env.RESEND_API_KEY ?? '').trim() ? 'OK' : 'FALTA (solo en Vercel)'}`,
  )

  try {
    const ping = await prodPing()
    console.log(`\nSMS webhook (debe estar apagado) status=${ping.status} body=${ping.body}`)
    if (ping.status !== 410) {
      console.log('Esperado: 410. Si sigue en 200, el celular todavía puede acreditar y gastar Neon.')
    }
  } catch (error) {
    console.log(`ping falló: ${error instanceof Error ? error.message : error}`)
  }

  await dbRecent()

  if (!SWEEP) {
    console.log('\nDiagnóstico listo. Para procesar correos pendientes en prod:')
    console.log('  npm run sinpe:halloween:sweep')
    console.log(`\nInbox Halloween: ${EXPECTED_INBOX}`)
    console.log('Webhook Resend (email.received) →')
    console.log(`  ${PROD_BASE}/api/payments/sinpe-email-webhook`)
    console.log('\nPara acreditar solo: el SINPE debe llevar el código sc…ts de la app.')
    console.log('Si llega sin código → PENDING_MANUAL_MATCH (hay que asignar a mano).')
    return
  }

  console.log('\n=== Sweep producción (mismo handler que el webhook) ===')
  const result = await prodSweep()
  console.log(`HTTP ${result.status}`)
  console.log(JSON.stringify(result.body, null, 2))
  if (result.status >= 400) {
    throw new Error(
      `Sweep prod falló con ${result.status}. La SINPE_SMS_API_KEY local probablemente no coincide con Vercel.`,
    )
  }
  await dbRecent()
}

async function main() {
  console.log('=== Config SINPE email (Halloween) ===')
  if (PROD) {
    await runProd()
    return
  }
  await runLocalDiag()
}

main().catch((error) => {
  console.error('FAIL:', error instanceof Error ? error.message : error)
  process.exit(1)
})
