# Shared memories API

The Node.js 24 function is deployed to the dedicated Neon branch.

- Runtime slug: `memoriesapi`
- Health endpoint: `/health`
- Authenticated routes: `GET /memories`, `POST /uploads/presign`, `PUT /uploads/put`, `POST /uploads/complete`
- The function forwards user JWTs to the Neon Data API, where Managed Better Auth validates them and PostgreSQL RLS enforces active collection membership.
- Private object uploads are proxied through the function. The browser never receives S3 credentials or direct bucket write access.
- Neon injects the Data API URL and branch-scoped object-storage credentials at runtime. No secrets are stored in this repository.

The function is dependency-free and uses Node.js built-ins. The deploy archive contains the `index.mjs` entry file at its root.
