# Doctor data collection architecture

`src/data-pipeline/index.ts` provides tested building blocks. `npm run pipeline:check` exercises them against the current dataset.

| Stage | Building block | Notes |
| --- | --- | --- |
| 1 Source manager | `public/data/sources/data-sources.json` | Each source records type, licence, permitted use, robots review and status. A source is `planned` until its terms are reviewed. |
| 2 Authorised import | `RawDoctorRecord` + `SourceAttribution` | Every imported record carries `sourceId`, URL, retrieval time and licence. |
| 3 Extraction and normalisation | `normaliseName`, `normaliseDegree`, `normaliseText` | Deterministic cleanup. AI may help extract text, but its output is a suggestion. |
| 4 Specialty mapping | `mapSpecialty` | Uses `medical-terminology.json`. Returns confidence and `needsReview`. |
| 5 Duplicate detection | `assessDuplicate`, `findDuplicateCandidates` | Never merges. Names alone cannot reach "likely-same"; registration number (same authority) or ORCID is required. |
| 6 Hospital matching | `matchHospital` | Exact normalised match within the city, otherwise "ambiguous" or "none" for review. |
| 7 Identity resolution | `IdentityKey` + human decision | Uncertain identities stay separate until a reviewer decides. |
| 8 Verification workflow | `applyVerification` | Requires method, named human checker and timestamp. AI/bots are rejected as checkers. Statuses: unverified, partially-verified, professionally-verified, doctor-claimed. |
| 9 Image licensing | `canShowPhoto` | A photo is shown only with a credit and licence. Otherwise initials are used. |
| 10 Update monitoring | `isStale`, `updatedAt`, `verifiedAt` | Re-check on a schedule. Stale records can be flagged in the UI. |
| 11 JSON export | `exportPartitions` + `validate:data` | Writes partitioned files then validates before publishing. |

## Rules

- Use only authorised APIs, licensed datasets, permitted extraction, or submissions from the doctor.
- Respect robots.txt, terms of service, copyright and privacy law. Do not scrape restricted sources.
- Keep source attribution and timestamps for every record. Preserve registration jurisdiction.
- Do not describe third-party profiles as company partners.
- Display registration numbers only when appropriate (`numberDisplay: public`).
- AI may classify and extract. It cannot certify credentials.

## Typical run

1. Add the source to `data-sources.json` and record the licence decision.
2. Import raw rows into `RawDoctorRecord[]`.
3. Normalise, map specialties, match hospitals, find duplicate candidates.
4. A reviewer resolves candidates and low-confidence mappings.
5. Convert accepted rows to `Doctor` records with `verification.status = "unverified"`.
6. A human verifies against the regulator or other authority and calls `applyVerification`.
7. Export partitions and the index, run `npm run validate:data`, deploy.

## Implemented collectors and importers

| Script | Purpose |
| --- | --- |
| `scripts/collect/osm-hospitals.mjs <ISO3166-2>` | Downloads facilities for a state from OpenStreetMap (ODbL). Works for any Indian state, e.g. `IN-BR`. |
| `scripts/collect/build-staging.mjs` | Cleans, de-duplicates and classifies the raw download into `data-staging/`. Not published. |
| `scripts/import-hospitals.ts` | Idempotent import of staged hospitals into `public/data` with partitions per city. |
| `scripts/import-doctors.ts` | CSV import for consented doctor submissions with the safety rules above. |

### Verifying doctors for a new state

Look each doctor up on the National Medical Commission Indian Medical Register and the state council register, then record the result with `applyVerification` (named human reviewer, method, date). Do not bulk-scrape those registers or third-party listing sites.

### Doctors collected so far (Jharkhand)

| Source | Doctors | Notes |
| --- | --- | --- |
| AIIMS Deoghar official faculty pages | 54 | Clinical departments only; no contact details or photos |
| Paras HEC Hospital Ranchi official doctors page | 43 | Registration numbers staged, not published |
| Sheikh Bhikhari Medical College, Hazaribagh, teaching staff page | 26 | Designation and department only; no qualifications published. The college also posts a newer PDF list (Sept 2026) that could not be read automatically |
| Wellmark Hospital, Bokaro, consultants section | 22 | Role only; no qualifications published |
| Narayana Health doctor directory, Jamshedpur | 23 | Qualifications published; one entry located in Bangalore was left out |
| Patliputra Multispeciality Hospital, Dhanbad, doctors page | 34 | Qualifications published; consulting timings not copied. Radiology, physiotherapy and a general CMO left out. Dr. Rahul Kumar (cardiology) held back: same name and specialty as Wellmark Bokaro, one person or two is unconfirmed |
| Asian Hospital Dhanbad, find-a-doctor and profile pages | 23 | Qualifications from each profile; radiology and pathology left out |
| Alkari Devi Hospital, Dhanbad, doctors page | 3 | Dr. Santosh Kumar (general surgery) held back: also on the Patliputra list, identity unconfirmed |
| Koderma district portal, Sadar Hospital staff list | 22 | Posts only, no qualifications; date of the list not shown |
| Manipal Hospitals Ranchi, official doctors list (5 pages) | 34 | Qualifications published. Emergency, transfusion, radiology and microbiology staff left out; Dr. Dhananjay Kumar and Dr. Shekhar Swaroop held back as possible duplicates |
| Santevita Hospital Ranchi, Find a Doctor and profile pages | 35 | Qualifications from each profile; clinical psychologist left out; Dr. Pawan Kumar held back as a possible duplicate |

To add a hospital: copy `scripts/collect/paras-ranchi.mjs`, change the source and rows, run it, then `npx tsx scripts/import-doctors.ts <csv> jharkhand`. Check the site's robots.txt and terms first. Do not use Practo, Justdial, Google Maps or similar aggregators.
