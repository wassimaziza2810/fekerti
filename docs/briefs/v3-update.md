# Claude Code Prompt v3 (UPDATE): Fekrti trust, verification and payments

> Paste this into Claude Code, opened in the existing project folder `touzi tiki`.
> This is a **change request on top of the app you already built** from v2. Keep everything that works.
> Only change what this brief asks for.

---

## 0. Before anything: skills, plugins and workflow

### 0.1 Inventory (report back as a table, then wait)
1. Run `/plugin`, `/mcp`, and list `~/.claude/skills/`, `.claude/skills/` and `~/.agents/skills/`.
2. Confirm that these are available, and use them where listed:

| Skill / plugin / command | Use it for |
|---|---|
| `engineering:architecture` | Write **ADR-002** (moving the data to MySQL, and file storage) and **ADR-003** (payments with Flouci) in `docs/` |
| `engineering:system-design` | The new models, relations, endpoints, and the verification state machine (Section 3) |
| `engineering:testing-strategy` and `engineering:debug` | API tests for verification, uniqueness, payments and refunds; fixing failures |
| `engineering:code-review` and **`/ponytail-review`** | After every phase |
| **`/security-review`** (built-in Claude Code command, if present) | File uploads, admin-only file access, payment webhooks, authorization checks. **Required** before Phase 6 is done |
| `engineering:deploy-checklist` and `engineering:documentation` | Update `docs/DEPLOY_CHECKLIST.md` (Railway volume, Flouci keys, webhook) and the README |
| `ui-ux-pro-max` | Read `design-system/fekrti/MASTER.md` first. Create page overrides with `--page "admin-verification"` and `--page "payments"`. Do **not** use `--force` on MASTER |
| `frontend-design` and `design-taste-frontend` | The admin Verification Room and the payment screens must match the existing quality |
| `design:ux-copy` | All new text in FR, EN and AR (Derja in the interface, Modern Standard Arabic for legal, RNE and payment terms) |
| `design:accessibility-review` and `design:design-critique` | New screens, in Phase 7 |
| `dataviz` | The admin **Insights** page (Section 8) |
| `webapp-testing` or a Playwright MCP | Walk through every new journey in the browser at 375px and 1280px, in FR and AR |
| `find-skills` | Search for skills on: Flouci or payment webhooks, secure file upload with multer, Sequelize migrations. **Suggest them to me; install nothing without my OK** |
| **ponytail** | Stay on `/ponytail lite`. Keep the code simple, but **never cut scope from this brief**. Mark shortcuts with `ponytail:` comments |

3. Then go into **Plan Mode**, show the plan (phases in Section 10), and **wait for my approval**.
4. Keep a task list (TodoWrite). Use the `Explore` subagent to map the existing services before changing them.
5. **Stop after each phase** with a short summary and wait for "continue".

### 0.2 Housekeeping (blind spot #17)
- Update `docs/BUILD_CONTRACT.md` and `CLAUDE.md` so they point to the v2 brief and to this v3 update. They should no longer point to the v1 prompt in Downloads.
- Add the new rules from this brief to `CLAUDE.md`:
  - file privacy
  - the verification gates
  - the payment rules
  - "migrations, not `sync()`"

---

## 1. What changes, in one view

| # | Change | Section |
|---|---|---|
| 1 | Owners must have their **ID checked by the admin** before they appear publicly as project owners | 3, 4 |
| 2 | **RNE check** using the Tunisian method, with a result status shown in the admin dashboard | 5 |
| 3 | **Move all dummy/localStorage data to MySQL** (projects, interests, messages, ratings, reports, notifications), with migrations | 2 |
| 4 | **ID files are visible only in the admin dashboard**, nowhere else | 6 |
| 6 | The **Verified badge appears only after admin verification**. It is no longer a plan benefit | 4 |
| 7 | **Flouci payments (wallet and card)** for plans and project fees | 7 |
| 8 | **Investors are verified too**: ID and company details | 3, 4 |
| 9 | A rating **requires a comment**, and the admin moderates ratings | 4 |
| 10 | **Project fee = 0.01% of the amount asked**, with a **50% refund if no investor funds it** | 7 |
| 11 | **An RNE number can't be used twice**: a second user is blocked | 5 |
| 12 | The admin **Verification Room**, with a full checklist | 4 |
| 13 | Email is checked by **format only** (no confirmation email) | 9 |
| 14 | Users can **download their data and delete their account** | 9 |
| 15 | Keep **one admin** account (the seeded one) | — |
| 16 | **Easy built-in market insights** | 8 |
| 17 | Fix the docs pointers | 0.2 |

**Not in this update:** blind spot #5 (the legal/crowdfunding wording). Don't touch it now.

---

## 2. Data: move everything to MySQL (#3)

- Switch from `sequelize.sync()` to **sequelize-cli migrations**: one migration per table, plus a migration for the existing `users` table that doesn't lose data.
- **New models:**

| Model | Key fields |
|---|---|
| `Project` | All current project fields, plus `ownerId` (FK to users), `status` (Section 3.2), `rne`, `amountNeeded`, `fundingDeadline`, `publishedAt` |
| `Company` | `ownerUserId`, `legalName` (*raison sociale*), `legalForm` (SARL, SUARL, SA, SNC, sole proprietorship, other), `rne` (**unique**), `matriculeFiscal`, `address`, `governorate`, `creationDate`, `managerName`, `activity`, `rneStatus`, `rneNote`, `rneCheckedAt`, `rneCheckedBy` |
| `IdentityDocument` | `userId`, `type` (cin / passport), `documentNumber`, `fullNameOnId`, `birthDate`, `expiryDate` (passport), `files` (private storage keys), `status`, `reviewedBy`, `reviewedAt`, `purgeAfter` |
| `Verification` | One record per review case: `subjectType` (owner / investor / project / rating), `subjectId`, `status`, `checklist` (JSON), `decisionNote`, `requestedChanges` (JSON list of fields), `decidedBy`, `decidedAt` |
| `InvestorProfile` | `userId`, `kind` (individual / company), `companyId?`, `ticketMin`, `ticketMax`, `sectors`, `regions`, `bio` |
| `Interest`, `Conversation`, `Message` | Same shapes the services already return |
| `Rating` | `projectId`, `investorId`, `stars`, `comment` (**required**), `status` (pending / approved / rejected), `moderatedBy`, `moderatedAt`. **Unique (projectId, investorId)** |
| `Like`, `Report`, `Notification` | Same shapes as today |
| `Investment` | `projectId`, `investorId`, `amount`, `date`, `confirmedByOwner`, `confirmedByInvestor` (the funding is recorded only when **both** confirm) |
| `Payment` | `userId`, `purpose` (plan / projectFee / refund), `amount` (millimes), `currency` TND, `provider` flouci, `providerPaymentId`, `status` (pending / success / failed / refunded / partially_refunded), `projectId?`, `plan?`, `rawVerify` (JSON) |
| `AuditLog` | `actorId`, `action`, `subjectType`, `subjectId`, `meta` (JSON), `at`. **Append only.** Every admin decision, file view, RNE status change, payment and refund writes a row |
| `Event` | Product analytics (Section 8) |

- **Seed:** move the 54 dummy projects, 16 investors, ratings, conversations and notifications into the seed script as DB rows. Dummy investors become investor users with `InvestorProfile` rows. Seeded demo users and companies start **verified**, so the demo still looks full.
- **Services keep the same function signatures.** Only their insides change, from localStorage to API calls through `services/api.js`. Pages should need few or no edits.
- localStorage keeps **only** the launch draft (without any files) and UI preferences.

---

## 3. Verification rules (#1, #8)

### 3.1 Who can do what

| Status of the user | Owner can… | Investor can… |
|---|---|---|
| **Unverified** (just signed up) | Edit the profile, fill the Launch pad, pay the fee, submit | Browse the Radar, the Top lists and public project cards |
| **Pending review** | See a progress timeline. Projects stay **hidden from the public** | Same as unverified |
| **Changes requested** | Fix **only** the fields the admin flagged, then resubmit | Same |
| **Verified** | Projects can be published. The owner is shown publicly as the project owner, with the **Verified badge** | Express interest, message, rate, see documents after the owner accepts, record investments |
| **Rejected** | See the reason. They may start a new submission | Same |

- An owner's project is public only when **the owner is verified and the project is approved**. Both conditions are needed.
- **Investor verification** asks for an ID (CIN or passport). If `kind = company`, it also asks for the company details and RNE, the same as for owners.

### 3.2 Project status machine
`draft → submitted (fee paid) → in_review → changes_requested ↺ → approved (public) | rejected`
- Publishing is blocked until the project fee payment is `success`.
- Every transition writes an `AuditLog` row and a `Notification` to the owner.

---

## 4. The admin "Verification Room" (#12, #6, #9)

New area at **`/admin/verifications`**, which replaces the project list as the admin's main work page. The navbar shows a badge with the number of pending items.

### 4.1 Queue
- **Tabs:**
  - Owners (ID + company)
  - Investors
  - Projects
  - Ratings
  - **RNE conflicts** (Section 5.3)
- Oldest first, with an age chip that turns amber after 48h and red after 96h.
- Search by name, email or RNE.

### 4.2 Review screen (split view)
- **Left side: document viewer.**
  - Zoom, rotate, and switch between CIN front, CIN back and passport.
  - A diagonal watermark "Fekrti · admin · <date>" drawn over the image in the viewer.
  - No download button. Right-click save is disabled (only as a discouragement, not real security).
  - Opening a file writes an `AuditLog` row.
- **Right side: checklist.** Each line is ✓ OK / ✗ Problem / ? Unclear, with an optional note.
  - **Identity:**
    - document type
    - CIN number (8 digits) or passport number
    - full name on the ID **matches** the account name (show both side by side)
    - date of birth, adult (18+)
    - expiry date not passed (passport)
    - photo readable and not edited
  - **Company ("firm details"):**
    - legal name and legal form
    - address and governorate
    - creation date
    - **manager name matches the ID holder**
    - matricule fiscal is consistent: its **first 8 characters = the RNE identifier**
    - activity matches the project sector
  - **RNE:**
    - format ✓
    - unique ✓
    - **RNE status** set by the admin (Section 5.2)
  - **Payment:** the project fee is `success` (show the Flouci payment id and the amount).
  - **Project content:** complete, not misleading, allowed sector, logo fine.
- **Decision bar:**
  - **Approve**
  - **Request changes**: choose the checklist lines that failed, plus a note. The owner sees exactly those fields, highlighted, in their Atelier.
  - **Reject**: a reason is required. Apply the refund rule from 7.3.
- **History:** a timeline of every past decision on this case, from `AuditLog`.

### 4.3 Verified badge (#6)
- Remove "Verified" as a **plan benefit** everywhere: the plan cards, the pricing page and the translations.
- Pro and Pro+ get **"priority review"** instead: the queue shows them first among items of the same age.
- The `isVerified` badge appears **only** after the admin approves the identity check.

### 4.4 Rating moderation (#9)
- Rating needs stars **and** a comment of at least 20 characters, in a modal.
- New ratings are `pending` and are only visible to their author, labeled "awaiting review".
- In the Ratings tab, the admin approves or rejects (with a reason). Only **approved** ratings count in averages, rankings and the owner's "ratings received".
- Only **verified** investors can rate, and only once per project (they can edit; an edit goes back to `pending`).

---

## 5. RNE: the Tunisian check (#2, #11)

### 5.1 Automatic checks (at once, client and server)
- **Format:** the RNE *identifiant unique* is **7 digits + 1 control letter**, for example `0000120H`. It is the first 8 characters of the *matricule fiscal*. The control letter is never I, O or U.
- **Consistency:** if a matricule fiscal is given, its first 8 characters must equal the RNE.
- **Uniqueness:** see 5.3.

### 5.2 Official check (done by the admin) and its status
There is no public RNE API today. Checking is a manual step on the official site:
- **"Copy RNE"** and **"Open RNE site"** buttons, linking to `https://www.registre-entreprises.tn/rne-public/#/`.
- The admin searches the identifier there and compares the result with the company details.
- The admin then sets the **RNE status**, shown as a colored chip in the queue and on the review screen:

| Status | Meaning |
|---|---|
| `not_checked` (grey) | Default |
| `verified` (emerald) | Found on the RNE, and the company details match |
| `mismatch` (amber) | Found, but the name, legal form or manager differ |
| `not_found` (red) | Not found on the RNE |
| `struck_off` (red) | The company is listed as closed (*radiée*) |

- Save `rneNote`, `rneCheckedAt` and `rneCheckedBy`.
- Create `server/src/services/rneService.js` with `lookup(rne)` returning `{ status: 'unavailable' }`, and keep the comment:

  ```
  // TODO RNE: real verification against the Registre National des Entreprises API is coming soon
  ```

  When an API exists, only this file changes.

### 5.3 One RNE, one company (#11)
- `Company.rne` has a **unique index** in the database.
- **Live check while typing:** `GET /api/companies/rne-available?rne=…` returns `{ available: boolean }` and nothing else (it must not reveal who owns it).
- If the RNE is taken, **block the submission** with a clear message in 3 languages, along the lines of: "This RNE number is already registered on Fekrti. If you think this is a mistake, contact us."
- Record the attempt as an **RNE conflict**, visible to the admin in its own tab, with both accounts side by side.
- The server enforces it as well (it returns `RNE_TAKEN`), so it can't be bypassed.

---

## 6. ID files: admin eyes only (#4)

- Upload with **multer**:
  - accept **JPEG, PNG and PDF**, checked by the file's real content (magic bytes), not just its extension
  - maximum **5 MB** per file
  - random file names
  - strip image metadata (EXIF) where possible
- Store files **outside any public folder**, in `server/storage/private/…`.
  - On **Railway**, mount a **Volume** on that path; otherwise the files are lost on every redeploy. Add this to the deploy checklist.
  - Put a `storage` driver behind one interface (`local` today, `s3`/`cloudinary` later).
- Files are served **only** by `GET /api/admin/files/:id`:
  - admin JWT required
  - `Cache-Control: no-store`, `Content-Disposition: inline`
  - every view writes an `AuditLog` row
- ID files are **never** included in any non-admin API response, page, export, notification or email. The owner or investor only sees "Document received ✓" and the review status.
- Project **logos are public** and go through a separate public endpoint.
- **Retention:**
  - ID files get `purgeAfter = decision date + 30 days` (configurable in `.env`)
  - a daily job deletes expired files and keeps only the review result
  - document this on the privacy page

---

## 7. Payments with Flouci (#7, #10)

### 7.1 Integration
- Use the **Flouci Payment API**:
  - `POST https://developers.flouci.com/api/v2/generate_payment` returns a payment link; redirect the user there
  - `GET /api/v2/verify_payment/{payment_id}` confirms the payment
  - authentication header: `Authorization: Bearer <PUBLIC_KEY>:<PRIVATE_KEY>`
  - card payments go through the same Flouci checkout
- Keys go **only** in `server/.env`: `FLOUCI_PUBLIC_KEY`, `FLOUCI_PRIVATE_KEY`, `FLOUCI_SUCCESS_URL`, `FLOUCI_FAIL_URL`, `FLOUCI_WEBHOOK_URL`. Use **sandbox keys** for development. Never expose any key to the client.
- A payment is marked `success` **only** after a server-side `verify_payment` returns `success: true` and `status: "SUCCESS"`. Never trust the redirect URL alone.
- **Webhook:**
  - verify the `X-Flouci-Signature` header, then call `verify_payment` again
  - webhooks only work on HTTPS (Railway); on localhost, verify on the success redirect instead
- **Refunds:** use Flouci's **Refund Payment** endpoint. Check in the docs whether a **partial** refund is supported.
  - If it is: refund 50% automatically.
  - If it isn't: record a `refund_due` row and show the admin a "Mark as refunded manually" action.
- **Check the amount unit in the Flouci docs** (the examples suggest millimes). Store amounts as integer millimes, and convert only for display.
- Use `developer_tracking_id = our Payment.id` so payments can be matched.
- Read the Flouci docs (`https://docs.flouci.com/llms.txt`) before coding, and follow them over this brief if they differ.

### 7.2 Plans (#7)
- Basic stays **free**. Pro and Pro+ are paid through Flouci.
  - Prices are constants in `planService` and on the server, **set to placeholders**. Ask me for the real monthly prices in Plan Mode.
- The plan changes **only after** a verified successful payment. Remove "plan change applies immediately".
- Settings shows the payment history: date, plan, amount and status.

### 7.3 Project fee and refund (#10)
- **Project fee = 0.01% of the amount the owner asks to raise.**
  - The plan discount applies on top (−10%, −20%, −30%).
  - Add a configurable **minimum fee**: Flouci has transaction minimums, and 0.01% of small amounts is only a few millimes.
  - Show the calculation clearly on the Launch pad review step:

    amount asked × 0.01% − plan discount = fee to pay

- The fee is paid **at submission**. The project can't enter review until it is paid.
- **50% refund if no investor funds the project:**
  - Every approved project has a **funding window**: `fundingDeadline` = publish date + 90 days (configurable).
  - "Funded" means at least one `Investment` confirmed by **both** owner and investor.
  - When the deadline passes with no confirmed investment, a daily job marks the project `unfunded` and **refunds 50% of the fee** through Flouci, or creates a `refund_due` row (see 7.1).
  - The owner gets a notification and an `AuditLog` row is written.
  - **If the admin rejects** a project: refund 50% of the fee in the same way.
- Explain the rule on the pricing page and in the Launch pad, in all 3 languages.

---

## 8. Easy market insights (#16)

- Add an **`Event`** table and a tiny `track(name, props)` helper on the server. Log only key moments:
  - `signup` (role, governorate)
  - `project_submitted`, `project_approved`
  - `interest_sent`, `interest_accepted`
  - `investment_confirmed`
  - `payment_success` (purpose)
  - `rating_submitted`
- Add **one optional question at sign-up**: "How did you hear about Fekrti?" (social media, friend, university, event, search, other).
- New **`/admin/insights`** page (follow the `dataviz` skill):
  - signups per week by role
  - projects by sector and by governorate (a bar chart; no map needed)
  - funnel: submitted → approved → interest → accepted → funded
  - top sectors investors express interest in
  - where users heard about Fekrti
  - average review time
  - revenue from fees and plans
- One click exports each chart's data as CSV.

---

## 9. Account and email (#13, #14)

- **Email:** format validation only, as today. No confirmation email.
- **Settings → "My data":**
  - **Download my data**: a JSON file of everything about the user, **except** the ID files themselves (only their review status).
  - **Delete my account**:
    - confirmation by typing the email
    - soft-delete, then anonymize after 30 days
    - delete ID files at once
    - unpublish the user's projects
    - close open conversations with a notice
    - keep payment and audit records, anonymized, because accounting requires them
- The admin account can't be deleted. Keep the **single seeded admin**.

---

## 10. Phases (stop after each one)

1. **Inventory, plan, ADR-002 and ADR-003, docs fixes** (Sections 0 and 0.2).
2. **Migrations and models, then move the seed data into the database. Services switch to the API with the same signatures.** All existing pages must still work.
3. **Uploads and private storage** (Section 6), **RNE rules** (Section 5), and the new Launch pad fields for company details.
4. **Verification state machine and gates** (Section 3), investor verification, the owner's verification timeline in the Atelier, and the new badge rules.
5. **Admin Verification Room** (Section 4), including RNE conflicts and rating moderation.
6. **Flouci payments** (Section 7): plans, project fee, webhook, refunds, the daily jobs. **Run `/security-review`.**
7. **Insights** (Section 8), **My data and account deletion** (Section 9), polish: accessibility, design critique, `design-taste-frontend`, all 3 languages.
8. **Proof:**
   - Thunder Client collection updated for every new endpoint
   - browser walkthrough of every journey in Section 11
   - `npm --prefix client run build` passes
   - `/ponytail-debt`, with the README "Known shortcuts" table updated
   - deploy checklist updated (Railway volume, Flouci keys, webhook URL)

---

## 11. Journeys that must work end to end

1. A new owner signs up, fills the Launch pad (ID, company, RNE, project), **pays the fee in the Flouci sandbox**, submits, and sees **Pending review**. The project is **not** visible to investors.
2. The admin opens the Verification Room, views the ID (watermarked, logged), checks the RNE on the official site, sets the status to `verified`, ticks the checklist and **requests changes** on the address. The owner sees only that field highlighted, fixes it and resubmits. The admin **approves**. The badge appears and the project goes public.
3. A second owner types the **same RNE** and is **blocked**. The conflict appears in the admin's RNE conflicts tab.
4. A new investor signs up, can browse, but **can't express interest** until the admin verifies their ID.
5. A verified investor rates a project with a comment. It shows "awaiting review". The admin approves it, and only then does the average change.
6. An owner upgrades to Pro through Flouci. The plan changes **only after** the payment is verified.
7. A project reaches its deadline with no confirmed investment. The 50% refund runs (or `refund_due` appears for the admin), and the owner is notified.
8. A user downloads their data (no ID files inside) and deletes their account.
9. An ID file URL opened without an admin token returns **403**.

## 12. Definition of done
- [ ] No business data is left in localStorage (only the draft and UI preferences). Everything is visible from any browser.
- [ ] ID files can only be opened in the admin Verification Room. Every view is in the audit log. Files are purged after 30 days.
- [ ] RNE: format, consistency, unique index, live availability check, admin status chip, conflicts tab.
- [ ] Owners and investors are gated by admin verification. The badge comes only from verification, never from a plan.
- [ ] Ratings require a comment and are moderated before they count.
- [ ] Flouci sandbox works for plans and the project fee. Server-side verification, signed webhook, 50% refund or `refund_due`.
- [ ] Insights page with charts and CSV export.
- [ ] "My data" export and account deletion work.
- [ ] All new text is in FR, EN and AR. Accessibility passes. The build passes. `/security-review` findings are fixed.

**Start now with Section 0.1. Report the inventory, then show your plan in Plan Mode and wait for my approval.**
