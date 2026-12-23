// Imports staged hospital data (data-staging/hospitals-in-jh.json) into public/data.
// Idempotent: previous OSM-sourced hospitals are replaced; demo records and other data are untouched.
// Run: npx tsx scripts/import-hospitals.ts
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { HQ } from './collect/jharkhand.mjs'

const D = join(process.cwd(), 'public', 'data')
const rd = (p: string) => JSON.parse(readFileSync(join(D, p), 'utf8'))
const wr = (p: string, v: unknown, compact = false) => writeFileSync(join(D, p), JSON.stringify(v, null, compact ? 0 : 1) + '\n')
const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const km = ([a, b]: number[], [c, d]: number[]) => { const r = (x: number) => (x * Math.PI) / 180, h = Math.sin(r(c - a) / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(r(d - b) / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)) }
const nearest = (lat: number, lon: number) => Object.entries(HQ as Record<string, number[]>).map(([n, p]) => [n, km([lat, lon], p)] as const).sort((a, b) => a[1] - b[1])[0][0]

const staged = JSON.parse(readFileSync(join(process.cwd(), 'data-staging', 'hospitals-in-jh.json'), 'utf8'))
const KIND: Record<string, string> = { hospital: 'hospital', clinic: 'clinic', dental: 'dental' }
const NOT_HUMAN = /veterinar|pashu|animal|\bvet\b/i
const cleanSite = (w: string | null) => { if (!w) return null; const t = w.trim(); try { const u = new URL(/^https?:\/\//i.test(t) ? t : 'http://' + t); return /^https?:$/.test(u.protocol) && u.hostname.includes('.') ? u.toString() : null } catch { return null } }
const cleanPhone = (p: string | null) => (p && /^[+\d][\d\s\-()+;,/]{5,}$/.test(p.trim()) ? p.trim() : null)

// --- locations: Jharkhand state + district-headquarters cities
const states = rd('locations/states.json'); const cities = rd('locations/cities.json')
if (!states.items.some((s: any) => s.id === 'in-jharkhand')) states.items.push({ id: 'in-jharkhand', slug: 'jharkhand', name: 'Jharkhand', countryId: 'india', type: 'State' })
const cityId = (n: string) => `jh-${slug(n)}`
for (const [n, [lat, lng]] of Object.entries(HQ as Record<string, number[]>)) if (!cities.items.some((c: any) => c.id === cityId(n))) cities.items.push({ id: cityId(n), slug: slug(n), name: n, countryId: 'india', stateId: 'in-jharkhand', lat, lng })
wr('locations/states.json', states); wr('locations/cities.json', cities)

// --- hospitals
const index = rd('hospitals/hospitals-index.json')
for (const f of readdirSync(join(D, 'hospitals'))) if (/^hospitals-jh-/.test(f)) rmSync(join(D, 'hospitals', f))
const keep = index.items.filter((h: any) => !h.id.startsWith('h-osm-'))
const used = new Set(keep.map((h: any) => h.slug))
const parts: Record<string, any[]> = {}; const idx: any[] = []
const label = { hospital: 'hospital', clinic: 'clinic', dental: 'dental clinic' } as Record<string, string>
for (const r of staged.items) {
  const category = KIND[r.kind]; if (!category || NOT_HUMAN.test(r.name)) continue
  const city = nearest(r.lat, r.lon), cid = cityId(city)
  let s = `${slug(r.name)}-${slug(city)}`; if (used.has(s)) s += '-' + r.id.replace(/^osm-/, ''); used.add(s)
  const partition = `jh-${slug(city)}`
  const phone = cleanPhone(r.phone), website = cleanSite(r.website)
  const h = {
    id: `h-${r.id}`, slug: s, name: r.name.trim(), category, partition, isDemo: false,
    overview: `${r.name.trim()} is a ${label[category]} in ${city}, Jharkhand. This listing comes from community-maintained OpenStreetMap data. Its departments, facilities, contact details and accreditation have not been verified by mydoctar.`,
    logo: null, photos: [],
    address: { line: r.address, cityId: cid, stateId: 'in-jharkhand', countryId: 'india', postalCode: r.postcode },
    geo: { lat: r.lat, lng: r.lon, precision: 'exact' },
    contact: { phone, email: null, website },
    departments: [], facilities: [], accreditations: [],
    sources: [{ sourceId: 'src-osm', url: r.source.url, retrievedAt: r.source.retrievedAt.slice(0, 10), note: '© OpenStreetMap contributors, ODbL 1.0' }],
    updatedAt: r.source.retrievedAt.slice(0, 10),
  }
  ;(parts[partition] ??= []).push(h)
  idx.push({ id: h.id, slug: s, name: h.name, category, cityId: cid, stateId: 'in-jharkhand', countryId: 'india', departments: [], partition, isDemo: false, hasContact: !!(phone || website) })
}
for (const [p, items] of Object.entries(parts)) wr(`hospitals/hospitals-${p}.json`, { version: 1, items }, true)
idx.sort((a, b) => Number(b.hasContact) - Number(a.hasContact) || a.name.localeCompare(b.name))
index.items = [...keep, ...idx]
index.partitions = { ...Object.fromEntries(Object.entries(index.partitions ?? {}).filter(([k]) => !k.startsWith('jh-'))), ...Object.fromEntries(Object.keys(parts).map((p) => [p, `hospitals-${p}.json`])) }
wr('hospitals/hospitals-index.json', index, true)

// --- source register
const src = rd('sources/data-sources.json')
if (!src.items.some((x: any) => x.id === 'src-osm')) src.items.splice(1, 0, { id: 'src-osm', name: 'OpenStreetMap (Overpass API)', type: 'community-map', status: 'active', licence: 'ODbL 1.0, credit "© OpenStreetMap contributors"', permittedUse: 'Hospital and clinic locations and basic tags, with attribution', robotsReviewed: 'Public API used with a descriptive User-Agent', notes: 'Community-mapped. Names, types and contact details are unverified. Used for Jharkhand hospitals.' })
wr('sources/data-sources.json', src)
console.log(`imported ${idx.length} hospitals in ${Object.keys(parts).length} partitions (${idx.filter((h) => h.hasContact).length} with contact details)`)
