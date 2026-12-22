// Sanity-checks the data pipeline against the current dataset: duplicates, freshness and specialty mapping.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { findDuplicateCandidates, isStale, mapSpecialty } from '../src/data-pipeline/index.ts'

const load = (p: string) => JSON.parse(readFileSync(join(process.cwd(), 'public', 'data', p), 'utf8'))
const idx = load('doctors/doctors-index.json').items
const terms = load('specialties/medical-terminology.json')
const dups = findDuplicateCandidates(idx.map((d: any) => ({ ...d, name: d.name, cityId: d.cityId, specialtyId: d.specialtyId, hospitalIds: d.hospitalIds })))
console.log(`duplicate candidates needing review: ${dups.length}`)
for (const d of dups.slice(0, 5)) console.log(` ${d.a.name} ~ ${d.b.name}`, d.assessment)
const full = [...load('doctors/doctors-india.json').items, ...load('doctors/doctors-global.json').items]
console.log(`stale records (>180 days): ${full.filter((d: any) => isStale(d.updatedAt, 180, new Date('2026-12-22'))).length}`)
for (const t of ['heart specialist', 'Bone doctor', 'Neurologist', 'general ward nurse']) console.log(`map "${t}" ->`, mapSpecialty(t, terms))
