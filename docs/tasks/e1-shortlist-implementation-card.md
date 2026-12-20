# E1 study: TOP 3 shortlist with Implementation Card

## Intent

AIPH quest Q3.3 (Case Forge). Prototype is the test bench for experiment E1: does a human-written
Implementation Card (problem, own work, outcome) help a non-technical recruiter pick the candidates
who later continued after the interview? Not a production feature.

## Scope

- Employer (Karolina, BrightLabs): `/#/app/oferty/:id/wybor` — choose exactly 3 of the open
  applications for one job, one-sentence reason each, save. Picks move to `interview_invited`
  (reason as the event note), the rest to `reviewed`. Result view "Twoja trójka do rozmów".
- Entry: "Wybierz do rozmów" on Moje oferty when a job has at least 3 open applications.
- Operator (`/#/app/case`): load E1 scenario (12 synthetic applications from case data, 2 BrightLabs
  apply/mid jobs, one new synthetic job), choose which job shows cards (or none), see saved picks,
  download session JSON.
- Cards are prepared text in `data/e1-scenario.json`, generated outside the repo from blind sets.
  No AI call. Outcome decisions (continue/reject) are never in the app.

## Acceptance

- Exactly 3 picks with reasons required; second shortlist for the same job rejected.
- Shortlist stores `withCards` from the operator setting at save time.
- Existing candidate list/detail and decision flow keep working with the moved stages.
- Desktop and 390px mobile checked; keyboard: buttons with `aria-pressed`, labelled textareas.
