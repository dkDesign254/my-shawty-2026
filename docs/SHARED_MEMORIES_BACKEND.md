# Shared memories backend

_Last updated: 2026-12-27 (Africa/Nairobi)_

## Provisioned infrastructure

- Neon project: **My Shawty Memories**
- Project ID: `jolly-dew-95299057`
- Region: `aws-eu-central-1` (Frankfurt)
- Default branch: `main` (`br-floral-sound-bgomqa6e`)
- Database: `my_shawty_memories`
- PostgreSQL: 17
- Compute: 0.25 CU minimum / 0.25 CU maximum; scale-to-zero enabled by the plan default.
- Private object bucket: `shawty-memories-private`
- Neon Auth: Managed Better Auth provisioned.
- Trusted frontend origin: `https://dkdesign254.github.io`
- Email/password sign-in requires verification; public sign-up is disabled.
- Magic-link authentication is enabled with 15-minute expiry; public sign-up remains disabled.

No connection string, role password, storage secret, Neon Auth server key or API token belongs in this repository or browser code.

## Database model

The initial migration is `db/migrations/001_initial_schema.sql`.

- `memory_collections`: one collection record for My Shawty 2026, using Africa/Nairobi for date grouping.
- `memory_members`: allowlisted identity-to-collection membership, with owner/member roles and invited/active/suspended states.
- `memory_albums`: independently curated albums and cover-photo references.
- `memories`: original filename, private object key, MIME type, size, capture date, image dimensions, EXIF JSON, caption, tags and lifecycle status.
- `memory_activity`: auditable upload and curation events.

The migration was tested on a temporary Neon branch before being applied to the default branch. The temporary branch was then deleted.

## Account provisioning

- Two Neon Auth identities have been created for the owner and partner.
- Both identities have corresponding `memory_members` allowlist rows with their intended owner/member roles.
- Both membership rows are `active` in the allowlist. Neon Auth email addresses remain unverified until the recipients complete the email-verification / magic-link flow.
- The exact email addresses are intentionally not copied into repository documentation.
- Neon Auth magic-link delivery is enabled and the frontend now exposes a request-link form. The actual invitation emails are sent after the deployed sign-in route is verified.

## Security model and current boundary

- Photo objects are stored in a **private** bucket. Do not switch this bucket to public-read.
- The frontend must never receive Postgres owner credentials, S3 secret access keys, Neon Auth server keys or service credentials.
- The intended API must verify the Managed Better Auth JWT against the branch JWKS, then check that the authenticated user has an active `memory_members` row for this collection before reading metadata or issuing short-lived object upload/download URLs.
- Membership checks are required on every read and mutation. Knowing a memory UUID or storage key is not authorisation.
- Public account creation is disabled. User accounts and active collection membership must be provisioned deliberately.
- The GitHub Pages app is static. A server-side API layer is still required to mediate database queries and private object storage. Do not use the Neon owner connection string in browser JavaScript.
- The current Memories page still uses browser IndexedDB. Cross-device sync is **not live** until the API and frontend integration have been implemented and verified.

## Deployment and next steps

1. Deploy a small authenticated API (Neon Function) for list/create/update/delete metadata and private-object transfers.
2. Integrate the static site with Managed Better Auth and the API. Preserve the existing IndexedDB fallback until cloud upload, list, download, and cross-device restoration pass browser tests.
3. Add a verified sign-in flow for both provisioned accounts; activate membership only after successful verification.
4. Verify unauthenticated denial, unknown-user denial, cross-collection denial, private object access, upload size/type limits, session restore, sign-out and two-device synchronisation.
5. Replace shared SMTP with a branded custom SMTP sender before production use.

## Operational notes

- Keep the Neon project independent from Kinora, Nuruvan and Lucrebag databases.
- Prefer pooled Postgres connections for the API; use a direct connection for schema migrations.
- Keep schema changes in versioned SQL migrations and test them on temporary branches before applying.
- Object storage is private and branch-scoped. Keep preview/test branches isolated from the production branch.


## Authentication interface — 2026-12-27

- Replaced the browser-local password gate for Memory Studio with Neon Managed Better Auth magic-link sign-in.
- The sign-in UI only accepts the two provisioned email identities; Neon Auth independently enforces disabled public sign-up.
- Session restoration and sign-out are wired to the app. A successful session unlocks the Memory Studio.
- The cloud API validates the signed JWT and the matching active `memory_members` row before returning data or upload URLs.
- Magic links expire after 15 minutes. Shared SMTP is currently used for onboarding; branded SMTP is a later production-hardening step.
