# Q4.3 Event Scout: PostHog Autocapture on the published E1 site

Intent: record page views and interface clicks from the Netlify production site in PostHog
(EU cloud) so the E1 sessions and later Learn quests have behavioral data.

Acceptance:

- `posthog-js` initializes only when `VITE_POSTHOG_KEY` is set at build time; local, test and
  participant builds send nothing (unit test in `src/lib/analytics.test.ts`; e2e still asserts no
  external requests).
- Autocapture and history-based page views on; session recording, surveys, feature flags and
  remote add-on scripts off.
- Free text written or read during E1 (reasons, answers, CVs, Implementation Cards, saved TOP 3)
  is marked `ph-no-capture`.
- Privacy page, FEATURES.md (PUB-09, AUTH-07) and docs/release.md describe the change.
- After deploy, PostHog Activity shows `$pageview` and `$autocapture` from the production URL.

Also: release.md capacity section corrected for Netlify credit-based pricing.
