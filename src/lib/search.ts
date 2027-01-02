// Client-side search: typo tolerance, synonyms, specialty aliases and weighted multi-field ranking.
// Runs entirely on the lightweight doctor index, never on full profiles.
import type { DoctorIndex, Terminology } from '@/types/schemas'
import type { Taxonomy } from '@/lib/data'

export const norm = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()

/** Damerau-Levenshtein distance with an early exit once `max` is exceeded. */
export function editDistance(a: string, b: string, max = 2): number {
  if (a === b) return 0
  if (Math.abs(a.length - b.length) > max) return max + 1
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) {
    let rowMin = Infinity
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
      rowMin = Math.min(rowMin, d[i][j])
    }
    if (rowMin > max) return max + 1
  }
  return d[a.length][b.length]
}
const allowedEdits = (len: number) => (len <= 3 ? 0 : len <= 6 ? 1 : 2)

/** How well does query token `t` match word `w`? 1 exact, .85 prefix, .65 typo, 0 none. */
function wordScore(t: string, w: string): number {
  if (t === w) return 1
  if (t.length >= 3 && w.startsWith(t)) return 0.85
  if (t.length >= 5 && w.length >= 5 && w.includes(t)) return 0.6
  const e = allowedEdits(Math.min(t.length, w.length))
  if (e > 0 && editDistance(t, w, e) <= e) return 0.65
  return 0
}

const STOP = new Set(['a', 'an', 'the', 'in', 'at', 'near', 'for', 'of', 'and', 'with', 'best', 'top', 'good', 'find', 'me', 'my', 'i', 'need', 'want', 'to', 'see', 'who', 'treats', 'dr', 'doctor', 'doctors', 'physician', 'specialist', 'specialists', 'consultant'])

export interface Filters {
  specialtyIds: string[]; subspecialtyId: string; countryId: string; stateId: string; cityId: string; hospitalId: string
  expMin: number; qualification: string; language: string; consultation: '' | 'in-person' | 'online'; verification: string
}
export const emptyFilters: Filters = { specialtyIds: [], subspecialtyId: '', countryId: '', stateId: '', cityId: '', hospitalId: '', expMin: 0, qualification: '', language: '', consultation: '', verification: '' }
export type Sort = 'relevance' | 'experience' | 'name'

export interface SearchContext { doctors: DoctorIndex[]; tax: Taxonomy; terms: Terminology }

interface Phrase { text: string; specialtyId: string; kind: string; label: string }
interface Prepared { doc: DoctorIndex; fields: { w: number; words: string[]; full: string }[] }

const cache = new WeakMap<object, { phrases: Phrase[]; prepared: Prepared[]; synonyms: Map<string, string[]> }>()

function prepare(ctx: SearchContext) {
  const hit = cache.get(ctx.doctors)
  if (hit) return hit
  const { tax, terms } = ctx
  const phrases: Phrase[] = []
  for (const s of tax.specialties) {
    phrases.push({ text: norm(s.name), specialtyId: s.id, kind: 'specialty', label: s.name })
    for (const a of s.aliases) phrases.push({ text: norm(a), specialtyId: s.id, kind: 'alias', label: s.name })
  }
  for (const e of terms.entries) {
    const label = tax.specialtyById.get(e.specialtyId)?.name ?? ''
    for (const t of [e.term, ...e.synonyms]) phrases.push({ text: norm(t), specialtyId: e.specialtyId, kind: e.kind, label })
  }
  const synonyms = new Map<string, string[]>()
  for (const g of terms.synonymGroups) { const n = g.map(norm); for (const w of n) synonyms.set(w, n.filter((x) => x !== w)) }

  const f = (w: number, vals: string[]) => ({ w, full: norm(vals.join(' ')), words: [...new Set(norm(vals.join(' ')).split(' ').filter(Boolean))] })
  const prepared = ctx.doctors.map((doc) => {
    const spec = tax.specialtyById.get(doc.specialtyId)
    const city = tax.cityById.get(doc.cityId), state = doc.stateId ? tax.stateById.get(doc.stateId) : undefined, country = tax.countryById.get(doc.countryId)
    return { doc, fields: [
      f(10, [doc.name.replace(/^Dr\.?\s*/i, '')]),
      f(8, [spec?.name ?? '', ...(spec?.aliases ?? [])]),
      f(6, doc.subspecialtyIds.map((id) => tax.subById.get(id)?.name ?? '')),
      f(5, doc.conditions), f(5, doc.procedures), f(4, doc.interests),
      f(4, doc.hospitalIds.map((id) => tax.hospitalById.get(id)?.name.replace(/^Demo\s+/, '') ?? '')),
      f(5, [city?.name ?? '']), f(3, [state?.name ?? '', country?.name ?? '']),
      f(3, doc.qualifications), f(2, doc.languages), f(1, doc.consultationTypes.map((c) => (c === 'online' ? 'online video teleconsultation' : 'in person'))),
    ] }
  })
  const out = { phrases, prepared, synonyms }
  cache.set(ctx.doctors, out)
  return out
}

export interface Interpretation { specialtyIds: string[]; matched: string[]; tokens: string[] }

/** Turns "bone doctor in mumbai" into specialty hints (orthopaedics) plus leftover tokens (mumbai). */
export function interpret(query: string, ctx: SearchContext): Interpretation {
  const { phrases } = prepare(ctx)
  const FILLER = ['doctor', 'doctors', 'specialist', 'specialists', 'physician', 'consultant']
  // Repair typos in filler words ("docter") so multi-word phrases like "bone doctor" still match.
  let toks = norm(query).split(' ').filter(Boolean).map((t) => (t.length >= 5 && !FILLER.includes(t) ? FILLER.find((f) => editDistance(t, f, 1) <= 1) ?? t : t))
  const specialtyIds = new Set<string>(); const matched: string[] = []
  // Longest n-gram first so "heart specialist" wins over "heart".
  for (let n = Math.min(4, toks.length); n >= 1; n--) {
    for (let i = 0; i + n <= toks.length; i++) {
      const gram = toks.slice(i, i + n).join(' ')
      const hits = phrases.filter((p) => p.text === gram || (n === 1 && gram.length >= 5 && p.text.length >= 5 && !p.text.includes(' ') && editDistance(gram, p.text, allowedEdits(gram.length)) <= allowedEdits(gram.length)))
      // Only treat as a lay-term / alias route (not a bare condition word), so conditions still rank by field match.
      const route = hits.filter((h) => h.kind === 'lay-term' || h.kind === 'alias' || h.kind === 'specialty')
      if (route.length) {
        route.forEach((h) => specialtyIds.add(h.specialtyId))
        matched.push(route[0].label)
        toks = [...toks.slice(0, i), ...toks.slice(i + n)]
        i = -1
      }
    }
  }
  return { specialtyIds: [...specialtyIds], matched: [...new Set(matched)], tokens: toks.filter((t) => !STOP.has(t)) }
}

export interface Result { doc: DoctorIndex; score: number }

export function applyFilters(docs: DoctorIndex[], f: Filters, tax: Taxonomy): DoctorIndex[] {
  return docs.filter((d) =>
    (!f.specialtyIds.length || f.specialtyIds.includes(d.specialtyId)) &&
    (!f.subspecialtyId || d.subspecialtyIds.includes(f.subspecialtyId)) &&
    (!f.countryId || d.countryId === f.countryId) && (!f.stateId || d.stateId === f.stateId) && (!f.cityId || d.cityId === f.cityId) &&
    (!f.hospitalId || d.hospitalIds.includes(f.hospitalId)) &&
    (!f.expMin || (d.experienceYears ?? 0) >= f.expMin) &&
    (!f.qualification || d.qualifications.some((q) => norm(q) === norm(f.qualification))) &&
    (!f.language || d.languages.includes(f.language)) &&
    (!f.consultation || d.consultationTypes.includes(f.consultation)) &&
    (!f.verification || d.verificationStatus === f.verification) && !!tax,
  )
}

export function searchDoctors(query: string, filters: Filters, sort: Sort, ctx: SearchContext): { results: Result[]; interpretation: Interpretation } {
  const { prepared, synonyms } = prepare(ctx)
  const interp = interpret(query, ctx)
  const allowed = new Set(applyFilters(ctx.doctors, filters, ctx.tax).map((d) => d.id))
  const hinted = new Set(interp.specialtyIds)
  const results: Result[] = []
  for (const p of prepared) {
    if (!allowed.has(p.doc.id)) continue
    let score = 0
    if (hinted.size) {
      if (hinted.has(p.doc.specialtyId)) score += 40
      else if (!interp.tokens.length) continue
      else continue
    }
    let ok = true
    for (const t of interp.tokens) {
      const variants = [t, ...(synonyms.get(t) ?? [])]
      let best = 0
      for (const fld of p.fields) {
        let m = 0
        for (const v of variants) for (const w of fld.words) m = Math.max(m, wordScore(v, w))
        if (m > 0 && fld.full.includes(t)) m = Math.max(m, 0.9)
        best = Math.max(best, m * fld.w)
      }
      if (best === 0) { ok = false; break }
      score += best
    }
    if (!ok) continue
    results.push({ doc: p.doc, score })
  }
  results.sort((a, b) =>
    sort === 'experience' ? (b.doc.experienceYears ?? -1) - (a.doc.experienceYears ?? -1)
    : sort === 'name' ? a.doc.name.localeCompare(b.doc.name)
    : b.score - a.score || Number(!!a.doc.isDemo) - Number(!!b.doc.isDemo) || (b.doc.experienceYears ?? 0) - (a.doc.experienceYears ?? 0) || a.doc.name.localeCompare(b.doc.name))
  return { results, interpretation: interp }
}

export interface Suggestion { kind: 'doctor' | 'specialty' | 'condition' | 'procedure' | 'hospital' | 'city'; label: string; hint: string; to: string }

export function suggest(query: string, ctx: SearchContext, limit = 8): Suggestion[] {
  const q = norm(query)
  if (q.length < 2) return []
  const { tax } = ctx
  const out: (Suggestion & { s: number })[] = []
  const score = (text: string) => Math.max(0, ...norm(text).split(' ').map((w) => wordScore(q.split(' ').slice(-1)[0], w)), norm(text).includes(q) ? 0.95 : 0)
  for (const s of tax.specialties) {
    const sc = Math.max(score(s.name), ...s.layTerms.map((t) => (norm(t).includes(q) ? 0.9 : 0)), ...s.aliases.map(score))
    if (sc >= 0.6) out.push({ kind: 'specialty', label: s.name, hint: 'Specialty', to: `/specialties/${s.slug}/`, s: sc + 0.3 })
  }
  for (const d of ctx.doctors) { const sc = score(d.name.replace(/^Dr\.?\s*/i, '')); if (sc >= 0.65) out.push({ kind: 'doctor', label: d.name, hint: `${tax.specialtyById.get(d.specialtyId)?.name} · ${tax.cityById.get(d.cityId)?.name}`, to: `/doctors/${d.slug}/`, s: sc + 0.2 }) }
  for (const h of tax.hospitals) { const sc = score(h.name.replace(/^Demo\s+/, '')); if (sc >= 0.65) out.push({ kind: 'hospital', label: h.name, hint: tax.cityById.get(h.cityId)?.name ?? '', to: `/hospitals/${h.slug}/`, s: sc }) }
  for (const c of tax.cities) { const sc = score(c.name); if (sc >= 0.65) out.push({ kind: 'city', label: c.name, hint: tax.countryById.get(c.countryId)?.name ?? '', to: `/doctors/?q=${encodeURIComponent(c.name)}`, s: sc - 0.1 }) }
  const seen = new Set<string>()
  for (const e of ctx.terms.entries) {
    if (e.kind !== 'condition' && e.kind !== 'procedure') continue
    const sc = score(e.term)
    if (sc >= 0.7 && !seen.has(e.term)) { seen.add(e.term); out.push({ kind: e.kind, label: e.term, hint: `${e.kind === 'condition' ? 'Condition' : 'Procedure'} · ${tax.specialtyById.get(e.specialtyId)?.name}`, to: `/doctors/?q=${encodeURIComponent(e.term)}`, s: sc - 0.2 }) }
  }
  return out.sort((a, b) => b.s - a.s).slice(0, limit).map(({ s: _s, ...r }) => r)
}

/** Distinct values for filter drop-downs, derived from the index so they scale with the data. */
export function facets(docs: DoctorIndex[]) {
  const uniq = (a: string[]) => [...new Set(a)].sort((x, y) => x.localeCompare(y))
  return { languages: uniq(docs.flatMap((d) => d.languages)), qualifications: uniq(docs.flatMap((d) => d.qualifications)) }
}
