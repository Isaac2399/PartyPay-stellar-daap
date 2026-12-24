import type { EventOrder, EventSettings } from './types.js'

export function venueMode(
  settings?: Pick<EventSettings, 'mode'> | null,
): 'event' | 'store' {
  return settings?.mode === 'store' ? 'store' : 'event'
}

/** Un gasto en tienda cuenta como saldo sobrante si el cliente ya cobró en un evento. */
export function leftoverSpendAtStore(input: {
  customerId: string
  merchantId: string
  mode: 'event' | 'store'
  orders: Array<
    Pick<EventOrder, 'customerId' | 'merchantId' | 'stellarHash' | 'status' | 'channel'>
  >
}): boolean {
  if (input.mode !== 'store') {
    return false
  }
  return input.orders.some(
    (order) =>
      order.customerId === input.customerId &&
      order.merchantId !== input.merchantId &&
      Boolean(order.stellarHash) &&
      order.status !== 'cancelled' &&
      (order.channel ?? 'event') === 'event',
  )
}
