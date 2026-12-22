# Static version: limitations

- **No server-side submission.** Appointment requests need an external form service (or fall back to an email draft). There is no queue, reference database or status tracking.
- **No live availability, confirmation, rescheduling, cancellation, payments, accounts or notifications.** The UI states this and never shows slots.
- **Client-side search.** The doctor index downloads to the browser. This is fine for thousands of records, but large global directories need sharding or a search service.
- **Pre-rendered meta, client-rendered content.** Each route has a real HTML file with unique meta tags and a short summary, but page content is rendered by JavaScript. Search engines that run JavaScript will index it fully. For full server-rendered HTML, add a prerender step (for example a headless render of each route) or move to SSR.
- **Unknown paths return HTTP 404 with the app shell.** GitHub Pages serves `404.html` for deep links that were not pre-generated (for example `/doctors/?q=…` works because it is the pre-generated `/doctors/`). Newly added records appear after rebuilding.
- **Demo data.** All current doctors and hospitals are fictional and not indexed.
- **No authentication.** Profile claiming is a manual email workflow.
- **Data freshness is a build-time property.** Updating a profile requires re-running the data export and deploying.
- **Google Fonts** is the only third-party request at load. Self-host the fonts for stricter privacy.
- **Medical content** is marked "editorial draft" until reviewed by qualified clinicians.
