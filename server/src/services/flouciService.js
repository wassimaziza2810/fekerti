// Flouci Payment API v2 (docs.flouci.com, read 2026-11-26) + a local mock for development without keys.
//   FLOUCI_MODE=live -> real API with FLOUCI_PUBLIC_KEY / FLOUCI_PRIVATE_KEY (sandbox "TEST APP" keys first)
//   FLOUCI_MODE=mock -> fake checkout page in the client; the result is stored on the Payment row (dev only)
import crypto from 'node:crypto'

const API = 'https://developers.flouci.com/api/v2'
export const mode = () => (process.env.FLOUCI_MODE === 'live' ? 'live' : 'mock')
const clientUrl = () => (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',')[0].replace(/\/$/, '')
const auth = () => ({ Authorization: `Bearer ${process.env.FLOUCI_PUBLIC_KEY}:${process.env.FLOUCI_PRIVATE_KEY}` })

/** Our own payment id rides on the return URLs: Flouci does not document which parameters it appends. */
export const returnUrls = (paymentId) => ({
  success: `${process.env.FLOUCI_SUCCESS_URL || `${clientUrl()}/payments/return`}?pid=${paymentId}`,
  fail: `${process.env.FLOUCI_FAIL_URL || `${clientUrl()}/payments/return`}?pid=${paymentId}&result=fail`,
})

/** Create a checkout. Returns { providerPaymentId, link }. */
export async function generate(payment) {
  const urls = returnUrls(payment.id)
  if (mode() === 'mock') return { providerPaymentId: `mock_${crypto.randomBytes(8).toString('hex')}`, link: `${clientUrl()}/payments/mock-checkout?pid=${payment.id}` }
  const res = await fetch(`${API}/generate_payment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...auth() },
    body: JSON.stringify({
      amount: String(payment.amount), // millimes
      success_link: urls.success,
      fail_link: urls.fail,
      ...(process.env.FLOUCI_WEBHOOK_URL?.startsWith('https://') && { webhook: process.env.FLOUCI_WEBHOOK_URL, webhook_version: 2 }),
      developer_tracking_id: String(payment.id),
      accept_card: true,
      session_timeout_secs: 1200,
    }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || !data.result?.payment_id || !data.result?.link) throw Object.assign(new Error('Flouci generate failed'), { code: 'PAYMENT_PROVIDER_ERROR', detail: data })
  return { providerPaymentId: data.result.payment_id, link: data.result.link }
}

/** Server-side check. { state: 'success' | 'pending' | 'failed', amount, raw }. Success only on success:true + status SUCCESS. */
export async function verify(payment) {
  if (mode() === 'mock') {
    const outcome = payment.rawVerify?.mock
    return { state: outcome === 'success' ? 'success' : outcome === 'cancel' ? 'failed' : 'pending', amount: payment.amount, raw: { mock: outcome || null } }
  }
  const res = await fetch(`${API}/verify_payment/${encodeURIComponent(payment.providerPaymentId)}`, { headers: auth() })
  const raw = await res.json().catch(() => ({}))
  const status = raw.result?.status
  const state = raw.success === true && status === 'SUCCESS' ? 'success' : ['PENDING', 'PREAUTH_SUCCESS'].includes(status) ? 'pending' : status ? 'failed' : 'pending'
  return { state, amount: Number(raw.result?.amount), raw }
}

/**
 * Webhook v2 signature: X-Flouci-Signature: t=<unix>,v1=<hex HMAC-SHA256(private key, "<t>.<raw body>")>.
 * Constant-time compare, and timestamps older than 5 minutes are refused.
 */
export function validSignature(header, rawBody, now = Date.now()) {
  const key = process.env.FLOUCI_PRIVATE_KEY
  if (!key || !header || !Buffer.isBuffer(rawBody)) return false
  const parts = Object.fromEntries(String(header).split(',').map((p) => p.trim().split('=')))
  const t = Number(parts.t)
  if (!t || !/^[a-f0-9]{64}$/i.test(parts.v1 || '') || Math.abs(now / 1000 - t) > 300) return false
  const expected = crypto.createHmac('sha256', key).update(`${t}.`).update(rawBody).digest()
  const given = Buffer.from(parts.v1, 'hex')
  return given.length === expected.length && crypto.timingSafeEqual(given, expected)
}

// Refunds: Flouci's refund_payment takes only { payment_id } (full refunds, no amount), so the 50% refund rule
// cannot be automated: see services/refunds.js (refund_due rows the admin settles by hand). ADR-003.
