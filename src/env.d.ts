interface ImportMetaEnv {
  /** PostHog project API key (public, write-only); unset disables analytics. */
  readonly VITE_POSTHOG_KEY?: string;
  /** PostHog ingestion host; defaults to the EU cloud. */
  readonly VITE_POSTHOG_HOST?: string;
}
