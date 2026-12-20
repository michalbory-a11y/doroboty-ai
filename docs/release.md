# Release runbook: E1 test site on Netlify

Static Vite build of this prototype, published from the fork `michalbory-a11y/doroboty-ai`
for moderated E1 sessions (recruiters choosing TOP 3 with/without the Implementation Card).
There is no server, account system or logging: every browser keeps its own copy of the
synthetic scenario in localStorage. Optional PostHog analytics is described below. Owner and incident responder: Michał Borysławski.

## Release a version

1. Run `./scripts/verify` locally (Node 24) and fix failures.
2. Commit and push to `main`. Netlify builds that commit with `netlify.toml` (Node 24,
   `npm run build`, publish `dist`). The deploy detail page shows the commit; it must match the
   commit you verified.
3. Do the smoke test below on the public HTTPS address before inviting any recruiter.

## Smoke test after each publication (about 5 minutes, private browser window)

1. The site opens over `https://` with no browser warning.
2. `Zaloguj` → `Wejdź jako Prowadzący` → `Wczytaj scenariusz E1` shows
   "wczytany (12 zgłoszeń, 2 oferty)"; choose the card variant.
3. `Wejdź jako Karolina Wiśniewska` → `Moje oferty` → `Wybierz do rozmów` on both offers: the
   card is visible only on the chosen offer; pick 3, write reasons, `Zapisz wybór`.
4. Back as `Prowadzący`: "Zapisane wybory 2 / 2", then `Pobierz` downloads `e1-sesja-*.json`.
5. Check once at phone width (about 390 px).
6. `Ustawienia` → reset the scenario so the browser is clean.

## Running an E1 session (video call, link opened by the recruiter)

- Before: recruiter opens the link in a fresh/private window and shares the screen. Guide them to
  `Prowadzący`, load the scenario, set the variant per the rotation, then switch to Karolina.
- The recruiter acts only as Karolina. The facilitator panel is not protected; it is simply not
  part of the recruiter's task, and the moderator watches the shared screen.
- After: guide them back to `Prowadzący` → `Pobierz` and ask them to send you the JSON file. It
  contains only the synthetic scenario and their one-sentence reasons; it has no recruiter name.
- Results live only in the recruiter's browser until exported. If the export fails, take a
  screenshot of the "Twoja trójka do rozmów" screen and note the reasons from the call.
- To read a result later, import it in your own browser via `Ustawienia` → `Importuj`.

## When something breaks

- Site down or a bad version published: Netlify → the site → `Deploys` → open the last working
  production deploy → `Publish deploy`. This republishes the earlier build instantly without
  rebuilding. Then fix forward with a new commit, verify and publish.
- Netlify itself is down: continue the session on your own laptop (`npm run dev`, recruiter
  controls your screen remotely) or reschedule. No recruiter data is lost on the server side
  because nothing is stored there.
- Where errors are visible: Netlify deploy log for build failures; during sessions the moderator
  sees the recruiter's screen. There is deliberately no runtime error reporting, because the site
  must not send recruiter input anywhere. Netlify sends deploy notifications to the account email.
- Recruiter support: the moderator in the call. Outside sessions the link is not advertised.

## Capacity and cost

About 16 MB per first visit (mostly company logos and illustration PNGs). Netlify Free is
credit-based: 300 credits per month, 15 per production deploy, 20 per GB of bandwidth. Traffic
from 8 to 10 sessions costs a few credits; every push to `main` costs 15. Batch small changes
into one push and check the remaining credits before E1 sessions. Compressing images is a
recommended improvement.

## Analytics (PostHog)

- Enabled only when `VITE_POSTHOG_KEY` is set in Netlify (Project configuration → Environment
  variables, Production). Local runs, tests and participant packages send nothing.
- Autocapture records page views and clicks; typed text is never captured, and reasons,
  candidate answers, CVs and Implementation Cards are marked `ph-no-capture`. Session recording,
  surveys and remote add-on scripts are off. Data goes to PostHog EU (`eu.i.posthog.com`).
- Netlify marked the variable as secret. The key is public by design and must be inlined, so
  `netlify.toml` sets `SECRETS_SCAN_OMIT_KEYS = "VITE_POSTHOG_KEY"`; scanning still covers
  every other secret.
- Tell each recruiter at the start of the session that clicks are recorded anonymously for the
  test; the in-app privacy page says the same.
- After deploying: open the site, click one button, and check PostHog → Activity → Live for a
  `$pageview` and an `$autocapture` event from the production address.
