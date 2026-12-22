import assert from 'node:assert/strict'
import test from 'node:test'
import { activateGumroadLicense, validateGumroadLicense } from './gumroad.ts'

const productId = 'prod_eyed'
const key = '85DB562A-C11D4B06-A2335A6B-8C079166'

function purchase(overrides: Record<string, unknown> = {}) {
  return {
    success: true,
    uses: 1,
    purchase: {
      product_id: productId,
      refunded: false,
      disputed: false,
      dispute_won: false,
      chargebacked: false,
      ...overrides,
    },
  }
}

test('validate accepts a paid key and does not count another use', async () => {
  const calls: string[] = []
  const result = await validateGumroadLicense(productId, key, async (_url, init) => {
    calls.push(String(init?.body))
    return Response.json(purchase())
  })
  assert.deepEqual(result, { ok: true, activationId: null })
  assert.equal(calls.length, 1)
  assert.match(calls[0] ?? '', /increment_uses_count=false/)
})

test('validate locks a refunded or disputed key', async () => {
  const refunded = await validateGumroadLicense(productId, key, async () => Response.json(purchase({ refunded: true })))
  const disputed = await validateGumroadLicense(productId, key, async () => Response.json(purchase({ disputed: true })))
  assert.deepEqual(refunded, { ok: false, error: 'revoked' })
  assert.deepEqual(disputed, { ok: false, error: 'revoked' })
})

test('validate rejects a key Gumroad does not recognize', async () => {
  const result = await validateGumroadLicense(productId, key, async () => new Response('missing', { status: 404 }))
  assert.deepEqual(result, { ok: false, error: 'invalid' })
})

test('activate refuses a fourth install before counting another use', async () => {
  const calls: string[] = []
  const result = await activateGumroadLicense(productId, key, 3, async (_url, init) => {
    calls.push(String(init?.body))
    return Response.json({ ...purchase(), uses: 3 })
  })
  assert.equal(calls.length, 1)
  assert.match(calls[0] ?? '', /increment_uses_count=false/)
  assert.deepEqual(result, { ok: false, error: 'limit' })
})

test('activate counts one use when the key is under the install limit', async () => {
  const calls: string[] = []
  const result = await activateGumroadLicense(productId, key, 3, async (_url, init) => {
    const body = String(init?.body)
    calls.push(body)
    const uses = body.includes('increment_uses_count=true') ? 1 : 0
    return Response.json({ ...purchase(), uses })
  })
  assert.equal(calls.length, 2)
  assert.match(calls[1] ?? '', /increment_uses_count=true/)
  assert.deepEqual(result, { ok: true, activationId: null })
})
