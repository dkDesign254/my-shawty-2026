# My Shawty 2026 — Engineering Notes

This directory is the project's persistent engineering record. Update it in the same pull request as every behavioural, visual, infrastructure, or asset change.

## Documents

- [Architecture](ARCHITECTURE.md): runtime structure, view navigation, assets, memory persistence and deployment boundaries.
- [Change log](CHANGELOG.md): timestamped record of implementation changes, tests, commits and known limitations.
- [Release checklist](RELEASE_CHECKLIST.md): required checks before a pull request can be merged or released.

## Change discipline

1. Read the current implementation and its documentation before editing.
2. Make changes on a feature/fix branch, never directly on `main`.
3. Keep each pull request focused and explain the files, interactions and dependencies it affects.
4. Run the automated audit and inspect the complete diff before merging.
5. Test the actual deployed experience at phone and desktop breakpoints before calling the work complete.
6. Record the result, commit SHA, test evidence and unresolved risks in [CHANGELOG.md](CHANGELOG.md).
7. Do not claim a feature works merely because its code was committed.

All timestamps in this record use East Africa Time (Africa/Nairobi).
