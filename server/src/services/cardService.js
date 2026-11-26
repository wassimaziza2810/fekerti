// Demo card payments (replaces Flouci for now — ADR-003). No real money moves and no card data is stored:
// only test card numbers are accepted, and only the brand + last 4 digits are kept on the Payment row.
// ponytail: dummy provider; plug a real gateway (Flouci, Konnect, Stripe…) behind charge() when payments go live.

/** Test cards: the outcome is decided by the number, like a gateway sandbox. */
export const TEST_CARDS = {
  '4242424242424242': { brand: 'visa', outcome: 'success' },
  '5555555555554444': { brand: 'mastercard', outcome: 'success' },
  '4000000000000002': { brand: 'visa', outcome: 'declined' },
}

const luhn = (digits) => {
  let sum = 0
  for (let i = 0; i < digits.length; i += 1) {
    let d = Number(digits[digits.length - 1 - i])
    if (i % 2) d = d * 2 > 9 ? d * 2 - 9 : d * 2
    sum += d
  }
  return sum % 10 === 0
}

/**
 * Validate a demo card and decide the outcome. Returns { ok, fields? , state?, card? }.
 * Real-looking card numbers are refused (CARD_NOT_TEST): this form must never collect real card data.
 */
export function charge({ number, expiry, cvc, name }, now = new Date()) {
  const digits = String(number || '').replace(/\s|-/g, '')
  const fields = {}
  if (!/^\d{16}$/.test(digits) || !luhn(digits)) fields.number = 'cardNumber'
  else if (!TEST_CARDS[digits]) fields.number = 'cardNotTest'
  const m = /^(\d{2})\s*\/\s*(\d{2})$/.exec(String(expiry || ''))
  const month = m && Number(m[1])
  const endOfMonth = m && new Date(2000 + Number(m[2]), month, 0, 23, 59, 59)
  if (!m || month < 1 || month > 12) fields.expiry = 'cardExpiry'
  else if (endOfMonth < now) fields.expiry = 'cardExpired'
  if (!/^\d{3}$/.test(String(cvc || ''))) fields.cvc = 'cardCvc'
  if (String(name || '').trim().length < 2) fields.name = 'required'
  if (Object.keys(fields).length) return { ok: false, fields }
  const card = TEST_CARDS[digits]
  return { ok: true, state: card.outcome === 'success' ? 'success' : 'failed', card: { brand: card.brand, last4: digits.slice(-4) } }
}
