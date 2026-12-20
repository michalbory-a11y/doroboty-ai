# Release runbook: E1 test site on Netlify

Static Vite build of this prototype, published from the fork `michalbory-a11y/doroboty-ai`
for moderated E1 sessions (recruiters choosing TOP 3 with/without the Implementation Card).
There is no server, account system, analytics or logging: every browser keeps its own copy of the
synthetic scenario in localStorage. Owner and incident responder: Michał Borysławski.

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

About 16 MB per first visit (mostly company logos and illustration PNGs). For 8 to 10 sessions
this is far below the Netlify free tier; compressing images is a recommended improvement.
