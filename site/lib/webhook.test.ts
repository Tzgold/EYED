import { createHmac, randomBytes } from 'node:crypto'
import assert from 'node:assert/strict'
import test from 'node:test'
import { verifyPolarWebhook } from './webhook.ts'

const body = '{"type":"order.paid"}'
const id = 'msg_test'
const now = 1_800_000_000_000
const timestamp = String(Math.floor(now / 1000))

test('accepts a current Standard Webhooks secret', () => {
  const raw = randomBytes(24)
  const secret = `whsec_${raw.toString('base64')}`
  const signature = createHmac('sha256', raw).update(`${id}.${timestamp}.${body}`).digest('base64')
  const headers = new Headers({
    'webhook-id': id,
    'webhook-timestamp': timestamp,
    'webhook-signature': `v1,${signature}`,
  })
  assert.equal(verifyPolarWebhook(body, headers, secret, now), true)
  assert.equal(verifyPolarWebhook(`${body} `, headers, secret, now), false)
})

test('accepts the older Polar HMAC key', () => {
  const secret = `whsec_${randomBytes(18).toString('base64')}`
  const signature = createHmac('sha256', Buffer.from(secret, 'utf8')).update(`${id}.${timestamp}.${body}`).digest('base64')
  const headers = new Headers({
    'webhook-id': id,
    'webhook-timestamp': timestamp,
    'webhook-signature': `v1,${signature}`,
  })
  assert.equal(verifyPolarWebhook(body, headers, secret, now), true)
})

test('rejects a stale timestamp and a missing signature', () => {
  const secret = 'whsec_test'
  const headers = new Headers({
    'webhook-id': id,
    'webhook-timestamp': String(Math.floor(now / 1000) - 600),
    'webhook-signature': 'v1,aaaa',
  })
  assert.equal(verifyPolarWebhook(body, headers, secret, now), false)
  assert.equal(verifyPolarWebhook(body, new Headers(), secret, now), false)
})
