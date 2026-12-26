# mydoctar: global healthcare discovery and consultancy platform

A static, frontend-first website for discovering doctors and hospitals worldwide and requesting appointments through a coordination team.
Built with React 19, TypeScript, Vite, Tailwind CSS 4 and Lucide icons. All directory data is loaded from JSON in `public/data/`.

> **The bundled records are fictional.** Every doctor and hospital is flagged `isDemo: true`, labelled "Demonstration record" in the UI, set to `noindex`, and excluded from the sitemap. Replace them with real, licensed and verified data before launch (see `docs/DATA-COLLECTION.md`).

## Quick start

```powershell
npm install
npm run dev          # http://localhost:5173
npm run validate:data  # schema + referential-integrity check of every dataset
npm run typecheck
npm run build        # type-check, bundle, then generate static routes, sitemap.xml, robots.txt, 404.html
npm run preview
```

Requires Node 20+.

## What is included

| Area | Where |
| --- | --- |
| Design tokens (navy / teal, light and dark) | `src/index.css` |
| Pages (home, directory, profiles, locations, services, library, legal) | `src/pages/` |
| Reusable components (Header, GlobalSearch, DoctorCard, FilterSidebar, DoctorSearch, DoctorProfile, HospitalProfile, DoctorComparison, AppointmentForm, ContactSection, LocationSelector, Breadcrumbs, ThemeToggle, Footer …) | `src/components/` |
| Data service (fetch, cache, partition loading) | `src/lib/data.ts` |
| Search engine (typo tolerance, synonyms, aliases, ranking, suggestions) | `src/lib/search.ts` |
| Medical terminology and specialty mapping | `public/data/specialties/medical-terminology.json` |
| Zod schemas and inferred types | `src/types/schemas.ts` |
| SEO (meta, canonical, JSON-LD) | `src/lib/seo.ts`, `scripts/postbuild.mjs` |
| Doctor data collection toolkit | `src/data-pipeline/`, `docs/DATA-COLLECTION.md` |
| Site configuration and navigation | `src/config/site.ts` |

### Feature summary

- Doctor search by name, specialty, subspecialty, condition, treatment, hospital, country, state, city, experience, qualification, language, consultation type and verification status. Case-insensitive, typo-tolerant, synonym-aware ("heart specialist" finds cardiologists, "bone doctor" finds orthopaedic specialists, "brain specialist" finds neurologists). Query, filters, sort and page live in the URL, so results are shareable.
- Profiles for every doctor and hospital with career timeline, verification panel, sources, registration and "Not provided" markers. Missing data is never invented.
- Hierarchical specialties, a location hierarchy that does not assume every country has states (Singapore goes straight to its city), country information, and a map-ready SVG city plot.
- Appointment request workflow (4 steps, validation, honeypot, consent, acknowledgement and error states). A request is clearly *not* a confirmed booking, and no availability slots are ever shown.
- Compare up to three doctors, expertise explorer, recently viewed (localStorage), profile-claim interface, teleconsultation and second-opinion pages, health knowledge centre.

## Real data: Jharkhand hospitals and the doctor import path

- **Hospitals (real, community-sourced).** 1,116 hospitals, clinics and dental clinics in Jharkhand come from OpenStreetMap (ODbL, credit shown on each page). They are unverified, carry no departments or accreditation, and only the ones with a phone or website are indexable. Refresh with:
  ```powershell
  node scripts/collect/osm-hospitals.mjs IN-JH
  node scripts/collect/build-staging.mjs IN-JH
  npx tsx scripts/import-hospitals.ts
  ```
  The staged file (`data-staging/`) also holds 900+ health centres that are intentionally not imported.
- **Doctors (250 real, unverified).** Collected from first-party pages that publish their own rosters: 54 AIIMS Deoghar faculty (`scripts/collect/aiims-deoghar.mjs`), 43 Paras HEC Hospital Ranchi consultants (`paras-ranchi.mjs`), 26 Sheikh Bhikhari Medical College Hazaribagh, 22 Wellmark Hospital Bokaro and 23 Narayana Jamshedpur doctors (`more-jharkhand.mjs`), and 60 in Dhanbad (Patliputra, Asian, Alkari Devi) plus 22 at Sadar Hospital Koderma (`dhanbad-koderma.mjs`). Only name, designation, department and qualifications are kept. Photos, phone numbers, fees and registration numbers are not published; registration numbers stay in `data-staging/` for later checking against the council registers. The importer treats these as `consent=public-listing`, which needs an official `source_url`. Skipped: RIMS Ranchi (invalid site certificate), CIP Ranchi (blocks automated access), Medanta, Orchid, MGM Jamshedpur and KMM/MJM Bokaro (sites did not load from the collection environment). Tata Main Hospital and SNMMCH Dhanbad have no official roster page that was found. The Koderma list comes from the district portal and gives posts but no qualifications.
- **More doctors.** There is no open dataset of doctor profiles or photos. Collect them with consent (see `docs/DATA-COLLECTION.md`), fill `docs/templates/doctors-template.csv`, then run `npx tsx scripts/import-doctors.ts your.csv jharkhand`. The importer enforces consent, requires a credit and licence for photos, hides registration numbers unless allowed, marks everyone unverified, and queues possible duplicates for review instead of merging them.
- Cities for Jharkhand are the 24 district headquarters. A hospital is assigned to the nearest one, so its city is approximate.
- Do not re-run `scripts/generate-demo-data.mjs` once real data is in: it regenerates the demo files and would overwrite the location files. Re-run the import scripts afterwards if you ever do.

## Configuration

| Setting | How |
| --- | --- |
| Site name, nav, limits | `src/config/site.ts` |
| Public site URL (canonical, sitemap) | env `SITE_URL` (postbuild) and `VITE_SITE_URL` (runtime) |
| Sub-path hosting (GitHub project pages) | env `BASE_PATH=/repo-name/` |
| Enquiry endpoint | `public/data/appointments/appointment-config.json` → `submission.endpoint`, or env `VITE_ENQUIRY_ENDPOINT` |
| Enquiry email, WhatsApp | same config file → `contact`. WhatsApp is hidden until `whatsappNumber` is set (digits with country code). |
| Allow search engines to index demo records | env `VITE_INDEX_DEMO=true` (not recommended) |

### Connecting appointment submissions

With no endpoint configured, "Send appointment request" opens a pre-filled **email draft** to `contact.email`, and the form says so. To submit directly, set `submission.endpoint` to a secure form service URL that accepts JSON `POST` (for example a Formspree or Basin form, or your own function). The payload has `status: "requested-not-confirmed"` and contains only the form fields, never medical records. Replace the placeholder `enquiries@mydoctar.example` address before launch.

## Deploying to GitHub Pages

1. Push to a GitHub repository whose default branch is `main`.
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. The workflow in `.github/workflows/deploy.yml` validates the data and builds with the right `BASE_PATH` and `SITE_URL`, then publishes `dist/`.
4. For a custom domain or a user site (`user.github.io`), set `BASE_PATH=/` and `SITE_URL` to the real origin in the workflow.

**Routing.** The app uses `BrowserRouter` with clean URLs. `scripts/postbuild.mjs` writes a real `index.html` for each of ~130 known routes (every doctor, hospital, specialty, country, state, city, article and service) with its own title, description, canonical and Open Graph tags, and also writes `404.html` as an SPA fallback for any other deep link. Direct navigation therefore works after static deployment. Locally, `npm run build && npm run preview` behaves the same way.

## Documentation

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): structure, data model, search, lazy loading, SEO, accessibility, privacy.
- [`docs/BACKEND-INTEGRATION.md`](docs/BACKEND-INTEGRATION.md): how to move to APIs and a backend.
- [`docs/DATA-COLLECTION.md`](docs/DATA-COLLECTION.md): data sources, verification workflow and rules.
- [`docs/STATIC-LIMITATIONS.md`](docs/STATIC-LIMITATIONS.md): what a static version cannot do.

## Adding data

Edit the JSON files under `public/data/`, then run `npm run validate:data`. The demo records come from `scripts/generate-demo-data.mjs` and `scripts/generate-content.mjs`. Once you have real data, delete these scripts and maintain the JSON directly or through your import pipeline. Adding a specialty requires only a new entry in `specialties.json` (and subspecialties / terminology); no component changes.
