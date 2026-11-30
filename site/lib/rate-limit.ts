const hits = new Map<string, number[]>()

/** Per-instance limit. A serverless cold start gets a fresh map, which is enough to slow obvious abuse. */
export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((at) => now - at < windowMs)
  if (recent.length >= limit) {
    hits.set(key, recent)
    return false
  }
  recent.push(now)
  hits.set(key, recent)
  return true
}

export function clientKey(request: Request, bucket: string): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return `${bucket}:${forwarded || 'local'}`
}
