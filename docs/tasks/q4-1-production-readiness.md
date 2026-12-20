# Q4.1 Launch Inspector: production readiness of the E1 test site

Intent: prepare the Case Forge prototype for publication on Netlify (Q4.2) for moderated E1
sessions. Acceptance: `docs/production-readiness.html` shows no open preparation blocker for the
exact version to be published.

Changes: `netlify.toml` (reproducible Netlify build on Node 24, basic security headers),
`docs/release.md` (release, smoke test, session procedure, rollback, incident owner),
`tests/e2e/e1-session.spec.ts` (E1 journey regression: facilitator setup, recruiter TOP 3 on both
offers with the card on exactly one, results export, no external requests, axe).

FEATURES.md reviewed: no product behavior changed, register not updated.
