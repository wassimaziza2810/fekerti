# Page override: payments (fee step, plan checkout, return page, history)

> Overrides `../MASTER.md` for the payment screens. Written by hand from MASTER + the v3 brief §7.

## Job
Make money moments **calm and exact**. The owner must see what they pay, why they pay it, and what happens if no
investor funds the project, before they leave for Flouci.

## Fee breakdown (Launch pad review step, pricing page)
A receipt-style panel: a white glass card with `tabular-nums`, labels at the start and amounts at the end. Its rows:
1. Amount asked → `150 000 TND`
2. Fee 0.01% (minimum 25 TND) → `25,000 TND`
3. Plan discount (Pro −20%) → `−5,000 TND`, in emerald
4. Divider, then **To pay**, bold and one size up → `20,000 TND`

Under the panel, a quiet `ink-600` line with a RotateCcw icon: "If no investor funds the project within 90 days, or
if it is rejected, 50% of this fee is refunded." Then the primary button "Pay with Flouci" (`btn-owner`), with a small
line underneath: "Card or Flouci wallet. Secure payment on Flouci."

## Return page (`/payments/return`)
Exactly three states, one at a time:
- **Verifying:** a spinner and "Checking your payment with Flouci…"
- **Success:** an emerald check that draws once (240ms) and what changed ("Your project is in review", "You are now on Pro")
- **Failed or cancelled:** a terracotta notice, the reason, "Try again" and "Back"

The page never shows success before the server confirms the payment.

## Mock checkout (`/payments/mock-checkout`, dev only)
A visible sandbox stripe ("Test mode — no real money") in gold. It shows the amount and two buttons, Pay and
Cancel, with the same receipt panel.

## Payment history (Settings)
A table on md and up, stacked cards on mobile. Columns: date, purpose (plan name or project), amount, status. The
status chips are:
- success: emerald
- pending: ink
- failed: terracotta
- refund_due: gold, "Refund in progress"
- refunded: navy

## Rules
Amounts use `formatTND` with Western digits, and three decimals when there are millimes. In Arabic, the payment and
legal terms are written in Modern Standard Arabic. A payment screen has no glass tilt and no decorative motion.
