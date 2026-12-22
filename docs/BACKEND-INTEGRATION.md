# Future backend integration

The UI depends only on the functions exported from `src/lib/data.ts`. Replace their internals and the pages keep working.

| Today (static) | Later |
| --- | --- |
| `loadDoctorIndex()` reads `doctors-index.json` | `GET /api/doctors?q=&specialty=&country=&page=` (server-side search and pagination) |
| `loadDoctor(slug)` reads a partition file | `GET /api/doctors/{slug}` |
| `loadHospital(slug)` | `GET /api/hospitals/{slug}` |
| `loadTaxonomy()` (specialties, locations) | `GET /api/taxonomy` (cache aggressively) |
| Appointment `POST` to a form service | `POST /api/appointment-requests` |
| mailto fallback | removed once the endpoint exists |
| Search in the browser (`search.ts`) | Postgres full-text + trigram, OpenSearch/Meilisearch, or Algolia, with the same synonym file |

Set `VITE_DATA_BASE` to point `fetchJson` at another origin or an API gateway without code changes.

## Suggested service boundaries

1. **Directory API**: doctors, hospitals, taxonomy. Source of truth is a database loaded by the data pipeline; the JSON export in `src/data-pipeline` keeps static builds possible.
2. **Enquiry service**: receives requests, assigns a reference, notifies the coordination team, stores minimal data with retention limits.
3. **Provider coordination**: status model `requested → provider-contacted → confirmed | alternative-offered | declined | expired`. Only `confirmed` is shown to patients as a booking.
4. **Auth and accounts**: optional patient accounts (history, reschedule, cancel), doctor accounts (profile claiming), admin console (verification queue).
5. **Notifications**: email/SMS/WhatsApp templates triggered by status changes.
6. **Payments**: add only when needed, via a hosted provider (no card data touches this app).
7. **Availability**: integrate hospital scheduling systems per provider; show slots only when read live from the provider's system. Never infer them.

## Extension points already in the model

- Doctor `verification`, `sources[]`, `imageSource`, `registrations[]`, `updatedAt` are the fields an admin workflow will write.
- `appointment-config.json` lists future capabilities and holds submission mode.
- Hospital `geo` is stored for a future map view (`CityMap` can be replaced by Leaflet/MapLibre).
- Claim-profile page is a manual workflow now; replace its submit handler with an authenticated API call.

## Security notes for the backend

Validate every request server-side with the same zod schemas; rate-limit and captcha the enquiry endpoint; encrypt stored enquiries; log access; honour deletion requests; never expose registration numbers unless the record's `numberDisplay` is `public`.
