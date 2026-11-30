import { polarConfig } from '../../../../lib/config'
import { disableCustomerKeys, isUuid } from '../../../../lib/polar'
import { verifyPolarWebhook } from '../../../../lib/webhook'

export const dynamic = 'force-dynamic'

const seen = new Set<string>()

export async function POST(request: Request) {
  const config = polarConfig()
  if (!config?.webhookSecret) return new Response(null, { status: 503 })
  const raw = await request.text()
  if (raw.length > 1_000_000) return new Response(null, { status: 400 })
  if (!verifyPolarWebhook(raw, request.headers, config.webhookSecret)) return new Response(null, { status: 403 })
  const deliveryId = request.headers.get('webhook-id') ?? ''
  if (deliveryId && seen.has(deliveryId)) return new Response(null, { status: 202 })
  if (deliveryId) {
    seen.add(deliveryId)
    if (seen.size > 500) {
      const oldest = seen.values().next().value
      if (oldest) seen.delete(oldest)
    }
  }
  let event: { type?: string; data?: Record<string, unknown> }
  try {
    event = JSON.parse(raw) as { type?: string; data?: Record<string, unknown> }
  } catch {
    return new Response(null, { status: 400 })
  }
  const data = event.data ?? {}
  const customerId = customerOf(data)
  const productId = typeof data.product_id === 'string' ? data.product_id : ''
  const benefitId = typeof data.benefit_id === 'string' ? data.benefit_id : ''
  const ours = (!productId || productId === config.productId) && (!benefitId || benefitId === config.benefitId)
  if (ours && isUuid(customerId) && (event.type === 'benefit_grant.revoked' || (event.type === 'order.refunded' && fullyRefunded(data)))) {
    await disableCustomerKeys(config, customerId)
  }
  return new Response(null, { status: 202 })
}

function customerOf(data: Record<string, unknown>): string {
  if (typeof data.customer_id === 'string') return data.customer_id
  const customer = data.customer
  if (customer && typeof customer === 'object' && typeof (customer as { id?: unknown }).id === 'string') {
    return (customer as { id: string }).id
  }
  return ''
}

function fullyRefunded(data: Record<string, unknown>): boolean {
  const refunded = typeof data.refunded_amount === 'number' ? data.refunded_amount : null
  const total = typeof data.total_amount === 'number' ? data.total_amount : typeof data.net_amount === 'number' ? data.net_amount : null
  if (refunded === null || total === null) return true
  return refunded >= total
}
