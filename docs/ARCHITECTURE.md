# Architecture

## Layers

```
public/data/        static JSON datasets (the only source of directory content)
src/types/          zod schemas → inferred TypeScript types (validation + types in one place)
src/lib/data.ts     data service: fetch + cache + partition loading (swap for an API client later)
src/lib/search.ts   search engine and suggestions (pure functions)
src/lib/seo.ts      per-page meta, canonical, JSON-LD
src/context/        theme, comparison selection, shared taxonomy
src/components/     reusable UI
src/pages/          route components
src/content/        copy for services and legal pages (not directory data)
src/data-pipeline/  internal data-collection building blocks (not in the public bundle)
scripts/            data generation/validation, static route generation
```

## Data model

IDs are stable strings. Relationships are by ID and never duplicated.

- **Doctor** → `specialtyId`, `subspecialtyIds[]`, `hospitalIds[]`, `locations[]` (city/country IDs), `qualifications[]`, `training[]`, `registrations[]`, `publications[]`, `sources[]`, `verification`.
- **Hospital** → `address.{cityId,stateId,countryId}`, `departments[]` (specialty IDs). A hospital's doctors are *derived* from doctors' `hospitalIds`, not stored on the hospital.
- **Location** → continent → country → (optional) state → city. `states.stateId` is nullable on cities and `country.subdivisionLabel` is nullable, so countries with a different structure fit without code changes.
- **Terminology** → entries map lay terms, aliases, conditions and procedures to a specialty; `synonymGroups` expands tokens.

### Lazy loading and scale

- `doctors-index.json` is a light record per doctor (what search and cards need). Full profiles live in partition files (`doctors-india.json`, `doctors-global.json`). Opening a profile fetches the index entry's partition only.
- Search runs on the index. To scale to very large directories, shard the index by country/continent (`doctors-index-<region>.json`), load the shard the user chooses, and move ranking to a server or a static search index (Pagefind, Orama). `data.ts` is the only file that would change.
- Results are paginated (12 per page). Routes are code-split (`React.lazy`).
- Responses are cached in memory per session.

### Validation

`src/types/schemas.ts` defines every dataset. `npm run validate:data` checks schemas, unknown references, duplicate IDs/slugs, partition/index consistency, and that any verified status carries a verification date. In development the data service also validates each file on load. CI runs it before building.

## Search

1. Normalise (case, diacritics, punctuation) and repair typos in filler words ("docter").
2. Find the longest phrase matching lay terms/aliases/specialty names ("bone doctor" → Orthopaedics), allowing small typos on single words.
3. Remaining tokens must match fields with weights (name 10, specialty 8, subspecialty 6, conditions/procedures/city 5, interests/hospital 4, region/qualification 3, language 2). A token matches exactly, by prefix, by synonym group, or within an edit distance of 1 to 2 depending on length.
4. Sort by relevance (default), experience or name. Filters are applied on the index.

Suggestions combine specialties, doctors, hospitals, cities, conditions and procedures. The search is a routing aid, not a diagnostic tool.

## Appointment workflow

`AppointmentForm` is a four-step form (doctor/specialty → hospital/location → consultation → details) with validation, accessible error summary, honeypot, consent and acknowledgement. Submission is behind `appointment-config.json`:

- `endpoint` set → `POST` JSON, success and failure states.
- empty → opens a mailto draft and says so.

Requests are labelled `requested-not-confirmed`. Nothing in the UI displays slots or implies a booking.

## SEO

`useSeo` sets title, description, canonical, robots, Open Graph and JSON-LD on navigation. `scripts/postbuild.mjs` pre-renders the same meta per route into static HTML, plus `sitemap.xml`, `robots.txt` and `404.html`. JSON-LD is deliberately conservative: `Physician` includes name, specialty and city only, with no ratings, availability or unverified affiliations. Demo records are `noindex` and omitted from the sitemap.

## Accessibility and performance

Skip link, landmarks, visible focus, keyboard-operable combobox and menus, labelled controls, `aria-live` result counts, error summaries linked to fields, reduced-motion support, contrast-checked palette in both themes, responsive down to 320px. No raster images are loaded (avatars are generated, the map is SVG), fonts are the only third-party asset.

## Privacy

localStorage holds only: theme, recently viewed profile slugs, comparison selection. No patient information is stored in the browser or in the JSON. Enquiry payloads contain only the form fields, and the form asks users not to include medical details.
