# ADR-003: Payments with Flouci (plans, project fee, refunds)

**Status:** Superseded on 2026-11-26 by a demo card checkout (see "Update" below). Kept for when Flouci goes live. · **Date:** 2026-11-26 · **Brief:** `docs/briefs/v3-update.md` §7 · **Docs read:** docs.flouci.com (llms.txt, generate, verify, webhooks, refund, testing)

## Update (2026-11-26): demo card payments instead of Flouci
The product owner asked to drop the Flouci step for now. Payments use a **demo card checkout** on Fekrti itself
(`/payments/checkout`, `server/src/services/cardService.js`):
- only test cards are accepted: 4242 4242 4242 4242 and 5555 5555 5555 4444 succeed, 4000 0000 0000 0002 is declined;
  any other (real-looking) number is refused with `cardNotTest`, so the form never collects real card data;
- only the card brand and last 4 digits are stored on the Payment row;
- everything else below still holds: server-computed amounts in millimes, `Payment` rows, one locked idempotent
  `finalize`, plan and project-fee effects, 50% `refund_due` rows settled by the admin.
To go live, replace `charge()` with a real gateway (Flouci, as designed below, or another) and redirect to its hosted checkout.
The webhook and mock-mode code was removed.

## Context
Owners pay for two things:
- a project fee when they submit a project
- a monthly plan: Pro 29 TND or Pro+ 59 TND (Basic is free)

Flouci covers Tunisian wallet and card payments in one hosted checkout.

## What the Flouci docs say (and where they differ from the brief)
| Topic | Flouci docs |
|---|---|
| Endpoints | `POST https://developers.flouci.com/api/v2/generate_payment`, `GET /api/v2/verify_payment/{payment_id}`, `POST /api/v2/refund_payment` |
| Auth | `Authorization: Bearer <PUBLIC_KEY>:<PRIVATE_KEY>`, HTTPS only |
| Amount | string, in **millimes** (1 TND = 1000). The minimum is not documented |
| Generate body | `amount`, `success_link`, `fail_link`, `webhook`, `webhook_version` (2 = signed POST JSON), `developer_tracking_id`, `accept_card`, `session_timeout_secs` |
| Generate result | `result.payment_id`, `result.link` |
| Success | top-level `success === true` **and** `result.status === "SUCCESS"` (other statuses: PENDING, EXPIRED, FAILURE, SYSTEM_FAILURE) |
| Webhook | `X-Flouci-Signature: t=<unix>,v1=<hex>`, where `v1 = HMAC-SHA256(PRIVATE_KEY, "<t>.<raw body>")` for v2. Retried up to 5 times, so dedupe on `event_id` |
| Refund | body `{ payment_id }` only. **No amount field, so partial refunds are not supported** |
| Redirect | the docs don't say which parameters are added to `success_link` |
| Sandbox | the "TEST APP" keys on the same host; test cards Visa 4509 2111 1111 1119 (12/26, 748) and MasterCard 5440 2127 1111 1110 (12/26, 665) |

## Decision
1. **One `Payment` row per checkout.** It holds:
   - `purpose`: plan, projectFee or refund
   - `amount` in integer millimes; it is converted to TND only for display
   - `status`: pending, success, failed, refunded, partially_refunded or refund_due
   - `providerPaymentId` and `rawVerify`

   We send `developer_tracking_id = Payment.id`. `success_link` and `fail_link` carry our own id
   (`/payments/return?pid=<Payment.id>`), because Flouci doesn't document its redirect parameters.
2. **Never trust the redirect alone.**
   - The return page calls `GET /api/payments/:id/verify`, and the server calls Flouci `verify_payment`.
   - The row becomes `success` only on `success:true` and `status:"SUCCESS"`, and only when the amount matches.
   - Only then are the effects applied, once, in a transaction: the plan changes, or the project moves to
     `submitted`.
3. **Webhook** `POST /api/payments/webhook` (version 2):
   - The signature is checked against the raw body with `crypto.timingSafeEqual`, and timestamps older than
     5 minutes are rejected. A failure returns 401.
   - The server then calls `verify_payment` again and applies the same idempotent effect.
   - The webhook is only sent when `FLOUCI_WEBHOOK_URL` is HTTPS (Railway). On localhost, the success redirect
     does the verification.
4. **Refund 50%.** Flouci refunds are full-only, so a 50% refund can't be automated. When a project is rejected,
   or reaches its funding deadline with no investment confirmed by both sides:
   - we create a `refund` Payment row with status `refund_due` and half the original amount
   - we notify the owner and write an AuditLog row
   - the admin sees **"Mark as refunded manually"** (they pay it back outside Fekrti), which sets `refunded` and
     writes an audit row

   If Flouci adds partial refunds, only `flouciService.refund()` changes.
5. **Project fee:** `fee = max(PROJECT_FEE_MIN_TND, amountNeeded × 0.01%) × (1 − plan discount)`.
   - The minimum is 25 TND and is configurable.
   - The plan discount is 10%, 20% or 30%.
   - The Launch pad review step shows the full calculation.
   - Publishing is blocked until the fee payment is `success`.
6. **Funding window:** `fundingDeadline = publishedAt + FUNDING_WINDOW_DAYS` (90 by default). A daily job marks
   overdue unfunded projects as `unfunded` and creates the `refund_due` row.
7. **Mock mode.** `FLOUCI_MODE=mock` (the default until real keys exist) replaces generate and verify with a local
   fake checkout page, `/payments/mock-checkout`, which has Pay and Cancel buttons. Every journey can be tested
   without keys. `FLOUCI_MODE=live` uses the real API with the keys from `server/.env`, sandbox keys first.
8. **Keys** live only in `server/.env`: `FLOUCI_PUBLIC_KEY`, `FLOUCI_PRIVATE_KEY`, `FLOUCI_SUCCESS_URL`,
   `FLOUCI_FAIL_URL`, `FLOUCI_WEBHOOK_URL`. No key ever reaches the client bundle.

## Consequences
- Plans and fees can't be faked from the browser. Every money event is in Payment and AuditLog.
- The 50% refunds are manual until Flouci supports partial refunds.
- `ponytail:` Plans are paid as one month per checkout, with no automatic renewal. Flouci has recurring payments;
  adopt them when the business wants auto-renewal.
