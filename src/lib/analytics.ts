import posthog from "posthog-js";

/**
 * Optional product analytics for the published E1 test site.
 *
 * Runs only when VITE_POSTHOG_KEY is set at build time (Netlify production).
 * Local development, tests and participant packages build without it and send nothing.
 * Autocapture records page views and clicks on interface elements. Typed text is never
 * captured by Autocapture; areas with free text written by recruiters are marked
 * `ph-no-capture`. Session recording, surveys and extra remote scripts stay off.
 */
export function initAnalytics(env: ImportMetaEnv = import.meta.env): boolean {
  const key = env.VITE_POSTHOG_KEY?.trim();
  if (!key) return false;
  posthog.init(key, {
    api_host: env.VITE_POSTHOG_HOST?.trim() || "https://eu.i.posthog.com",
    autocapture: true,
    capture_pageview: "history_change",
    capture_pageleave: true,
    persistence: "localStorage",
    person_profiles: "identified_only",
    disable_session_recording: true,
    disable_surveys: true,
    disable_external_dependency_loading: true,
    advanced_disable_flags: true,
  });
  return true;
}
