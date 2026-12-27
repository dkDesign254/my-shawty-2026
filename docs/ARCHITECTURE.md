

## Shared memories backend — 2026-12-27

- A dedicated Neon project, `My Shawty Memories`, now hosts PostgreSQL 17 and a private object bucket in `aws-eu-central-1`.
- Managed Better Auth is provisioned. The GitHub Pages origin is trusted; email verification and 15-minute magic links are enabled, and public sign-up is disabled.
- The versioned schema in `db/migrations/001_initial_schema.sql` separates collections, member allowlists, albums, photo metadata and activity history.
- Private photos are represented by object keys, not public URLs. The planned API must verify the Auth JWT and active collection membership before every metadata or object operation.
- **Not yet connected:** the GitHub Pages Memories interface continues to use IndexedDB. Cross-device sync requires the authenticated API and frontend integration, followed by two-account end-to-end testing.
- No database password, storage secret or Neon Auth server key is stored in the repository.
