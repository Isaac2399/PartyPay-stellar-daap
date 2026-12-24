import { AuthError } from '../errors.js'
import { searchAssignableUsers, userFromCookieHeader } from '../auth.js'
import { requireSinpeOps, requireUserSearch } from '../superAdmin.js'
import {
  activateSinpeCode,
  assignUnassignedDeposit,
  claimSinpeDeposit,
  getSinpeIntent,
  listPendingDeposits,
  lookupSinpeClaim,
  retryMySinpeCredits,
  withParsedAmounts,
} from './service.js'
import { listSinpeForUser } from './store.js'
import { handleInboundSinpeEmail, syncRecentSinpeEmails } from './inboundEmail.js'
import { createHash, timingSafeEqual } from 'node:crypto'
import { webhookSecretsFromBody } from './webhookPayload.js'
import { ensureUsdcEventRate } from '../fx/eventRate.js'
import { acceptedClaimReceipt } from './claimReceipt.js'

type ApiInput = {
  method: string
  path: string
  cookie?: string
  authorization?: string
  apiKey?: string
  body: Record<string, unknown>
  rawBody?: string
  webhookId?: string
  webhookTimestamp?: string
  webhookSignature?: string
}

type ApiResult = { status: number; body: unknown; setCookie?: string }

export async function handleSinpeRoutes(
  input: ApiInput,
): Promise<ApiResult | null> {
  const path = canonicalPath(input.path)
  const method = input.method.toUpperCase()
  // El celular ya no acredita. Responder antes de abrir Postgres: cada POST
  // del reenvío SMS estaba gastando la cuota de Neon.
  if (path === '/api/payments/sinpe-sms-webhook') {
    return {
      status: 410,
      body: {
        ok: false,
        status: 'disabled',
        hint: 'Los depósitos entran solo por correo. Este webhook de SMS ya no acredita.',
      },
    }
  }
  if (path.includes('sinpe') || path.includes('assign-deposit')) {
    await ensureUsdcEventRate()
  }

  if (method === 'POST' && path === '/api/payments/sinpe-email-webhook') {
    const result = await handleInboundSinpeEmail(input)
    return { status: 200, body: result }
  }

  if (method === 'POST' && path === '/api/payments/sinpe-email-sweep') {
    assertSinpeWebhookAuth(input)
    const result = await syncRecentSinpeEmails()
    return { status: 200, body: { ok: true, results: result } }
  }

  if (method === 'POST' && path === '/api/payments/sinpe-retry') {
    const session = await requireSession(input.cookie)
    const result = await retryMySinpeCredits(session.id)
    return { status: 200, body: result }
  }

  if (method === 'GET' && path === '/api/payments/sinpe-mine') {
    const session = await requireSession(input.cookie)
    const mine = await listSinpeForUser(session.id)
    return {
      status: 200,
      body: {
        ...mine,
        deposits: mine.deposits.map(withParsedAmounts),
      },
    }
  }

  if (method === 'GET' && path === '/api/payments/sinpe-intent') {
    const session = await requireSession(input.cookie)
    return { status: 200, body: await getSinpeIntent(session) }
  }

  // POST en la misma ruta (1 segmento): Vercel ya enruta /sinpe-intent.
  // Alias /sinpe-activate y la ruta anidada por compatibilidad.
  if (
    method === 'POST' &&
    (path === '/api/payments/sinpe-intent' ||
      path === '/api/payments/sinpe-activate' ||
      path === '/api/payments/sinpe-intent/activate')
  ) {
    const session = await requireSession(input.cookie)
    return { status: 200, body: await activateSinpeCode(session) }
  }

  if (method === 'POST' && path === '/api/payments/claim-sinpe') {
    const session = await requireSession(input.cookie)
    const result = await claimSinpeDeposit({
      referenceId: String(input.body.reference_id ?? input.body.referenceId ?? ''),
      user: session,
      receiptImage: acceptedClaimReceipt(
        input.body.receipt_image ?? input.body.receiptImage,
      ),
    })
    return { status: 200, body: result }
  }

  if (method === 'GET' && path === '/api/admin/unassigned-deposits') {
    const session = await userFromCookieHeader(input.cookie)
    await requireSinpeOps(session)
    const deposits = await listPendingDeposits(
      optionalString(input.body.reference_id ?? input.body.q),
    )
    return { status: 200, body: { deposits } }
  }

  if (method === 'POST' && path === '/api/admin/assign-deposit') {
    const session = await userFromCookieHeader(input.cookie)
    const admin = await requireSinpeOps(session)
    const crcRaw = input.body.crc_amount ?? input.body.crcAmount
    const rojosRaw = input.body.rojos_amount ?? input.body.rojosAmount
    const result = await assignUnassignedDeposit({
      referenceId: String(input.body.reference_id ?? input.body.referenceId ?? ''),
      userId: String(input.body.user_id ?? input.body.userId ?? ''),
      adminId: admin.id,
      crcAmount:
        crcRaw === undefined || crcRaw === null || crcRaw === ''
          ? undefined
          : Number(crcRaw),
      rojosAmount:
        rojosRaw === undefined || rojosRaw === null || rojosRaw === ''
          ? undefined
          : Number(rojosRaw),
    })
    return { status: 200, body: result }
  }

  if (method === 'GET' && path === '/api/admin/claim-lookup') {
    const session = await userFromCookieHeader(input.cookie)
    await requireSinpeOps(session)
    const referenceId = optionalString(
      input.body.reference_id ?? input.body.q ?? input.body.referenceId,
    )
    if (!referenceId) {
      throw new AuthError('Indica el número de comprobante', 400)
    }
    const result = await lookupSinpeClaim(referenceId)
    return { status: 200, body: result }
  }

  if (method === 'GET' && path === '/api/admin/users') {
    const session = await userFromCookieHeader(input.cookie)
    await requireUserSearch(session)
    const users = await searchAssignableUsers(String(input.body.q ?? ''))
    return { status: 200, body: { users } }
  }

  return null
}

function canonicalPath(raw: string): string {
  const path = (raw.split('?')[0] ?? raw).replace(/\/$/, '') || '/'
  return path.replace(/^\/api\/v1\//, '/api/')
}

function assertSinpeWebhookAuth(input: ApiInput): void {
  const secret = (process.env.SINPE_SMS_API_KEY ?? '').trim()
  if (!secret) {
    if (process.env.NODE_ENV === 'production' || process.env.VERCEL) {
      throw new AuthError('SINPE_SMS_API_KEY es obligatorio', 503)
    }
    return
  }
  const headerKey = (input.apiKey ?? '').trim()
  const bearer = (input.authorization ?? '').replace(/^Bearer\s+/i, '').trim()
  const fromBody = webhookSecretsFromBody(input.body)
  if ([headerKey, bearer, ...fromBody].some((value) => sameSecret(value, secret))) {
    return
  }
  console.info('[sinpe-webhook-auth]', {
    bodyKeys: Object.keys(input.body),
    hasApiKeyHeader: headerKey.length > 0,
    hasAuthorization: Boolean((input.authorization ?? '').trim()),
    credentialLengths: [headerKey, bearer, ...fromBody]
      .filter((value) => value.length > 0)
      .map((value) => value.length),
    fingerprints: [headerKey, bearer, ...fromBody]
      .filter((value) => value.length > 0)
      .map((value) => createHash('sha256').update(value).digest('hex').slice(0, 12)),
  })
  throw new AuthError('Webhook SINPE no autorizado', 401)
}

function sameSecret(presented: string, secret: string): boolean {
  if (!presented) {
    return false
  }
  const left = Buffer.from(presented)
  const right = Buffer.from(secret)
  if (left.length !== right.length) {
    return false
  }
  return timingSafeEqual(left, right)
}

async function requireSession(cookie?: string) {
  const session = await userFromCookieHeader(cookie)
  if (!session?.id) {
    throw new AuthError('No hay sesión', 401)
  }
  return session
}

function optionalString(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.trim()) {
    return undefined
  }
  return value.trim()
}
