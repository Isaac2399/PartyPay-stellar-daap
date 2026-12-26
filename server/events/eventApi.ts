import { createHash, timingSafeEqual } from 'node:crypto'
import { userFromCookieHeader, type PublicUser } from '../auth.js'
import { AuthError } from '../errors.js'
import { getVapidPublicKey, isPushConfigured } from './push.js'
import {
  removeSubscription,
  saveSubscription,
  type PushSubscriptionJson,
} from './pushStore.js'
import {
  completeOrderByQr,
  createProduct,
  deleteProduct,
  getBoard,
  getCatalog,
  getMerchantSettings,
  listMerchantOrders,
  listMerchantProducts,
  listMyOrders,
  createProductForMerchant,
  getEventDetailForAdmin,
  listEventsForAdmin,
  listVenues,
  settlementSnapshot,
  markOrderReady,
  markProductUnavailable,
  placeOrder,
  resolveUnavailableOrder,
  saveEventForMerchant,
  saveMerchantSettings,
  updateProduct,
  freezeEventRate,
  freezeEventRateForMerchant,
  closeMerchantEvent,
  closeMerchantEventById,
  listCloseouts,
  listPayouts,
  markPayoutPaid,
  eventStorageStatus,
  latestFrozenRate,
  listRateLog,
} from './service.js'
import { claimQrScan, listQrScans, recordQrScan } from './qrLog.js'
import { ensureEventRate, ensureUsdcEventRate } from '../fx/eventRate.js'
import {
  addScreenClip,
  addScreenSponsor,
  getScreenAsset,
  getScreenLibrary,
  playScreenClip,
  removeScreenClip,
  removeScreenSponsor,
  stopScreenClip,
} from './screen.js'

type ApiInput = {
  method: string
  path: string
  cookie?: string
  apiKey?: string
  authorization?: string
  clientIp?: string
  userAgent?: string
  body: Record<string, unknown>
}

type ApiResult = { status: number; body: unknown; setCookie?: string; redirect?: string }

export async function handleEventRoutes(
  input: ApiInput,
): Promise<ApiResult | null> {
  const path = (input.path.split('?')[0] ?? input.path).replace(/\/$/, '') || '/'
  const method = input.method.toUpperCase()
  if (!path.startsWith('/api/events')) {
    return null
  }

  if (method === 'GET' && path === '/api/events/fx-rate') {
    const rate = await ensureEventRate()
    return { status: 200, body: { rate } }
  }

  await ensureUsdcEventRate()

  if (method === 'GET' && path === '/api/events/qr-open') {
    const session = await userFromCookieHeader(input.cookie)
    let scanId = ''
    try {
      const scan = await recordQrScan({
        ip: input.clientIp ?? '',
        userAgent: input.userAgent ?? '',
        user: session,
      })
      scanId = scan.id
    } catch (error) {
      console.error('[events] no se pudo guardar el escaneo', error)
    }
    const next = scanId ? `/iniciar?scan=${encodeURIComponent(scanId)}` : '/iniciar'
    return { status: 302, body: {}, redirect: next }
  }

  if (method === 'POST' && path === '/api/events/qr-claim') {
    const session = await userFromCookieHeader(input.cookie)
    if (!session) {
      throw new AuthError('Inicia sesión para guardar quién escaneó', 401)
    }
    const scanId = String(input.body.scanId ?? input.body.id ?? '').trim()
    const saved = await claimQrScan(scanId, session)
    return { status: 200, body: { ok: saved } }
  }

  if (method === 'GET' && path === '/api/events/qr-log') {
    const session = await userFromCookieHeader(input.cookie)
    if (!session || (session.role !== 'admin' && session.role !== 'merchant')) {
      throw new AuthError('Solo la barra puede ver el registro de escaneos', 403)
    }
    return { status: 200, body: { scans: await listQrScans() } }
  }

  if (method === 'GET' && path === '/api/events/venues') {
    return { status: 200, body: { venues: await listVenues() } }
  }

  if (method === 'GET' && path === '/api/events/frozen-rate') {
    const settings = await latestFrozenRate()
    return {
      status: 200,
      body: {
        crcPerUsd: settings?.crcPerUsd,
        rateSource: settings?.rateSource,
        rateSourceId: settings?.rateSourceId,
        rateRecordedAt: settings?.rateRecordedAt,
        rateFallbackUsed: settings?.rateFallbackUsed ?? false,
        rateFallbackReason: settings?.rateFallbackReason,
      },
    }
  }

  if (method === 'GET' && path === '/api/events/rate-log') {
    return { status: 200, body: { rates: await listRateLog() } }
  }

  if (method === 'GET' && path === '/api/events/catalog') {
    const merchantId = String(input.body.merchantId ?? '').trim()
    if (!merchantId) {
      throw new AuthError('Falta la empresa de la barra', 400)
    }
    return {
      status: 200,
      body: await getCatalog(merchantId),
    }
  }

  if (method === 'GET' && path === '/api/events/board') {
    const merchantId = String(input.body.merchantId ?? '').trim()
    if (!merchantId) {
      throw new AuthError('Falta la empresa de la barra', 400)
    }
    return { status: 200, body: await getBoard(merchantId) }
  }

  if (path === '/api/events/settlement') {
    assertSettlementKey(input)
    if (method === 'GET') {
      const merchantId = String(input.body.merchantId ?? '').trim()
      return { status: 200, body: await settlementSnapshot(merchantId || undefined) }
    }
    if (method === 'POST') {
      const merchantId = String(input.body.merchantId ?? '').trim()
      const productId = String(input.body.productId ?? input.body.id ?? '').trim()
      if (!merchantId || !productId) {
        throw new AuthError('Faltan la empresa y el producto', 400)
      }
      const product = await updateProduct(merchantId, {
        id: productId,
        stock: input.body.stock,
      })
      return {
        status: 200,
        body: {
          product: {
            id: product.id,
            merchantId: product.merchantId,
            name: product.name,
            price: product.price,
            asset: product.asset,
            stock: product.stock,
            active: product.active,
            pickupLabel: product.pickupLabel,
            updatedAt: product.updatedAt,
          },
        },
      }
    }
    throw new AuthError('Método no permitido', 405)
  }

  if (method === 'GET' && path === '/api/events/screen-asset') {
    const merchantId = String(input.body.merchantId ?? '').trim()
    const id = String(input.body.id ?? '').trim()
    if (!merchantId || !id) {
      throw new AuthError('Falta la pieza de la pantalla', 400)
    }
    return { status: 200, body: await getScreenAsset(merchantId, id) }
  }

  const session = await userFromCookieHeader(input.cookie)
  if (!session) {
    throw new AuthError('No hay sesión', 401)
  }

  if (method === 'GET' && path === '/api/events/products') {
    const merchant = requireMerchant(session)
    return { status: 200, body: { products: await listMerchantProducts(merchant.id) } }
  }

  if (method === 'POST' && path === '/api/events/products') {
    const merchant = requireMerchant(session)
    return { status: 201, body: { product: await createProduct(merchant, input.body) } }
  }

  if (method === 'PATCH' && path === '/api/events/products') {
    const merchant = requireMerchant(session)
    return { status: 200, body: { product: await updateProduct(merchant.id, input.body) } }
  }

  if (method === 'DELETE' && path === '/api/events/products') {
    const merchant = requireMerchant(session)
    await deleteProduct(merchant.id, String(input.body.id ?? input.body.productId ?? ''))
    return { status: 200, body: { ok: true } }
  }

  if (method === 'GET' && path === '/api/events/admin') {
    requirePlatformAdmin(session)
    return { status: 200, body: { events: await listEventsForAdmin() } }
  }

  // Vercel solo enruta un segmento bajo /api/events/[action].
  if (method === 'GET' && path === '/api/events/admin-screen') {
    requirePlatformAdmin(session)
    const merchantId = String(input.body.merchantId ?? '').trim()
    if (!merchantId) {
      throw new AuthError('Elige la empresa del evento', 400)
    }
    return { status: 200, body: await getScreenLibrary(merchantId) }
  }

  if (method === 'POST' && path === '/api/events/admin-screen') {
    requirePlatformAdmin(session)
    const merchantId = String(input.body.merchantId ?? '').trim()
    if (!merchantId) {
      throw new AuthError('Elige la empresa del evento', 400)
    }
    const action = String(input.body.action ?? '').trim()
    if (action === 'add-sponsor') {
      return { status: 200, body: await addScreenSponsor(merchantId, input.body) }
    }
    if (action === 'remove-sponsor') {
      return {
        status: 200,
        body: await removeScreenSponsor(merchantId, String(input.body.id ?? '')),
      }
    }
    if (action === 'add-clip') {
      return { status: 201, body: await addScreenClip(merchantId, input.body) }
    }
    if (action === 'remove-clip') {
      return {
        status: 200,
        body: await removeScreenClip(merchantId, String(input.body.id ?? '')),
      }
    }
    if (action === 'play') {
      return {
        status: 200,
        body: await playScreenClip(merchantId, String(input.body.id ?? ''), input.body.seconds),
      }
    }
    if (action === 'stop') {
      return { status: 200, body: await stopScreenClip(merchantId) }
    }
    throw new AuthError('Acción de pantalla no válida', 400)
  }

  if (method === 'GET' && path === '/api/events/admin-detail') {
    requirePlatformAdmin(session)
    const merchantId = String(input.body.merchantId ?? '').trim()
    if (!merchantId) {
      throw new AuthError('Elige la empresa del evento', 400)
    }
    return { status: 200, body: await getEventDetailForAdmin(merchantId) }
  }

  if (method === 'PUT' && path === '/api/events/admin') {
    requirePlatformAdmin(session)
    const merchantId = String(input.body.merchantId ?? '').trim()
    if (!merchantId) {
      throw new AuthError('Elige la empresa del evento', 400)
    }
    return {
      status: 200,
      body: { settings: await saveEventForMerchant(merchantId, input.body) },
    }
  }

  if (
    method === 'POST' &&
    (path === '/api/events/admin-products' || path === '/api/events/admin/products')
  ) {
    requirePlatformAdmin(session)
    const merchantId = String(input.body.merchantId ?? '').trim()
    if (!merchantId) {
      throw new AuthError('Elige la empresa del evento', 400)
    }
    return {
      status: 201,
      body: { product: await createProductForMerchant(merchantId, input.body) },
    }
  }

  if (
    method === 'PATCH' &&
    (path === '/api/events/admin-products' || path === '/api/events/admin/products')
  ) {
    requirePlatformAdmin(session)
    const merchantId = String(input.body.merchantId ?? '').trim()
    if (!merchantId) {
      throw new AuthError('Elige la empresa del evento', 400)
    }
    return {
      status: 200,
      body: { product: await updateProduct(merchantId, input.body) },
    }
  }

  if (
    method === 'DELETE' &&
    (path === '/api/events/admin-products' || path === '/api/events/admin/products')
  ) {
    requirePlatformAdmin(session)
    const merchantId = String(input.body.merchantId ?? '').trim()
    if (!merchantId) {
      throw new AuthError('Elige la empresa del evento', 400)
    }
    await deleteProduct(
      merchantId,
      String(input.body.id ?? input.body.productId ?? ''),
    )
    return { status: 200, body: { ok: true } }
  }

  if (method === 'GET' && path === '/api/events/settings') {
    const merchant = requireMerchant(session)
    return { status: 200, body: { settings: await getMerchantSettings(merchant) } }
  }

  if (method === 'PUT' && path === '/api/events/settings') {
    const merchant = requireMerchant(session)
    return {
      status: 200,
      body: { settings: await saveMerchantSettings(merchant, input.body) },
    }
  }

  if (method === 'POST' && path === '/api/events/rate') {
    if (session.role === 'admin') {
      const merchantId = String(input.body.merchantId ?? '').trim()
      if (!merchantId) {
        throw new AuthError('Elige la empresa del evento', 400)
      }
      return {
        status: 200,
        body: { settings: await freezeEventRateForMerchant(merchantId) },
      }
    }
    const merchant = requireMerchant(session)
    return { status: 200, body: { settings: await freezeEventRate(merchant) } }
  }

  if (method === 'GET' && path === '/api/events/closeout') {
    const merchantId = resolveBarMerchantId(session, input.body.merchantId)
    return { status: 200, body: { closeouts: await listCloseouts(merchantId) } }
  }

  if (method === 'POST' && path === '/api/events/closeout') {
    if (session.role === 'admin') {
      const merchantId = resolveBarMerchantId(session, input.body.merchantId)
      return { status: 200, body: { closeout: await closeMerchantEventById(merchantId) } }
    }
    const merchant = requireMerchant(session)
    return { status: 200, body: { closeout: await closeMerchantEvent(merchant) } }
  }

  if (method === 'GET' && path === '/api/events/payouts') {
    if (session.role === 'admin') {
      const merchantId = String(input.body.merchantId ?? '').trim()
      return {
        status: 200,
        body: { payouts: await listPayouts(merchantId || undefined) },
      }
    }
    const merchant = requireMerchant(session)
    return { status: 200, body: { payouts: await listPayouts(merchant.id) } }
  }

  if (method === 'POST' && path === '/api/events/payout') {
    const crcRaw = input.body.crcPaid ?? input.body.crc_paid
    if (session.role === 'admin') {
      return {
        status: 200,
        body: {
          payout: await markPayoutPaid({
            id: String(input.body.id ?? ''),
            crcPaid: typeof crcRaw === 'number' ? crcRaw : Number(crcRaw),
            note: String(input.body.note ?? ''),
          }),
        },
      }
    }
    const merchant = requireMerchant(session)
    return {
      status: 200,
      body: {
        payout: await markPayoutPaid({
          id: String(input.body.id ?? ''),
          crcPaid: typeof crcRaw === 'number' ? crcRaw : Number(crcRaw),
          note: String(input.body.note ?? ''),
          merchantId: merchant.id,
        }),
      },
    }
  }

  if (method === 'GET' && path === '/api/events/storage') {
    requirePlatformAdmin(session)
    return { status: 200, body: await eventStorageStatus() }
  }

  if (method === 'POST' && path === '/api/events/orders') {
    return { status: 201, body: await placeOrder(session, input.body) }
  }

  if (method === 'GET' && path === '/api/events/my-orders') {
    return { status: 200, body: { orders: await listMyOrders(session.id) } }
  }

  if (method === 'GET' && path === '/api/events/push-vapid') {
    const publicKey = getVapidPublicKey()
    return {
      status: 200,
      body: {
        configured: isPushConfigured() && Boolean(publicKey),
        publicKey,
      },
    }
  }

  if (method === 'POST' && path === '/api/events/push-subscribe') {
    if (session.role !== 'customer') {
      throw new AuthError('Solo el cliente puede suscribirse a avisos de pedido', 403)
    }
    if (!isPushConfigured()) {
      throw new AuthError('Las notificaciones push no están configuradas', 503)
    }
    const subscription = parseSubscriptionBody(input.body)
    await saveSubscription(session.id, subscription)
    return { status: 200, body: { ok: true } }
  }

  if (method === 'POST' && path === '/api/events/push-unsubscribe') {
    const endpoint = String(input.body.endpoint ?? '').trim()
    if (!endpoint) {
      throw new AuthError('Falta el endpoint de la suscripción', 400)
    }
    await removeSubscription(session.id, endpoint)
    return { status: 200, body: { ok: true } }
  }

  if (method === 'GET' && path === '/api/events/orders') {
    const merchantId = resolveBarMerchantId(session, input.body.merchantId)
    return { status: 200, body: { orders: await listMerchantOrders(merchantId) } }
  }

  if (
    method === 'POST' &&
    (path === '/api/events/ready' || path === '/api/events/orders/ready')
  ) {
    const merchantId = resolveBarMerchantId(session, input.body.merchantId)
    return {
      status: 200,
      body: {
        order: await markOrderReady(merchantId, String(input.body.orderId ?? '')),
      },
    }
  }

  if (
    method === 'POST' &&
    (path === '/api/events/unavailable' || path === '/api/events/orders/unavailable')
  ) {
    const merchantId = resolveBarMerchantId(session, input.body.merchantId)
    return {
      status: 200,
      body: {
        order: await markProductUnavailable(
          merchantId,
          String(input.body.orderId ?? ''),
          String(input.body.productId ?? ''),
        ),
      },
    }
  }

  if (
    method === 'POST' &&
    (path === '/api/events/resolve' || path === '/api/events/orders/resolve')
  ) {
    const result = await resolveUnavailableOrder(session, input.body)
    return { status: 200, body: result }
  }

  if (
    method === 'POST' &&
    (path === '/api/events/complete' || path === '/api/events/orders/complete')
  ) {
    const merchantId = resolveBarMerchantId(session, input.body.merchantId)
    const qr = String(input.body.qr ?? input.body.pickupQr ?? '')
    return {
      status: 200,
      body: { order: await completeOrderByQr(merchantId, qr) },
    }
  }

  return { status: 404, body: { error: 'Ruta de evento no encontrada' } }
}

function requireMerchant(session: PublicUser): PublicUser {
  if (session.role !== 'merchant') {
    throw new AuthError('Solo la empresa puede administrar la barra', 403)
  }
  return session
}

function requirePlatformAdmin(session: PublicUser): PublicUser {
  if (session.role !== 'admin') {
    throw new AuthError('Solo el super admin puede revisar todos los eventos', 403)
  }
  return session
}

/** Merchant acts as self; super admin must pass merchantId of the bar. */
function resolveBarMerchantId(
  session: PublicUser,
  merchantIdRaw: unknown,
): string {
  if (session.role === 'merchant') {
    return session.id
  }
  if (session.role === 'admin') {
    const merchantId = String(merchantIdRaw ?? '').trim()
    if (!merchantId) {
      throw new AuthError('Elige la empresa de la barra', 400)
    }
    return merchantId
  }
  throw new AuthError('Solo la empresa o el super admin pueden entregar pedidos', 403)
}

function assertSettlementKey(input: ApiInput) {
  const secret = (process.env.SETTLEMENT_API_KEY ?? '').trim()
  if (!secret) {
    throw new AuthError('SETTLEMENT_API_KEY no está configurada', 503)
  }
  const header = (input.apiKey ?? '').trim()
  const bearer = (input.authorization ?? '').replace(/^Bearer\s+/i, '').trim()
  const ok = [header, bearer].some((value) => sameSettlementKey(value, secret))
  if (!ok) {
    throw new AuthError('Clave de liquidación inválida', 401)
  }
}

function sameSettlementKey(presented: string, secret: string): boolean {
  if (!presented) {
    return false
  }
  const left = createHash('sha256').update(presented).digest()
  const right = createHash('sha256').update(secret).digest()
  return timingSafeEqual(left, right)
}

function parseSubscriptionBody(body: Record<string, unknown>): PushSubscriptionJson {
  const raw =
    body.subscription && typeof body.subscription === 'object'
      ? (body.subscription as Record<string, unknown>)
      : body
  const endpoint = String(raw.endpoint ?? '').trim()
  const keysRaw =
    raw.keys && typeof raw.keys === 'object'
      ? (raw.keys as Record<string, unknown>)
      : {}
  const p256dh = String(keysRaw.p256dh ?? '').trim()
  const auth = String(keysRaw.auth ?? '').trim()
  if (!endpoint || !p256dh || !auth) {
    throw new AuthError('Suscripción push incompleta', 400)
  }
  return {
    endpoint,
    expirationTime:
      typeof raw.expirationTime === 'number' ? raw.expirationTime : null,
    keys: { p256dh, auth },
  }
}
