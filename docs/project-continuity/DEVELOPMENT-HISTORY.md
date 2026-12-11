# Development history

## 2026-11-20 — customer account retirement proposal

Added focused account-retirement regression coverage with real local customer sessions and before/after customer/account/session/address/order/history snapshots. Updated old browser, bank-transfer and navigation tests to preserve data/API/session coverage without expecting retired UI. New screenshot artifact is included in validation CI. See `docs/engineering/CUSTOMER-ACCOUNT-RETIREMENT.md`.

## 2026-11-20 — production execution authorized

Owner approved production migration 0006 and protected deployment of exact application release 38374f8. Production-only operator workflow reuses the existing GitHub production credential and Wrangler ledger; it does not introduce another application release. Production preflight confirms 8 products/164 units, integrity OK, no FK violations and 0006 pending. Access must remain until owner-confirmed native password login; checkout/payments remain disabled. See `docs/engineering/acceptance/PRODUCTION-0006-EXECUTION.md` for execution/recovery scope; do not infer completion from this authorization record.

## 2026-11-20 — approved acceptance migration and deployment completed

Completed approved acceptance migration via run 44693509688, retaining the prior restricted bookmark and recording a fresh recovery bookmark in its job summary. Reran only failed acceptance deploy job of 44691155030; no duplicate deployment or application rebuild. Live Worker metadata links version d22ae9d1-331c-4c53-bfb3-8b3237c39603 to release 38374f8. Exact-head CI and acceptance build authentication/navigation/mobile checks passed. Native hosted owner password verification is not claimed: automated HTTP got Cloudflare 1010, and browser probing hit the workspace proxy CA trust limitation; no TLS/Access bypass or new credential was used. Restricted operational receipt: `/workspace/work/afnan-acceptance-release-38374f8/receipt.json`.

## 2026-11-20 — acceptance migration credential path

Prepared an acceptance-only, manual, owner-gated Wrangler migration workflow pinned to application release c99b317 and D1 11950c2f-14bb-4a31-9add-356f155dea4e. Actionlint, YAML/shell/JavaScript syntax and 19 local guard cases passed. Existing application code and credentials are unchanged; no remote migration is executed. See `docs/engineering/acceptance/MIGRATION-0006-GITHUB-JOB.md`.

## 2026-11-20 — consolidated release final preparation

Production-schema replay with two synthetic sessions preserved existing columns, backfilled legacy values, supported old-code inserts, enforced the method constraint and passed integrity/FK checks. This was schema-only local validation, not a production-data export or remote migration. Restricted preflight and Access rollback metadata remain outside Git. See `docs/engineering/PR32-RELEASE-READINESS.md`.

## 2026-11-20 — website-only administrator authentication proposal

Closed the password-mode gap where another primary session could inherit staff rights when the account had a password. Added migration/backward-compatibility tests, independent-auth API/browser checks, host guards and credential-free auth audit events. Removed the no-longer-reported picomatch exception and made audit-report failures fail closed. No dependency/lockfile update or remote write occurred. See `docs/engineering/WEBSITE-ADMIN-AUTH-REVIEW.md`.

## 2026-11-18 — administrator navigation

Replaced customer menu/cart on admin routes with Store Management and Back to Store. Existing AdminNav sections are unchanged. Added real local-session browser checks for navigation, mobile layouts, sign-out, staff revocation, authenticated non-staff/fulfilment denial and unchanged server authorization. See `docs/engineering/ADMIN-NAVIGATION-REVIEW.md`.

## 2026-11-17 — compact mobile header

Reviewed remote main, branches and PRs; Claude’s merged administrator-only header was preserved. Implemented responsive storefront header and blank-canvas-only logo viewport, with navigation/accessibility/geometry regression coverage. No commerce configuration or other business changes. See `docs/engineering/MOBILE-HEADER-REVIEW.md`.

## 2026-11-14 — requested main deployment: Worker created, application blocked

PR #2 is now externally merged; source origin/main cef6e6e has passing CI. This task built that exact main commit and verified actual acceptance bindings through local dry-run. Owner's later task authorized dedicated Worker provisioning/deployment but prohibited other-Worker, DNS, IdP and payment changes. See docs/engineering/WORKER-PROVISIONING-STATUS.md for exact evidence and limits.

Created afnan-collection-storefront as a metadata-only Worker with workers.dev/previews disabled, logs/traces on, no version and deployed_on=null (creation 2026-11-14T13:38:56.153882Z). Root hostname returned 404; no functional application URL or live acceptance is claimed. Dedicated D1 remains empty and R2 private; remote bindings/secrets/schema were not installed because no application version exists.

Deployment remains blocked by member-only IdP with no exact owner member, prohibited invitations/IdP changes, absent Afnan Access/MFA enrollment/protection and unavailable secure Resend/verified-sender evidence for actual owner email-code login. No alternative/personal identity or weaker protection was substituted. Other projects/DNS/payments unchanged. No application upload/exposure, migrations, admin assignment, email or new merge occurred. Local status/continuity changes are uncommitted on ops/afnan-worker-provisioning.


## 2026-11-14 — practical storefront/mobile review (local fixtures)

Reproduced defects against the built local Worker before fixing them; the hydrated filter-clear sequence exposed stale values that an earlier pre-hydration probe did not. Added focused storefront fixtures and 181 browser assertions at 320/390/768/1440 px, plus validation-only CI step. Existing 14 unit, 85 integration, 12 acceptance, 111 browser and 88 branding checks pass, as do frozen install/typecheck/lint/build/dry-run. Mobile/desktop screenshots inspected; logo checksum unchanged. Owner subsequently authorized committing/pushing this milestone; no remote infrastructure or application action occurred.

## 2026-11-14 — independent verifier nomination (owner-provided)

Locally updated the existing membership review, owner/MFA procedure, blank evidence template, approval/checklist references and maintenance instructions to record Aisha Idris Muhammad’s nomination. Kept evidence/approval fields pending and added the five-step willingness/contact/per-action confirmation/audit procedure. Recorded owner workflow: Lovable design/development, GitHub/Codex improvements/testing, Cloudflare hosting; official-domain connection requires launch readiness and explicit approval. This uncommitted milestone follows reference 1153b40; no remote action was performed.

Earlier requests to nominate a verifier are superseded; willingness, trusted contact, actual verification and restricted storage/retention remain pending.

## 2026-11-14 — selected recovery/MFA arrangement and membership isolation review

Owner selected existing Cloudflare account administrator as recovery operator (no storefront admin role implied), proposed primary TOTP and a separate hardware-key backup; owner-only Afnan scope remains. Read-only paginated roles/permission-groups and resource-group review found Minimal Account Access, documented account-only visibility, but the role detail also returns coarse zone/organization read flags. Strict zero-other-project visibility has not been certified; no invitation should be sent as an unapproved test.

MEMBERSHIP-ISOLATION.md records a conditional minimal-role option and a separately approved alternative: Afnan-only email-PIN IdP plus independent MFA without Cloudflare account membership. Existing shared IdP settings remain unchanged; alternate provider is proposed only, not selected/applied. Provider creation and Access PIN mail would need explicit approval and other-app impact review. Selected devices/operator are recorded in the blank identity evidence template; human verifier and protected evidence retention/location remain pending. No remote writes, invitations, mail, enrollment, provisioning, deployment, DNS or merge occurred.


## 2026-11-13 — owner authentication/MFA preparation (no execution)

Read-only organization/IdP/apps/policy inspection reconfirmed the active existing team and zero applications/policies. Detailed IdP GET reveals restrict_to_account_members=true. Complete account membership listing has no admin@afnancollectionkn.com match, so the proposed exact-email login is currently blocked. No invitation, account provisioning or shared restriction change is authorized. MFA fields remain unreported; enrollment/enforcement are unverified.

OWNER-IDENTITY-MFA.md and the blank identity-mfa-record.json separate verified facts from pending owner enrollment, one-hour challenge/expiry tests, independent business-owner verification, restricted audit evidence, lost-device recovery, session revocation and Afnan-only emergency containment. The existing policy/Worker-destination plan is retained, with the membership blocker explicit. Account-member/control-plane rights are separate from application staff roles; no automatic admin grant is implemented. Two new local acceptance assertions verify forged Access identity/JWT/cookie cannot authorize admin or create staff (12 acceptance checks total).

Still needed: least-privilege exact-email membership/identity decision, primary/spare MFA device choice, independent verifier/recovery operator and evidence store/retention. This Package 1 turn is preparation only; identity/MFA changes, messages/invitations, migrations, secrets, Worker upload/deployment, admin provisioning, email/DNS and merge remain explicitly unapproved. Existing disabled checkout/payments/registration and draft PR #2 are preserved. No remote writes occurred.


## 2026-11-13 — Gate 3 readiness refresh (no execution)

Read-only GET now confirms active existing team falling-poetry-120a.cloudflareaccess.com, one Cloudflare IdP, zero applications and zero reusable policies. The former organization-level not_enabled blocker is resolved; no new enrollment is needed. Returned fields do not establish independent MFA configuration. No remote settings were changed.

Current plan is docs/engineering/acceptance/GATE-3-APPROVAL.md and revised access-plan.json: one Afnan-only root application, exact verified owner email/IdP, one reusable independent-MFA policy, no testers or bypass. Attach only the verified Afnan Worker destination after an approved route-disabled first upload, before enabling its protected workers.dev endpoint. No account-wide enforcement or other-project changes. The entered business mailbox and existing personal Cloudflare account identity must not be treated as interchangeable.

Approval packages are separate: (1) protected acceptance infrastructure/MFA/migrations/secrets/deployment and denial checks; (2) concrete provider sender-domain/DNS changes; (3) real email/verified owner provisioning and application tests; (4) excluded future production/checkout/payment/registration/merge gates. Owner mailbox/independent ownership verification and MFA enrollment/recovery remain prerequisites; orders@afnancollectionkn.com sender/domain status is still unverified. Preserve disabled checkout/payments/acceptance registration and draft PR #2. The application source and its 308 checks are unchanged from ad81bef; new documentation-head CI is reported in PR checks/final handoff.


## 2026-11-13 — Gate 2 review; stop at Gate 3

Owner supplied admin@afnancollectionkn.com, owner-only testing and proposed orders@afnancollectionkn.com sender; mailbox/business ownership and sender authentication remain unverified. See docs/engineering/acceptance/GATE-2-REVIEW.md and access-plan.json for the current review; they supersede earlier tester/signup assumptions.

Read-only GET reconfirmed the dedicated acceptance D1 is empty and R2 private. Actual DB UUID/private bucket are in the complete ignored acceptance Worker config; dry-run validates bindings. Proposed origin uses the existing danwakili workers.dev subdomain; all Worker routes/previews remain disabled. Access GET reports not_enabled (403/9999). DNS-record listing returned no visible records; no provider-specific DNS values or verified Resend status are available. No generic reconnection is indicated.

Acceptance auth now disables automatic email-OTP signup and core email registration. Ten new assertions cover signup denial, fixture isolation, unauthorized administration and disabled checkout; existing fixture customer flows are retained. The oversized-upload test now streams its payload to avoid a local Undici early-header/EPIPE race while still asserting HTTP 413. Both migrations apply/replay locally with a complete ledger and clean foreign-key check. The full application validation includes 14 unit tests, 85 integration assertions, 111 browser checks and 88 branding assertions; exact new-head CI is reported through PR #2.

Gate 3 still requires explicit approval for remote migrations/data/backup operations, Access enablement/MFA/Afnan-only policies, secrets, protected Worker deployment, owner identity/admin provisioning, sender-domain/DNS verification and real emails. No remote writes or messages were performed in this review. Checkout/live payments/public registration remain disabled; PR #2 stays draft. Lovable/DNS and all other businesses remain untouched. Verify identity through real protected mailbox challenge plus independent business confirmation before granting any role; never treat the entered email as proof.


## 2026-11-13 — owner-approved acceptance storage creation

Owner explicitly approved creation of the named acceptance D1 and R2 only, following the clarification that Worker upload/deployment remains separate. Created afnan-collection-acceptance (DB) and afnan-product-media-acceptance (MEDIA, Standard) in the verified account. GET confirms D1 has zero tables; no migrations or customer data were added. R2 public r2.dev access is disabled and no custom domains exist. Creation succeeded without subscription or billing-setting changes, proving D1/R2 creation permission for these resources. Default placements returned WEUR for D1 and EEUR for R2; no jurisdiction restriction was requested.

Worker afnan-collection-storefront remains planned, not created or reserved. The same six existing Workers retain their pre-action modification timestamps. No deployment, secrets, role assignments, email setup, DNS, production infrastructure or checkout/payment changes occurred. Resource IDs are retained in ignored protected local operator records, not public documentation. Next gates are separately authorized migrations, protected origin/testers, secure email/auth configuration, owner role assignment and controlled Worker upload/deployment; sandbox checkout remains separate.

Application source remains unchanged from the validated 8439b70 baseline (both CI runs 43445561177 and 43445552543 passed). This milestone changes documentation only; verification used actual create responses plus GET resource/public-access/Worker inventory readback. Historical “not provisioned” statements below describe earlier stages and are superseded for these two acceptance resources only.


## 2026-11-13 — corrected account and controlled acceptance preparation

Owner-supplied account/zone IDs were explicitly verified. The intended account has six Workers (four DrippleX, Heroine and Landonova); no Afnan Worker or D1 database. afnancollectionkn.com is active/full and visible. R2 lists dripplex-public and dripplex-uploads, not an empty list; no Afnan bucket. Earlier disabled-R2/missing-domain findings concerned a different connected account and are superseded. Existing services/settings/DNS were not changed.

D1/R2 reads work and returned permission metadata includes edits. New-resource write entitlement/quota remains untested. Subscription GET is blocked by OAuth's lack of support for the Billing Read endpoint (403/code 10000); owner Dashboard billing review is required, not generic reconnection or automatic R2 enablement.

ACCEPTANCE-RUNBOOK.md defines exact isolated names (afnan-collection-storefront, afnan-collection-acceptance/DB, afnan-product-media-acceptance/MEDIA), guarded creation/migration commands, protected-origin procedure, budget/limits, identity/email inputs, rollback and separate production gates. No resources/billing/secret writes, merge, deployment, production migration, DNS or payment activation were performed. Owner must approve provisioning/migrations, budget, protected origin/deployment and administrator assignment; test checkout and production remain separately gated.

Branch/PR reconciliation found no commits after original-logo integration 31d2681, whose two exact-head CI runs 43432962992 and 43432957402 passed. The official original PNG still matches its recorded SHA-256. Full local checks passed again: frozen install, typecheck, lint (zero errors/ten warnings), 14 unit tests, build/dry-run, local migration application/replay, 85 integration assertions, 111 browser and 88 branding checks. Initial integration attempt hit local transport EPIPE; rerun passed unchanged. These are fixture results, not remote email/payment acceptance. Reconcile new documentation-head CI through PR #2 before handoff.


Reconstructed from GitHub and local verification on 2026-11-13.

| Milestone                 | Evidence                                                                      | State                                                          |
| ------------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Repository initialization | ab8aa59c2e1ea318021de865dcc12bd2dc9f4371                                      | Existing initial commit                                        |
| Lovable storefront upload | 24c6c6bf9b99702c95b12bb4cd54e436987c8705                                      | Main baseline, one-time upload                                 |
| Continuity and assessment | docs/project-initialization; commit discoverable from this file's Git history | Documentation-only draft PR requested; design/source preserved |

This milestone verifies five existing tests, TypeScript and a Cloudflare-targeted build, records baseline lint failure, and proposes a backend without implementing it. No merge, deployment, database provisioning, payment activation or domain change occurred. Future entries should identify exact commits/PRs and distinguish local validation from live verification.

## 2026-11-13 — independent commerce implementation

| Milestone                                            | Commit / evidence                        | Result                                                                                              |
| ---------------------------------------------------- | ---------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Owner README updates verified                        | main aedef6a, following e7be06c          | Development branch starts from latest main                                                          |
| Continuity carried forward                           | 7335af5, additive cherry-pick of #1      | No merge/history rewrite; README reconciled                                                         |
| Uploaded formatting baseline                         | 1425eb7                                  | Formatting-only source cleanup separated from features                                              |
| D1/auth/payment/Worker backend                       | 34b526c                                  | Migration, APIs, sessions/roles, reservations, Paystack test adapter, runtime harness and CI        |
| Connected customer/staff storefront                  | a719f5e                                  | Catalog seam, cart, accounts, checkout and initial dashboard                                        |
| Independent owner administration + official contacts | def230244dddf10209aa18dbef47dc2b8a66eebe | Guided photo/pricing/SKU/stock/publication/deletion, business settings, owner guide, stronger tests |
| Review handoff                                       | Draft PR #2, feat/commerce-platform      | All five records updated in documentation commit after def2302                                      |

PR: https://github.com/Babaram977/Afnan-Collection-/pull/2

Local validation: 14 unit tests, 85 Worker/D1/R2/security assertions and 92 Chromium/axe responsive checks pass; both migrations applied locally; clean frozen install, typecheck, lint, production build and package dry-run pass; Bun audit returns no advisories. Initial lint failure is historical and now fixed; ten fast-refresh warnings remain.

Photo tests use explicitly fictional fixture pixels/products; no fabricated real merchandise was published. Email/payment verification is controlled, not external sandbox evidence. Mobile/desktop official-contact screenshots were inspected. Logo preview could be seen in chat, but no downloadable file was available; no replacement or redraw was created. No infrastructure provisioning, deployment, DNS change, production migration, real order/charge or merge occurred.

CI subsequently exposed tablet header overflow at 768 px despite the local pass. A follow-up moves desktop navigation to the large breakpoint and explicitly tests the tablet layout with external fonts unavailable. This is a responsive correction, not a redesign; exact-head validation is rerun.

Responsive fix `b97e41848bdabd95d62c61e7b97519da0593536d` passed all GitHub validation steps in run 43384685020. This documentation-only milestone records the passing code-head evidence without rewriting earlier failed-run history.

## 2026-11-13 — final integration continuation

Reverified PR #2 at 1667408 with both historical exact-head CI runs passing. No changes had appeared upstream after that commit and no logo PNG was present. Read-only Cloudflare inspection authenticated successfully, found no Afnan Worker/D1, returned R2 code 10042 requiring enablement, and could not see the exact domain zone. No resource changes followed.

Expanded acceptance found a cart startup race that could overwrite a new selection. Follow-up b5bf71ad5b58c264aa95aa17ceb676de1be87ddc gates mutations until ready, saves edits before navigation, prevents stale remote resurrection of locally removed items, and preserves saved data on a failed restore. Browser coverage now includes delayed restore, immediate removal/reload, failure/recovery, existing product and option edits, an authenticated customer's purchase preparation, signed fixture payment, staff fulfilment through delivery and customer tracking. Local results: 14 unit tests, 85 Worker/D1/R2 assertions and 111 browser checks; typecheck/lint/build/package and migration replay pass.

The following documentation milestone records exact proposed resource names, activation/backup/rollback/domain gates and owner inputs, and persists the owner-requested brand identity/checksum as project memory. The source PNG is still missing; no screenshot reconstruction, image derivative or installed-logo claim was made. PR #2 remains open and unmerged.

## 2026-11-13 — original PNG integration (supersedes missing-file reports)

The original PNG uploaded in commit `3ef6de5` as `public/brand/IMG_8842(2).png` is now installed at `public/brand/IMG_8842(1).png` through a byte-preserving rename. SHA-256 verified: `d40111efc2f469b37ee871500202ab33da1e4c128593a1f8a6757ac82f96cdc1`. The 145,165-byte, 460 × 546 image is used unchanged in the shared header/footer, PNG website icon, Store structured data and homepage social metadata. No crop, recolouring, redrawing or derivative was made; the traced SVG remains reference-only and unused.

Local validation: typecheck, lint and Worker build passed; 111 responsive/browser checks and 88 dedicated branding assertions passed at 320/390/768/1440 px (branding). The branding suite is included in CI. Continue on draft PR #2 / feat/commerce-platform; reconcile exact-head CI from GitHub. No merge, deployment, provisioning or checkout/payment activation occurred. R2 enablement, domain visibility and external acceptance remain separate launch gates.

### Conditional production launch readiness refresh — 2026-11-14

Owner authorizes deployment only after all gates pass. Read-only refresh still finds zero Worker versions, disabled hostnames and no Access applications. Selected owner cannot authenticate through the membership-restricted current IdP; independent MFA and Resend remain unverified. Recovery administrator member record reports account 2FA disabled, requiring owner attention separately from Access MFA. No remote writes performed. Exact approved main CI cef6e6e passed; original PNG checksum preserved. See docs/engineering/WORKER-PROVISIONING-STATUS.md for the seven-gate assessment and exact owner actions. Preserve existing documentation changes; do not claim live or activate checkout/payments/registration.

### Isolated administrator MFA implementation — 2026-11-14

Dedicated feature branch feat/isolated-admin-mfa extends Better Auth email sessions with SimpleWebAuthn verified passkey/security-key enrollment and privileged D1 sessions. Additive migration 0003 denies existing staff until controlled enrollment. Recovery hashes one-time codes, revokes old sessions/keys and requires fresh email plus new MFA. Shared Cloudflare IdP/membership and all other businesses remain untouched. Existing local readiness records were preserved. See docs/engineering/ADMIN-AUTH-ADR.md, ADMIN-RECOVERY-RUNBOOK.md, SECURITY-TEST-REPORT.md and PRODUCTION-AUTH-READINESS.md for evidence and owner actions. Live enrollment/email/backup/domain gates remain BLOCKED; no remote migrations/secrets/Worker uploads/DNS/payment changes are authorized or performed by this implementation. PR creation/push are authorized; merge remains unapproved.

Local implementation validation passed: 18 unit tests; 85 integration, 12 acceptance, 77 security, 111 browser, 88 branding and 181 storefront checks. Typecheck/lint/build, actual-resource dry-run, migration replay and isolated local export/restore passed; dependency audit reports no known vulnerabilities (670 packages). Existing ten Fast Refresh warnings remain. Exact feature-head GitHub CI is checked after push; see the new PR and SECURITY-TEST-REPORT.md. These results do not pass real owner/MFA/email/remote recovery/hostname gates.

### Final launch directive execution — 2026-11-14

PR #3 was explicitly authorized for conditional merge; normal exact-head merge completed at 14:56:05Z after passing checks/policy review. Main 2942789a542fc3bf032699f06e6077b603810fc3 has passing exact-main CI (43607435872), with the same source tree as reviewed 623007c. Local refreshed unit/security tests passed. Remote read-only D1 schema is empty, integrity clean, recovery bookmark available, zero rows written. Existing Worker remains undeployed/unexposed; private R2 and all other businesses preserved. Owner reports Resend domain verified; sender DNS names are visible, but key/account eligibility/delivery remain unverified. Automatic approval review rejected remote export creation/download as a potentially sensitive data transfer requiring explicit approval; no workaround/retry performed. See docs/engineering/LAUNCH-EXECUTION-RECORD.md and OPERATIONAL-HANDOVER.md for completed work and exact owner actions. No migration, secret installation, real email, account/MFA enrollment, Worker upload, DNS change or live payment was performed. Public production remains blocked.

### Owner-authorized recovery export and isolated restoration completed — 2026-11-14

Verified acceptance database 11950c2f-14bb-4a31-9add-356f155dea4e in account b4e142fe9da84ef204eecda2efe4a730. There was no completed remote export at interruption; the pre-existing SQL file was only an older local rehearsal. Completed the authorized export to AES-256-GCM encrypted, permission-restricted storage outside Git; RSA-OAEP wrapping key is separately restricted locally. No plaintext SQL or unencrypted signed URL persisted; the encrypted download locator was removed after success. SHA-256/authenticated decryption and tamper rejection passed. Restored the empty baseline into a new in-memory SQLite database, verified integrity/foreign keys and applied all three checksum-verified migrations with required auth tables/revocation triggers. Revalidated the stored artifact without another export. Remote application schema/data and recorded 12 KiB size remain unchanged; recovery bookmarks advanced during export. No application write, remote migration, secret installation, email, account enrollment, DNS, payment or deployment occurred. Private artifact location, checksums and evidence remain outside Git. Durable backup/key custody and retention are pending owner decisions; Resend credentials/eligibility/delivery approval, owner/MFA/recovery, protected provisioning and hostname approvals still block launch. The previous export approval rejection is resolved for this explicit scope.

### Protected acceptance execution and credential gate — 2026-11-14

Under explicit acceptance authorization, revalidated the encrypted recovery baseline and applied migrations 0001–0003 to afnan-collection-acceptance only; standard ledger complete, integrity/foreign keys clean, users/staff/orders/payments zero. Created Afnan-only Access app 00b0cf57-5c99-4fbd-83fd-b0c65bbbc5ce covering the exact Worker and workers.dev hostname with a deny-everyone policy. Shared IdP/MFA and other businesses remain unchanged. Approved main 2942789 was rebuilt and actual-resource DB/MEDIA/ASSETS package dry-run passed. Automatic approval review rejected creation of the enabled 24-hour machine Access service token as a persistent credential change requiring explicit approval; no retry/workaround or credential creation occurred. AUTH_SECRET is also required and remains unconfigured. Worker versions remain zero, host/previews disabled, root/admin return404, R2 private. No real email, owner role/enrollment, public DNS, payment or application deployment performed. See docs/engineering/acceptance/HOSTED-ACCEPTANCE-EXECUTION.md for the concrete scoped credential approval needed to finish protected hosted acceptance.

## 2026-12-11 — Storefront advertising and product options (#63)

The homepage rotates active photographs from the existing banner manager. Inactive banners are excluded. The slideshow supports manual advance, pause and reduced motion. Product administration can bulk-add selected colour and size combinations at zero stock. Existing options and inventory stay intact. Migration 0010 adds an optional photograph reference to a variant. The API limits it to photographs attached to that product. Production migrations and deployment remain pending review.
