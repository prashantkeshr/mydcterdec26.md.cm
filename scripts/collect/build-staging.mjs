// Normalises raw collected files into one staging dataset (data-staging/hospitals-jharkhand.json).
// Staging data is NOT published. Review it, then merge selected records into public/data via the import step.
import { readFileSync, writeFileSync } from 'node:fs'
const iso = process.argv[2] || 'IN-JH'
const raw = JSON.parse(readFileSync(`data-staging/raw/osm-${iso}.json`, 'utf8'))
import { HQ } from './jharkhand.mjs'
const km = ([a, b], [c, d]) => { const r = (x) => (x * Math.PI) / 180, h = Math.sin(r(c - a) / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(r(d - b) / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)) }
const nearest = (lat, lon) => Object.entries(HQ).map(([n, p]) => [n, km([lat, lon], p)]).sort((a, b) => a[1] - b[1])[0]
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const kind = (t) => { const a = t.amenity, h = t.healthcare; return a === 'dentist' || h === 'dentist' ? 'dental' : a === 'hospital' || h === 'hospital' ? 'hospital' : a === 'doctors' || h === 'doctor' ? 'doctor-practice' : a === 'clinic' || h === 'clinic' ? 'clinic' : h === 'centre' ? 'health-centre' : 'other' }

const seen = new Map(); const recs = []; let dropped = 0, unnamed = 0
for (const e of raw.elements) {
  const t = e.tags ?? {}; const lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon
  if (!t.name) { unnamed++; continue }
  if (lat == null || t['disused:amenity'] || t.disused) continue
  const key = slug(t.name) + '|' + lat.toFixed(3) + '|' + lon.toFixed(3)
  if (seen.has(key)) { dropped++; continue }
  const [district, dist] = nearest(lat, lon)
  const rec = {
    id: `osm-${e.type[0]}${e.id}`, name: t.name, kind: kind(t), district: t['addr:district'] || district, districtMethod: t['addr:district'] ? 'osm-tag' : `nearest-hq-${Math.round(dist)}km`,
    city: t['addr:city'] || null, address: t['addr:full'] || [t['addr:housenumber'], t['addr:street'], t['addr:suburb']].filter(Boolean).join(', ') || null, postcode: t['addr:postcode'] || null,
    phone: t.phone || t['contact:phone'] || null, website: t.website || t['contact:website'] || null, operator: t.operator || null, operatorType: t['operator:type'] || null, speciality: t['healthcare:speciality'] || null,
    emergency: t.emergency || null, beds: t.beds || null, lat, lon, geoPrecision: e.type === 'node' ? 'exact' : 'centroid',
    source: { id: 'src-osm', url: `https://www.openstreetmap.org/${e.type}/${e.id}`, retrievedAt: raw.retrievedAt, licence: 'ODbL 1.0', attribution: raw.attribution },
    verification: { status: 'unverified', note: 'Community-mapped location. Name, type and contact details are not verified.' },
  }
  seen.set(key, true); recs.push(rec)
}
const byKind = {}, byDistrict = {}; for (const r of recs) { byKind[r.kind] = (byKind[r.kind] ?? 0) + 1; byDistrict[r.district] = (byDistrict[r.district] ?? 0) + 1 }
writeFileSync(`data-staging/hospitals-${iso.toLowerCase()}.json`, JSON.stringify({ generatedAt: new Date().toISOString(), sources: ['src-osm'], attribution: raw.attribution, count: recs.length, byKind, byDistrict, items: recs }, null, 1))
console.log({ total: recs.length, unnamedSkipped: unnamed, duplicatesDropped: dropped, byKind, topDistricts: Object.entries(byDistrict).sort((a, b) => b[1] - a[1]).slice(0, 8), withPhone: recs.filter((r) => r.phone).length, withWebsite: recs.filter((r) => r.website).length, withAddress: recs.filter((r) => r.address).length })
