export type PolarConfig = {
  token: string
  organizationId: string
  productId: string
  benefitId: string
  webhookSecret: string | null
  api: string
  siteUrl: string
  server: 'sandbox' | 'production'
}

export function polarConfig(): PolarConfig | null {
  const token = process.env.POLAR_ACCESS_TOKEN?.trim()
  const organizationId = process.env.POLAR_ORGANIZATION_ID?.trim()
  const productId = process.env.POLAR_PRODUCT_ID?.trim()
  const benefitId = process.env.POLAR_BENEFIT_ID?.trim()
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, '')
  const server = process.env.POLAR_SERVER?.trim()
  if (!token || !organizationId || !productId || !benefitId || !siteUrl) return null
  if (server !== 'sandbox' && server !== 'production') return null
  return {
    token,
    organizationId,
    productId,
    benefitId,
    webhookSecret: process.env.POLAR_WEBHOOK_SECRET?.trim() || null,
    api: server === 'production' ? 'https://api.polar.sh' : 'https://sandbox-api.polar.sh',
    siteUrl,
    server,
  }
}

export function publicSite() {
  return {
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, '') || '',
    storeUrl: process.env.NEXT_PUBLIC_CHROME_WEB_STORE_URL?.trim() || '',
    supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() || '',
  }
}

export function gumroadProductId(): string | null {
  const productId = process.env.GUMROAD_PRODUCT_ID?.trim()
  return productId || null
}

export function gumroadCheckoutUrl(): string | null {
  const raw = process.env.GUMROAD_CHECKOUT_URL?.trim()
  if (!raw) return null
  try {
    const url = new URL(raw)
    if (url.protocol !== 'https:') return null
    if (url.hostname !== 'gumroad.com' && !url.hostname.endsWith('.gumroad.com')) return null
    url.searchParams.set('wanted', 'true')
    return url.toString()
  } catch {
    return null
  }
}
