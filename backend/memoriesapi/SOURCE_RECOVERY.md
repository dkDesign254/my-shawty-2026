# Memories API source recovery and release gate

The Neon Function `memoriesapi` is deployed on the production branch and its health endpoint has previously returned HTTP 200 with Data API and private-storage connectivity. The function metadata reports an active Node.js 24 deployment.

**The original deployed entry source is not present in this repository.** The README describes an `index.mjs` entry file in the deployment archive, but the Git tree contains only this README. Neon function metadata exposes deployment status and invocation URL, not the deployed source archive. The source cannot currently be recovered from the available repository or deployment metadata.

## Required recovery work

1. Recover the exact `index.mjs` and any deployment files from the original build archive, CI artifact, or secure source backup.
2. Commit the recovered source and a reproducible packaging script to this directory.
3. Confirm runtime-injected environment variable names and storage signing behavior against the actual deployed implementation.
4. Add authenticated integration tests for session validation, active membership checks, list, presign, proxied upload, completion, private read and cross-account denial.
5. Only then change the existing production function. Do not deploy reconstructed or guessed code over the healthy function.

## Push notifications

The current web app has a service-worker push event handler and a subscription UI, but it does not yet have a configured VAPID key, authenticated subscription endpoint, persistent subscription store, sender or scheduler. Push delivery must remain clearly marked as not connected until those components are deployed and tested. GitHub Pages alone cannot send scheduled Web Push messages.

A safe implementation should use a separate server-side function, keep the VAPID private key in Neon Function secrets, bind each subscription to an authenticated user/device, and expose narrowly scoped owner-authorised scheduling and delivery operations. Never place the VAPID private key in the frontend or repository.
