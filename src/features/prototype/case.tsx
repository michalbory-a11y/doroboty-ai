import { Button } from "@/components/ui/button";
import e1Scenario from "./data/e1-scenario.json" with { type: "json" };
import { serializeState } from "./storage";
import { usePrototype } from "./store";
import { PageTitle } from "./shell";

const studyJobIds = [...new Set(e1Scenario.applications.map((x) => x.jobId))];

function StudyPanel() {
  const { state, run, error } = usePrototype();
  const loaded = e1Scenario.applications.every((x) =>
    state.applications.some((a) => a.id === x.id),
  );
  const jobs = studyJobIds.map((id) => state.jobs.find((x) => x.id === id)).filter((x) => !!x);
  const cards = state.applications.filter(
    (x) => studyJobIds.includes(x.jobId) && x.implementationCard,
  ).length;
  const results = state.shortlists.filter((x) => studyJobIds.includes(x.jobId));
  const download = () => {
    const blob = new Blob([serializeState(state)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `e1-sesja-${new Date().toISOString().slice(0, 16).replace(":", "")}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };
  return (
    <section className="prototype-panel prototype-form study-panel">
      <h2>Test E1: Karta Wdrożenia</h2>
      <p>
        Panel widoczny tylko dla prowadzącego. Rekruter pracuje jako Karolina Wiśniewska
        (BrightLabs) w „Moje oferty → Wybierz do rozmów”. Karty Wdrożenia napisał człowiek z danych
        case'u; decyzje continue/reject nie są wczytane do aplikacji.
      </p>
      <dl>
        <dt>Scenariusz</dt>
        <dd>{loaded ? "wczytany (12 zgłoszeń, 2 oferty)" : "niewczytany"}</dd>
        <dt>Wypełnione karty</dt>
        <dd>{cards} / 12</dd>
        <dt>Zapisane wybory</dt>
        <dd>{results.length} / 2</dd>
      </dl>
      <Button variant="outline" onClick={() => run({ type: "load_study" })}>
        {loaded ? "Wczytaj scenariusz od nowa" : "Wczytaj scenariusz E1"}
      </Button>
      {loaded && (
        <>
          <h3 className="mt-6">Przy której ofercie rekruter widzi karty?</h3>
          <div className="study-options" role="group" aria-label="Wariant kart">
            {jobs.map((job) => (
              <Button
                key={job.id}
                variant={state.study.cardJobId === job.id ? "default" : "outline"}
                aria-pressed={state.study.cardJobId === job.id}
                onClick={() => run({ type: "study_cards", jobId: job.id })}
              >
                {job.title}
              </Button>
            ))}
            <Button
              variant={state.study.cardJobId === null ? "default" : "outline"}
              aria-pressed={state.study.cardJobId === null}
              onClick={() => run({ type: "study_cards", jobId: null })}
            >
              Żadna
            </Button>
          </div>
          <p>
            Rotuj między sesjami: raz karty przy pierwszej ofercie, raz przy drugiej. Ustaw przed
            sesją, a po sesji pobierz wyniki i wczytaj scenariusz od nowa.
          </p>
          {results.map((r) => (
            <p key={r.id} className="mt-3">
              {state.jobs.find((x) => x.id === r.jobId)?.title}:{" "}
              {r.withCards ? "z kartą" : "bez karty"} ·{" "}
              {r.picks
                .map((p) => state.applications.find((a) => a.id === p.applicationId)?.candidateName)
                .join(", ")}
            </p>
          ))}
          <Button className="mt-4" variant="outline" onClick={download}>
            Pobierz wyniki sesji (JSON)
          </Button>
        </>
      )}
      {error && <p className="mt-3 text-[var(--gui-danger)]">{error}</p>}
    </section>
  );
}

export function CasePage() {
  return (
    <>
      <PageTitle>Materiały case study</PageTitle>
      <StudyPanel />
      <section className="prototype-panel prototype-form mt-6">
        <h2>Etap początkowy</h2>
        <p>
          Zespół chce zwiększyć liczbę ukończonych aplikacji. Sprawdź, gdzie użytkownicy rezygnują i
          co dzieje się po wysłaniu zgłoszenia.
        </p>
        <p>
          Dane historyczne są osobnym materiałem dydaktycznym. Twoje działania w prototypie nie
          zmieniają tych wyników.
        </p>
        <a
          className="text-[var(--gui-link)] underline"
          href={`${import.meta.env.BASE_URL}case/baseline.csv`}
          download
        >
          Pobierz dane etapu początkowego
        </a>
      </section>
    </>
  );
}
