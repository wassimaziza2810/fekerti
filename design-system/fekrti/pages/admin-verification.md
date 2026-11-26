# Page override: admin Verification Room (`/admin/verifications`)

> Overrides `../MASTER.md` for this page only. Written by hand from MASTER + the v3 brief §4 (the ui-ux-pro-max search
> database is not shipped with this install, so this is not a database match).

## Job
An admin clears a queue of identity, company, project and rating cases quickly and without mistakes. The page must
help them **compare** (ID vs account, manager vs ID holder, RNE vs matricule) and **decide** with a clear trail.

## World
The admin world uses an `ink-50` page with white panels. It is denser than the Atelier and quieter than the Radar.
It has no ambient orbs and no 3D tilt: the documents are the content, and motion would get in the way. The glass
surfaces stay, at their default strength.

## Layout
- **Queue (list):** tabs Owners · Investors · Projects · Ratings · RNE conflicts, each with its count.
  - A search field sits on the same row.
  - Rows show: name, email, plan badge, RNE chip, and an age chip at the end.
  - Rows are sorted oldest first; Pro and Pro+ come first among rows of the same age bucket.
- **Review (split view, lg and up):**
  - Viewer, 7 of 12 columns: dark `navy-950` stage, sticky.
  - Checklist, 5 of 12 columns: scrolls.
  - On mobile, the viewer is stacked above the checklist and collapsible to 40vh.
- **Decision bar:** sticky at the bottom of the checklist column. Approve (`btn-invest`), Request changes (`btn-outline`),
  Reject (terracotta outline, opens a modal with a required reason).

## Components
- **Age chip:**
  - under 48h: `ink-100` / `ink-700`
  - 48–96h: `gold-100` / `gold-800` with a Clock icon
  - over 96h: `terracotta-100` / `terracotta-800` with an AlertTriangle icon

  The text says the age ("3 j"). Color is never the only signal.
- **RNE status chip:**
  - `not_checked`: ink, CircleDashed icon
  - `verified`: emerald, BadgeCheck icon
  - `mismatch`: gold, AlertTriangle icon
  - `not_found` and `struck_off`: terracotta, XCircle icon

  Each chip has an icon and a label.
- **Document viewer:**
  - zoom −/+ and fit, rotate 90°, tabs for CIN front, CIN back and passport
  - a diagonal repeating watermark "Fekrti · admin · <date>" at 12% white, `pointer-events-none`, `select-none`
  - `onContextMenu` and `draggable=false` are disabled (only as a discouragement); no download button
  - the PDF renders in an `<iframe>` with the same overlay
- **Checklist line:** the label, the two values side by side when it's a comparison (ID name vs account name), then a
  segmented control ✓ OK / ✗ Problem / ? Unclear (44px, `role="radiogroup"`), and an optional note that expands
  when the line is Problem or Unclear.
- **History:** a vertical timeline of AuditLog rows (who, what, when), with the newest first.

## Motion
150–200ms on tab and segment changes only. The case opens without a slide.

## Accessibility
The viewer controls have `aria-label`s. The watermark is `aria-hidden`. Keyboard: `1`/`2`/`3` set OK/Problem/Unclear
on the focused line, and the decision buttons are reachable in tab order. Contrast is at least 4.5:1 on every chip.
