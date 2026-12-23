// Imports doctor profiles from a CSV (see docs/templates/doctors-template.csv) into public/data.
//   npx tsx scripts/import-doctors.ts path/to/doctors.csv [partition]     (default partition: jharkhand)
// Safety rules enforced here:
//  - rows without consent=yes are skipped, EXCEPT consent=public-listing: facts an institution itself publishes
//    on an official page (needs source_url). These never keep photos, contact details or bios.
//  - every imported doctor is "unverified" until a human runs the verification workflow
//  - photos are kept only with a credit AND licence
//  - registration numbers are published only if show_registration_number=yes
//  - possible duplicates go to data-staging/review-queue.json and are never merged automatically
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { assessDuplicate } from '../src/data-pipeline/index.ts'
import { doctorSchema } from '../src/types/schemas.ts'

const [csvPath, partition = 'jharkhand'] = process.argv.slice(2)
if (!csvPath) { console.error('Usage: npx tsx scripts/import-doctors.ts <file.csv> [partition]'); process.exit(1) }
const D = join(process.cwd(), 'public', 'data')
const rd = (p: string) => JSON.parse(readFileSync(join(D, p), 'utf8'))
const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const norm = (s: string) => slug(s).replace(/-/g, ' ')

function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = []; let row: string[] = [], cur = '', q = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (q) { if (c === '"' && text[i + 1] === '"') { cur += '"'; i++ } else if (c === '"') q = false; else cur += c }
    else if (c === '"') q = true
    else if (c === ',') { row.push(cur); cur = '' }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur); cur = ''; if (row.some((x) => x.trim())) rows.push(row); row = [] }
    else cur += c
  }
  if (cur || row.length) { row.push(cur); if (row.some((x) => x.trim())) rows.push(row) }
  const [head, ...body] = rows
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? '').trim()])))
}
const list = (s: string) => s.split(';').map((x) => x.trim()).filter(Boolean)

const specialties = rd('specialties/specialties.json').items, subs = rd('specialties/subspecialties.json').items
const cities = rd('locations/cities.json').items, hospIdx = rd('hospitals/hospitals-index.json').items
const index = rd('doctors/doctors-index.json')
const existingFull: any[] = Object.values(index.partitions as Record<string, string>).flatMap((f) => rd('doctors/' + f).items)
const findSpec = (t: string) => specialties.find((s: any) => [s.id, s.name, ...s.aliases, ...s.layTerms].some((x: string) => norm(x) === norm(t)))

// Names a human has compared against the source page and confirmed are different people (see scripts/collect/reviewed-distinct.json)
const reviewedDistinct = new Set<string>((() => { try { return JSON.parse(readFileSync(join(process.cwd(), 'scripts', 'collect', 'reviewed-distinct.json'), 'utf8')).names } catch { return [] } })())
const added: any[] = []; const review: any[] = []; const errors: string[] = []
const rows = parseCsv(readFileSync(csvPath, 'utf8'))
rows.forEach((r, n) => {
  const label = `row ${n + 2} (${r.name || 'no name'})`
  const fail = (m: string) => errors.push(`${label}: ${m}`)
  const listing = r.consent.toLowerCase() === 'public-listing'
  if (listing && !/^https:\/\//.test(r.source_url)) return fail('public-listing rows need an https source_url')
  if (!listing && r.consent.toLowerCase() !== 'yes') return fail('skipped, consent is not "yes"')
  if (listing) { r.photo_url = ''; r.bio = '' }
  if (!r.name) return fail('name is required')
  const spec = findSpec(r.specialty); if (!spec) return fail(`unknown specialty "${r.specialty}"`)
  const hosp = list(r.hospital_slugs).map((s) => hospIdx.find((h: any) => h.slug === s)); if (hosp.some((h) => !h)) return fail('unknown hospital slug in hospital_slugs')
  const city = hosp[0] ? cities.find((c: any) => c.id === hosp[0].cityId) : cities.find((c: any) => norm(c.name) === norm(r.city))
  if (!city) return fail('could not resolve city (give hospital_slugs or a known city)')
  const subIds = list(r.subspecialties).map((t) => subs.find((s: any) => s.specialtyId === spec.id && norm(s.name) === norm(t))?.id).filter(Boolean)
  const name = /^dr\.?\s/i.test(r.name) ? r.name : `Dr. ${r.name}`
  const regNo = r.registration_number || null
  const dup = [...existingFull, ...added].map((e) => ({ e, a: assessDuplicate({ name: e.name, cityId: e.locations[0]?.cityId, specialtyId: e.specialtyId, registrationNumber: e.registrations[0]?.number, registrationAuthority: e.registrations[0]?.authority, hospitalIds: e.hospitalIds }, { name, cityId: city.id, specialtyId: spec.id, registrationNumber: regNo, registrationAuthority: r.registration_authority || null, hospitalIds: hosp.map((h: any) => h.id) }) }))
    .filter((x) => x.a.decision !== 'distinct' && !x.e.isDemo && !(x.e.slug === slug(name) && r.source_url && x.e.sources?.[0]?.url === r.source_url))
  if (dup.length && !reviewedDistinct.has(name)) { review.push({ row: n + 2, name, matches: dup.map((x) => ({ id: x.e.id, name: x.e.name, ...x.a })) }); return fail('possible duplicate, sent to review queue') }
  let s = slug(name); const used = new Set([...existingFull.filter((e) => !(e.slug === slug(name) && r.source_url && e.sources?.[0]?.url === r.source_url)), ...added].map((e) => e.slug)); if (used.has(s)) s += '-' + slug(city.name); if (used.has(s)) s += '-' + (n + 2)
  const photoOk = /^https:\/\//.test(r.photo_url) && r.photo_credit && r.photo_licence
  const quals = list(r.qualifications).map((q) => { const [degree, institution, year] = q.split('|'); return { degree: degree.trim(), institution: institution?.trim() || null, country: 'India', year: year ? Number(year) : null } })
  const today = (r.retrieved_on || new Date().toISOString().slice(0, 10))
  const doc = {
    id: `d-${s.replace(/^dr-/, '')}`, slug: s, isDemo: false, name, title: r.title || `Consultant ${spec.name}`, gender: r.gender || null,
    photo: photoOk ? r.photo_url : null, bio: r.bio || null, specialtyId: spec.id, subspecialtyIds: subIds,
    qualifications: quals, training: [], positions: [], experienceYears: r.experience_years ? Number(r.experience_years) : null, experienceBasis: 'unverified',
    memberships: [], teaching: [], clinicalInterests: [], conditions: [], procedures: [],
    consultation: { types: list(r.consultation_types).filter((t) => t === 'in-person' || t === 'online'), languages: list(r.languages), fee: null },
    hospitalIds: hosp.map((h: any) => h.id),
    locations: (hosp.length ? hosp : [null]).map((h: any, k: number) => ({ label: h?.name ?? city.name, hospitalId: h?.id ?? null, address: null, cityId: city.id, countryId: city.countryId, primary: k === 0 })),
    awards: [], publications: [], conferences: [],
    registrations: r.registration_authority ? [{ authority: r.registration_authority, number: r.show_registration_number.toLowerCase() === 'yes' ? regNo : null, jurisdiction: r.registration_jurisdiction || city.countryId, year: null, numberDisplay: r.show_registration_number.toLowerCase() === 'yes' && regNo ? 'public' : 'not-collected' }] : [],
    verification: { status: 'unverified', verifiedAt: null, method: null, notes: listing ? 'Listed from the institution\'s own published faculty page. Not yet checked against the medical council register by mydoctar.' : 'Submitted profile. Credentials have not yet been checked by mydoctar.' },
    sources: [{ sourceId: listing ? 'src-official-sites' : 'src-doctor-submitted', url: r.source_url || null, retrievedAt: today, note: r.source_name || 'Doctor-submitted profile' }],
    imageSource: photoOk ? { credit: r.photo_credit, licence: r.photo_licence, url: null } : null,
    updatedAt: today, partition,
  }
  const parsed = doctorSchema.safeParse(doc); if (!parsed.success) return fail('schema: ' + parsed.error.issues[0].path.join('.') + ' ' + parsed.error.issues[0].message)
  if (r.photo_url && !photoOk) errors.push(`${label}: photo dropped, credit and licence are both required`)
  added.push(doc)
})

if (added.length) {
  const file = `doctors/doctors-${partition}.json`
  let cur: any[] = []; try { cur = rd(file).items } catch { /* new partition */ }
  const items = [...cur.filter((d) => !added.some((a) => a.id === d.id)), ...added]
  writeFileSync(join(D, file), JSON.stringify({ version: 1, items }, null, 1) + '\n')
  const ix = (d: any) => ({ id: d.id, slug: d.slug, name: d.name, title: d.title, gender: d.gender, specialtyId: d.specialtyId, subspecialtyIds: d.subspecialtyIds, hospitalIds: d.hospitalIds, cityId: d.locations[0].cityId, stateId: cities.find((c: any) => c.id === d.locations[0].cityId)?.stateId ?? null, countryId: d.locations[0].countryId, languages: d.consultation.languages, consultationTypes: d.consultation.types, experienceYears: d.experienceYears, qualifications: d.qualifications.map((q: any) => q.degree), conditions: d.conditions, procedures: d.procedures, interests: d.clinicalInterests, verificationStatus: d.verification.status, partition: d.partition, isDemo: false })
  index.items = [...index.items.filter((d: any) => !added.some((a) => a.id === d.id)), ...added.map(ix)]
  index.partitions = { ...index.partitions, [partition]: `doctors-${partition}.json` }; index.generatedAt = new Date().toISOString().slice(0, 10)
  writeFileSync(join(D, 'doctors/doctors-index.json'), JSON.stringify(index, null, 1) + '\n')
}
if (review.length) { mkdirSync('data-staging', { recursive: true }); writeFileSync('data-staging/review-queue.json', JSON.stringify(review, null, 1)) }
console.log(`imported ${added.length} of ${rows.length} rows into partition "${partition}"; ${review.length} need duplicate review`)
errors.forEach((e) => console.log(' -', e))
