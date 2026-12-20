import { describe, expect, it, vi, beforeEach } from "vitest";

const { init } = vi.hoisted(() => ({ init: vi.fn() }));
vi.mock("posthog-js", () => ({ default: { init } }));

import { initAnalytics } from "./analytics";

const env = (values: Partial<ImportMetaEnv>) => values as ImportMetaEnv;

describe("initAnalytics", () => {
  beforeEach(() => init.mockClear());

  it("sends nothing when no PostHog key is configured", () => {
    expect(initAnalytics(env({}))).toBe(false);
    expect(initAnalytics(env({ VITE_POSTHOG_KEY: "   " }))).toBe(false);
    expect(init).not.toHaveBeenCalled();
  });

  it("starts PostHog on the EU host with autocapture and without session recording", () => {
    expect(initAnalytics(env({ VITE_POSTHOG_KEY: "phc_test" }))).toBe(true);
    expect(init).toHaveBeenCalledWith(
      "phc_test",
      expect.objectContaining({
        api_host: "https://eu.i.posthog.com",
        autocapture: true,
        capture_pageview: "history_change",
        disable_session_recording: true,
        disable_external_dependency_loading: true,
      }),
    );
  });
});
