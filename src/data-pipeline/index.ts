// Doctor Data Collection System: pure, framework-free building blocks.
// These run in Node (scripts/pipeline-check.ts) or in a future internal admin tool. They are NOT bundled into the public site.
//
// Rules encoded here:
//  - Every record carries source attribution and retrieval time.
//  - Specialty mapping is a suggestion with a confidence level; it never certifies anything.
//  - Duplicate detection never merges automatically. Uncertain pairs go to human review.
//  - A verification status other than "unverified" requires a named human checker, a method and a timestamp. AI cannot be the checker.
import type { Doctor, Terminology, VerificationStatus, Hospital } from '../types/schemas'

export interface SourceAttribution { sourceId: string; url: string | null; retrievedAt: string; licence?: string; note?: string }
export interface RawDoctorRecord {
  sourceRef: SourceAttribution
  name: string; degrees?: string[]; specialtyText?: string; city?: string; country?: string; hospitalName?: string
  registrationNumber?: string; registrationAuthority?: string; orcid?: string; email?: string
}

// --- 2/3. Normalisation -------------------------------------------------------------------------
const TITLES = /^(dr|prof|professor|mr|mrs|ms|miss)\.?\s+/i
export const normaliseName = (s: string) => s.replace(TITLES, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim()
export const normaliseDegree = (s: string) => s.toUpperCase().replace(/[.\s]/g, '')
export const normaliseText = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()

// --- 4. Specialty mapping -----------------------------------------------------------------------
export interface SpecialtySuggestion { specialtyId: string | null; confidence: 'high' | 'low' | 'none'; matchedTerm: string | null; needsReview: boolean }
export function mapSpecialty(text: string | undefined, terms: Terminology): SpecialtySuggestion {
  const t = normaliseText(text ?? '')
  if (!t) return { specialtyId: null, confidence: 'none', matchedTerm: null, needsReview: true }
  const hits = terms.entries.filter((e) => [e.term, ...e.synonyms].some((x) => normaliseText(x) === t))
  const ids = new Set(hits.map((h) => h.specialtyId))
  if (ids.size === 1) return { specialtyId: [...ids][0], confidence: 'high', matchedTerm: hits[0].term, needsReview: false }
  const partial = terms.entries.filter((e) => e.kind !== 'condition' && e.kind !== 'procedure' && t.includes(normaliseText(e.term)))
  const pid = new Set(partial.map((h) => h.specialtyId))
  if (pid.size === 1) return { specialtyId: [...pid][0], confidence: 'low', matchedTerm: partial[0].term, needsReview: true }
  return { specialtyId: null, confidence: 'none', matchedTerm: null, needsReview: true }
}

// --- 5/7. Duplicate detection and identity resolution -------------------------------------------
export interface IdentityKey { name: string; cityId?: string | null; countryId?: string | null; specialtyId?: string | null; registrationNumber?: string | null; registrationAuthority?: string | null; orcid?: string | null; hospitalIds?: string[] }
export interface DuplicateAssessment { score: number; decision: 'distinct' | 'needs-review' | 'likely-same'; reasons: string[] }
/** Strong identifiers (registration number within the same authority, ORCID) decide. Names alone never reach "likely-same". */
export function assessDuplicate(a: IdentityKey, b: IdentityKey): DuplicateAssessment {
  const reasons: string[] = []; let score = 0
  if (a.registrationNumber && b.registrationNumber && a.registrationAuthority === b.registrationAuthority) {
    if (a.registrationNumber === b.registrationNumber) { score += 0.9; reasons.push('same registration number and authority') } else { return { score: 0, decision: 'distinct', reasons: ['different registration numbers under the same authority'] } }
  }
  if (a.orcid && b.orcid) { if (a.orcid === b.orcid) { score += 0.8; reasons.push('same ORCID') } else return { score: 0, decision: 'distinct', reasons: ['different ORCID iD'] } }
  const na = normaliseName(a.name), nb = normaliseName(b.name)
  if (na === nb) { score += 0.3; reasons.push('same normalised name') }
  else if (na.split(' ').slice(-1)[0] === nb.split(' ').slice(-1)[0] && na[0] === nb[0]) { score += 0.15; reasons.push('same surname and first initial') }
  if (a.specialtyId && a.specialtyId === b.specialtyId) { score += 0.1; reasons.push('same specialty') }
  if (a.cityId && a.cityId === b.cityId) { score += 0.1; reasons.push('same city') }
  if (a.hospitalIds?.some((h) => b.hospitalIds?.includes(h))) { score += 0.1; reasons.push('shared hospital') }
  const strong = reasons.some((r) => r.startsWith('same registration') || r === 'same ORCID')
  score = Math.min(score, 1)
  return { score, decision: strong && score >= 0.9 ? 'likely-same' : score >= 0.4 ? 'needs-review' : 'distinct', reasons }
}
export function findDuplicateCandidates<T extends IdentityKey>(records: T[]) {
  const out: { a: T; b: T; assessment: DuplicateAssessment }[] = []
  for (let i = 0; i < records.length; i++) for (let j = i + 1; j < records.length; j++) {
    const assessment = assessDuplicate(records[i], records[j]); if (assessment.decision !== 'distinct') out.push({ a: records[i], b: records[j], assessment })
  }
  return out.sort((x, y) => y.assessment.score - x.assessment.score)
}

// --- 6. Hospital affiliation matching -----------------------------------------------------------
export function matchHospital(name: string | undefined, cityId: string | null, hospitals: Pick<Hospital, 'id' | 'name' | 'address'>[]) {
  if (!name) return { hospitalId: null, confidence: 'none' as const }
  const n = normaliseText(name).replace(/^demo /, '')
  const cands = hospitals.filter((h) => (!cityId || h.address.cityId === cityId) && normaliseText(h.name).replace(/^demo /, '') === n)
  return cands.length === 1 ? { hospitalId: cands[0].id, confidence: 'high' as const } : { hospitalId: null, confidence: cands.length ? ('ambiguous' as const) : ('none' as const) }
}

// --- 8. Verification workflow -------------------------------------------------------------------
export interface VerificationCheck { status: VerificationStatus; method: string; checkedBy: string; checkedAt: string; evidenceUrl?: string }
export function applyVerification(d: Doctor, c: VerificationCheck): Doctor {
  if (c.status !== 'unverified') {
    if (!c.method || !c.checkedBy || !c.checkedAt) throw new Error('Verification requires method, named checker and timestamp.')
    if (/\b(ai|llm|model|bot|auto)/i.test(c.checkedBy)) throw new Error('Verification must be performed by a named human reviewer, not by an automated or AI process.')
  }
  return { ...d, verification: { status: c.status, verifiedAt: c.status === 'unverified' ? null : c.checkedAt, method: c.method, notes: c.evidenceUrl ?? d.verification.notes }, updatedAt: c.checkedAt.slice(0, 10) }
}

// --- 9. Image licensing -------------------------------------------------------------------------
export const canShowPhoto = (d: Pick<Doctor, 'photo' | 'imageSource'>) => !!d.photo && !!d.imageSource?.credit && !!d.imageSource?.licence

// --- 10. Freshness monitoring -------------------------------------------------------------------
export const daysSince = (iso: string, now = new Date()) => Math.floor((now.getTime() - new Date(iso).getTime()) / 86_400_000)
export const isStale = (iso: string, maxDays = 180, now = new Date()) => daysSince(iso, now) > maxDays

// --- 11. JSON export (partitioned, with index) ---------------------------------------------------
export function exportPartitions(doctors: Doctor[], partitionOf: (d: Doctor) => string) {
  const parts: Record<string, Doctor[]> = {}
  for (const d of doctors) (parts[partitionOf(d)] ??= []).push({ ...d, partition: partitionOf(d) })
  return parts
}
