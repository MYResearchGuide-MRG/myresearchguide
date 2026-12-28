// Start loading analytics independently so hydration never waits for the SDK.
async function startAnalytics(key: string) {
  const { default: posthog } = await import("posthog-js");
  posthog.init(key, {
    api_host: "/ingest",
    ui_host: "https://us.posthog.com",
    defaults: "2025-05-24", // pageviews on client-side route changes, pageleave
    persistence: "localStorage+cookie",
    capture_pageleave: true,
    autocapture: true, // link/button clicks, so handbook + community links are tracked
    disable_session_recording: true,
  });

  // The PostHog project is shared with the personal site: tag every event so
  // the two can be split (filter `site = myresearchguide`).
  posthog.register({ site: "myresearchguide" });
}

const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
if (key) {
  void startAnalytics(key).catch(() => {
    console.warn("Analytics could not be loaded.");
  });
}
