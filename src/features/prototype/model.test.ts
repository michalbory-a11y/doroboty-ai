import { describe, expect, it } from "vitest";
import { initialState, transition, stateSchema, type State } from "./model";
const time = "2026-11-03T10:00:00.000Z";
function as(state: State, id: string) {
  return transition(state, { type: "select_person", id });
}
function submitted() {
  const s = as(initialState(), "candidate-anna");
  return transition(
    s,
    {
      type: "submit",
      jobId: s.jobs[0].id,
      notes: "Original notes",
      generated: "Generated copy",
      answer: "Approved application with sufficient context.",
      consent: true,
    },
    time,
    "application-anna",
  );
}
describe("coherent browser scenario", () => {
  it("requires approval and prevents duplicate applications", () => {
    const s = as(initialState(), "candidate-anna");
    const input = {
      type: "submit" as const,
      jobId: s.jobs[0].id,
      notes: "",
      generated: "",
      answer: "Approved application with sufficient context.",
      consent: false,
    };
    expect(() => transition(s, input, time)).toThrow("Zatwierdź");
    expect(() => transition(submitted(), { ...input, consent: true }, time)).toThrow("już wysłana");
    expect(s.applications).toHaveLength(1);
  });
  it("preserves approved sources while profile and notes evolve", () => {
    const s = submitted();
    const app = s.applications.at(-1)!;
    const changed = transition(s, {
      type: "profile",
      value: {
        name: "Updated Name",
        headline: "Updated Headline",
        bio: "Changed",
        location: "Wrocław",
      },
    });
    expect(changed.applications.at(-1)).toEqual(app);
    expect(app.candidateName).toBe("Anna Kowalska");
    expect(app.sourceNotes).toBe("Original notes");
    expect(app.generatedAnswer).toBe("Generated copy");
  });
  it("supports employer review through conversation and continuation without skipping stages", () => {
    let s = as(submitted(), "employer-brightlabs");
    expect(() =>
      transition(
        s,
        { type: "stage", applicationId: "application-anna", stage: "continued", note: "" },
        time,
      ),
    ).toThrow();
    for (const stage of [
      "reviewed",
      "interview_invited",
      "first_conversation_held",
      "continued",
      "hired",
    ] as const)
      s = transition(
        s,
        { type: "stage", applicationId: "application-anna", stage, note: "Employer note" },
        time,
      );
    expect(s.applications.at(-1)?.stage).toBe("hired");
    expect(s.applications.at(-1)?.events).toHaveLength(6);
  });
  it("rejects another employer’s stage writes and another candidate’s withdrawal", () => {
    expect(() =>
      transition(
        as(submitted(), "employer-northstar"),
        { type: "stage", applicationId: "application-anna", stage: "reviewed", note: "" },
        time,
      ),
    ).toThrow();
    expect(() =>
      transition(
        as(submitted(), "candidate-marek"),
        { type: "withdraw", applicationId: "application-anna" },
        time,
      ),
    ).toThrow();
  });
  it("makes withdrawal terminal and keeps drafts and saved jobs person-specific", () => {
    let s = submitted();
    s = transition(s, { type: "withdraw", applicationId: "application-anna" }, time);
    expect(() =>
      transition(
        as(s, "employer-brightlabs"),
        { type: "stage", applicationId: "application-anna", stage: "reviewed", note: "" },
        time,
      ),
    ).toThrow();
    s = transition(s, {
      type: "draft",
      jobId: s.jobs[1].id,
      notes: "Notes",
      generated: "Output",
      answer: "Edited",
    });
    s = transition(s, { type: "toggle_saved", jobId: s.jobs[1].id });
    expect(s.drafts[0].candidateId).toBe("candidate-anna");
    expect(s.saved[0].candidateId).toBe("candidate-anna");
  });
  it("validates broken references, duplicate submissions and invalid histories on import", () => {
    const s = submitted();
    s.applications.push({ ...s.applications.at(-1)!, id: "another-id" });
    expect(stateSchema.safeParse(s).success).toBe(false);
    const broken = submitted();
    broken.applications.at(-1)!.events.push({ stage: "hired", at: time, note: "" });
    broken.applications.at(-1)!.stage = "hired";
    expect(stateSchema.safeParse(broken).success).toBe(false);
    const unknown = initialState();
    unknown.jobs[0].companyId = "missing";
    expect(stateSchema.safeParse(unknown).success).toBe(false);
  });
  it("only publishes own-company jobs and keeps submitted job snapshots unchanged", () => {
    const state = as(submitted(), "employer-brightlabs");
    const updated = { ...state.jobs[0], title: "Updated public role" };
    const result = transition(state, { type: "publish", job: updated });
    expect(result.jobs[0].title).toBe("Updated public role");
    expect(result.applications.at(-1)?.jobTitle).toBe("AI Product Manager");
    expect(() =>
      transition(as(state, "employer-northstar"), { type: "publish", job: updated }),
    ).toThrow();
    expect(() =>
      transition(state, { type: "publish", job: { ...updated, salaryMin: 500, salaryMax: 1 } }),
    ).toThrow();
  });
});

describe("E1 shortlist study", () => {
  const jobA = "20000000-0000-4000-8000-000000000004";
  function loaded(cards: string | null = jobA) {
    let s = as(initialState(), "operator");
    s = transition(s, { type: "load_study" });
    s = transition(s, { type: "study_cards", jobId: cards });
    return as(s, "employer-brightlabs");
  }
  const picks = (s: State) =>
    s.applications
      .filter((x) => x.jobId === jobA)
      .slice(0, 3)
      .map((x) => ({ applicationId: x.id, reason: "Konkretny efekt wdrożenia." }));
  it("loads 12 study applications without outcome decisions", () => {
    const s = loaded();
    const study = s.applications.filter((x) => x.id.startsWith("e1-application-"));
    expect(study).toHaveLength(12);
    expect(study.every((x) => x.stage === "submitted")).toBe(true);
    expect(JSON.stringify(study)).not.toMatch(/continue|reject/);
  });
  it("records exactly three picks with variant and moves stages", () => {
    const s = loaded();
    const next = transition(
      s,
      { type: "shortlist", jobId: jobA, picks: picks(s) },
      "2026-12-06T10:00:00.000Z",
      "list-1",
    );
    expect(next.shortlists[0]).toMatchObject({ jobId: jobA, withCards: true });
    const jobApps = next.applications.filter((x) => x.jobId === jobA);
    expect(jobApps.filter((x) => x.stage === "interview_invited")).toHaveLength(3);
    expect(jobApps.filter((x) => x.stage === "reviewed")).toHaveLength(3);
    expect(stateSchema.parse(next)).toEqual(next);
    expect(() => transition(next, { type: "shortlist", jobId: jobA, picks: picks(s) })).toThrow();
  });
  it("rejects a wrong number of picks and non-operators changing the variant", () => {
    const s = loaded(null);
    expect(() =>
      transition(s, { type: "shortlist", jobId: jobA, picks: picks(s).slice(0, 2) }),
    ).toThrow();
    expect(() => transition(s, { type: "study_cards", jobId: jobA })).toThrow();
    const ok = transition(s, { type: "shortlist", jobId: jobA, picks: picks(s) });
    expect(ok.shortlists[0].withCards).toBe(false);
  });
});
