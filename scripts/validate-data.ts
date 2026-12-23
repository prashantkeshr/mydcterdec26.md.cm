// Validates every dataset against its schema and checks referential integrity.
// Run: npm run validate:data
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import * as S from '../src/types/schemas.ts'

const root = join(process.cwd(), 'public', 'data')
const load = (p: string) => JSON.parse(readFileSync(join(root, p), 'utf8'))
let errors = 0
const fail = (m: string) => { errors++; console.error('✗', m) }
const check = (p: string, schema: any) => { const r = schema.safeParse(load(p)); if (!r.success) fail(`${p}: ${r.error.issues.slice(0, 3).map((i: any) => i.path.join('.') + ' ' + i.message).join('; ')}`); return r.success ? r.data : null }

const specs = check('specialties/specialties.json', S.wrap(S.specialtySchema))
const subs = check('specialties/subspecialties.json', S.wrap(S.subspecialtySchema))
check('specialties/medical-terminology.json', S.terminologySchema)
check('locations/continents.json', S.wrap(S.continentSchema))
const countries = check('locations/countries.json', S.wrap(S.countrySchema))
const states = check('locations/states.json', S.wrap(S.stateSchema))
const cities = check('locations/cities.json', S.wrap(S.citySchema))
const hIdxRaw = load('hospitals/hospitals-index.json'), dIdxRaw = load('doctors/doctors-index.json')
const hIdx = check('hospitals/hospitals-index.json', S.wrap(S.hospitalIndexSchema))
const dIdx = check('doctors/doctors-index.json', S.wrap(S.doctorIndexSchema))
const partFiles = (dir: string, idx: any) => Object.values(idx?.partitions ?? {}) as string[]
const hFull = partFiles('hospitals', hIdxRaw).flatMap((f) => check('hospitals/' + f, S.wrap(S.hospitalSchema))?.items ?? [])
const dFull = partFiles('doctors', dIdxRaw).flatMap((f) => check('doctors/' + f, S.wrap(S.doctorSchema))?.items ?? [])
check('content/articles.json', S.wrap(S.articleSchema))
check('content/faqs.json', S.wrap(S.faqSchema))
check('sources/data-sources.json', S.wrap(S.sourceSchema))
check('appointments/appointment-config.json', S.appointmentConfigSchema)

const ids = (a?: any) => new Set((a?.items ?? []).map((x: any) => x.id))
const sp = ids(specs), sb = ids(subs), co = ids(countries), st = ids(states), ci = ids(cities), hs = ids(hIdx), ds = ids(dIdx)
const need = (set: Set<string>, id: string | null, what: string) => { if (id && !set.has(id)) fail(`${what}: unknown id "${id}"`) }
const dup = (arr: any[], what: string) => { const s = new Set(); for (const x of arr) { if (s.has(x.id) || s.has(x.slug)) fail(`${what}: duplicate id/slug ${x.id}`); s.add(x.id); s.add(x.slug) } }
dup(dIdx?.items ?? [], 'doctors'); dup(hIdx?.items ?? [], 'hospitals')
for (const d of dIdx?.items ?? []) { need(sp, d.specialtyId, d.id); d.subspecialtyIds.forEach((x: string) => need(sb, x, d.id)); d.hospitalIds.forEach((x: string) => need(hs, x, d.id)); need(ci, d.cityId, d.id); need(co, d.countryId, d.id); need(st, d.stateId, d.id) }
for (const h of hIdx?.items ?? []) { need(ci, h.cityId, h.id); need(co, h.countryId, h.id); h.departments.forEach((x: string) => need(sp, x, h.id)) }
for (const c of cities?.items ?? []) { need(co, c.countryId, c.id); need(st, c.stateId, c.id) }
for (const s of states?.items ?? []) need(co, s.countryId, s.id)
if (dFull.length !== (dIdx?.items.length ?? 0)) fail('doctor partitions and index differ in size')
if (hFull.length !== (hIdx?.items.length ?? 0)) fail('hospital partitions and index differ in size')
for (const d of dFull) if (!ds.has(d.id)) fail(`full doctor ${d.id} missing from index`)
for (const d of dFull) if (d.verification.status !== 'unverified' && !d.verification.verifiedAt) fail(`${d.id}: verified status without a verification date`)
for (const d of dFull) if (d.sources.length === 0) fail(`${d.id}: no source attribution`)
console.log(errors ? `\n${errors} problem(s) found` : '✓ All datasets valid')
process.exit(errors ? 1 : 0)
