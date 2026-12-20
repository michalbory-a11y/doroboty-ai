import { useState } from "react";
import { Link, useParams } from "react-router";
import { CheckCircle2 } from "lucide-react";
import { BackLink } from "@/components/back-link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SHORTLIST_SIZE, currentPerson, type Application } from "./model";
import { MatchScore } from "./match-score";
import { usePrototype } from "./store";
import { NotFound, PageTitle } from "./shell";

/** E1 study: implementation card rendered above the candidate's own answer. */
export function ImplementationCard({
  card,
}: {
  card: NonNullable<Application["implementationCard"]>;
}) {
  const rows: [string, string][] = [
    ["Jaki problem projekt rozwiązał", card.problem],
    ["Co kandydat zrobił sam", card.ownWork],
    ["Efekt albo czas działania", card.outcome],
  ];
  return (
    <section className="implementation-card ph-no-capture" aria-label="Karta Wdrożenia">
      <h3>Karta Wdrożenia</h3>
      <dl>
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function ShortlistPage() {
  const { id } = useParams();
  const { state, run, error } = usePrototype();
  const person = currentPerson(state)!;
  const job = state.jobs.find((x) => x.id === id && x.companyId === person.companyId);
  const [picked, setPicked] = useState<Record<string, string>>({});
  if (!job) return <NotFound />;
  const saved = state.shortlists.find((x) => x.jobId === job.id);
  const showCards = state.study.cardJobId === job.id;
  const applications = state.applications.filter((x) => x.jobId === job.id);

  if (saved) {
    return (
      <>
        <BackLink to="/app/oferty">Moje oferty</BackLink>
        <PageTitle>Twoja trójka do rozmów</PageTitle>
        <p className="shortlist-lead">
          {job.title} · zapisano wybór {SHORTLIST_SIZE} z {applications.length} zgłoszeń. Wybrane
          osoby mają etap „Zaproszenie na rozmowę”, pozostałe „W przeglądzie”.
        </p>
        <ol className="shortlist-result ph-no-capture">
          {saved.picks.map((pick, index) => {
            const application = state.applications.find((x) => x.id === pick.applicationId);
            return (
              <li key={pick.applicationId} className="prototype-panel">
                <span className="shortlist-rank" aria-hidden="true">
                  {index + 1}
                </span>
                <div>
                  <h2>{application?.candidateName}</h2>
                  <p>{pick.reason}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <Link className={buttonVariants({ variant: "outline" })} to="/app/kandydaci">
          Przejdź do kandydatów
        </Link>
      </>
    );
  }

  const open = applications.filter((x) => x.stage === "submitted" || x.stage === "reviewed");
  if (open.length < SHORTLIST_SIZE)
    return (
      <>
        <BackLink to="/app/oferty">Moje oferty</BackLink>
        <PageTitle>Wybór do rozmów</PageTitle>
        <p className="shortlist-lead">
          {job.title}: do wyboru potrzeba co najmniej {SHORTLIST_SIZE} zgłoszeń czekających na
          przegląd.
        </p>
      </>
    );
  const count = Object.keys(picked).length;
  const full = count >= SHORTLIST_SIZE;
  const ready =
    count === SHORTLIST_SIZE && Object.values(picked).every((r) => r.trim().length >= 3);
  const toggle = (applicationId: string) =>
    setPicked((current) => {
      const next = { ...current };
      if (applicationId in next) delete next[applicationId];
      else if (Object.keys(next).length < SHORTLIST_SIZE) next[applicationId] = "";
      return next;
    });
  const submit = () =>
    run({
      type: "shortlist",
      jobId: job.id,
      picks: Object.entries(picked).map(([applicationId, reason]) => ({ applicationId, reason })),
    });

  return (
    <>
      <BackLink to="/app/oferty">Moje oferty</BackLink>
      <PageTitle>Wybór do rozmów</PageTitle>
      <div className="shortlist-brief prototype-panel">
        <p className="shortlist-job">
          {job.title} · zgłoszenia czekające na przegląd: {open.length}
        </p>
        <p>
          Wybierz <strong>dokładnie {SHORTLIST_SIZE} osoby</strong>, które zaprosisz na pierwszą
          rozmowę. Przy każdej wybranej osobie napisz jednym zdaniem, dlaczego.
        </p>
      </div>
      <div className="shortlist-list">
        {open.map((a) => {
          const selected = a.id in picked;
          const reasonId = `reason-${a.id}`;
          return (
            <article
              key={a.id}
              className="prototype-panel shortlist-item"
              data-selected={selected || undefined}
            >
              <header>
                <h2>{a.candidateName}</h2>
                <MatchScore score={a.score} />
              </header>
              {showCards && a.implementationCard && (
                <ImplementationCard card={a.implementationCard} />
              )}
              <h3 className="shortlist-label">Odpowiedź kandydata</h3>
              <p className="shortlist-answer ph-no-capture">{a.answer}</p>
              <details className="shortlist-cv ph-no-capture">
                <summary>CV</summary>
                <p>{a.cv}</p>
              </details>
              <div className="shortlist-actions">
                <Button
                  variant={selected ? "default" : "outline"}
                  aria-pressed={selected}
                  disabled={!selected && full}
                  onClick={() => toggle(a.id)}
                >
                  {selected ? (
                    <>
                      <CheckCircle2 aria-hidden="true" className="size-4" /> Zapraszam na rozmowę
                    </>
                  ) : (
                    "Zaproś na rozmowę"
                  )}
                </Button>
                {!selected && full && (
                  <span className="shortlist-hint">Masz już {SHORTLIST_SIZE} osoby.</span>
                )}
              </div>
              {selected && (
                <label className="field shortlist-reason ph-no-capture" htmlFor={reasonId}>
                  <span>Dlaczego ta osoba? (jedno zdanie)</span>
                  <Textarea
                    id={reasonId}
                    maxLength={400}
                    value={picked[a.id]}
                    onChange={(e) => setPicked((c) => ({ ...c, [a.id]: e.target.value }))}
                  />
                </label>
              )}
            </article>
          );
        })}
      </div>
      <div className="shortlist-bar" role="region" aria-label="Podsumowanie wyboru">
        <p aria-live="polite">
          Wybrano <strong>{count}</strong> z {SHORTLIST_SIZE}
          {count === SHORTLIST_SIZE && !ready && " · uzupełnij uzasadnienia"}
        </p>
        {error && <p className="text-[var(--gui-danger)]">{error}</p>}
        <Button disabled={!ready} onClick={submit}>
          Zapisz wybór
        </Button>
      </div>
    </>
  );
}
