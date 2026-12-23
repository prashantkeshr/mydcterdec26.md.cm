// Collects health facilities for one Indian state from OpenStreetMap via the Overpass API.
// Licence: ODbL (credit "© OpenStreetMap contributors"). Run: node scripts/collect/osm-hospitals.mjs IN-JH
import { mkdirSync, writeFileSync } from 'node:fs'
const iso = process.argv[2] || 'IN-JH'
const q = `[out:json][timeout:120];area["ISO3166-2"="${iso}"]->.a;(nwr["amenity"~"^(hospital|clinic|doctors|dentist)$"](area.a);nwr["healthcare"~"^(hospital|clinic|centre|doctor|dentist)$"](area.a););out center tags;`
const res = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', headers: { 'User-Agent': 'mydoctar-data-collector/0.1', 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'data=' + encodeURIComponent(q) })
if (!res.ok) throw new Error('Overpass ' + res.status)
const j = await res.json()
mkdirSync('data-staging/raw', { recursive: true })
writeFileSync(`data-staging/raw/osm-${iso}.json`, JSON.stringify({ source: 'OpenStreetMap via Overpass', licence: 'ODbL 1.0', attribution: '© OpenStreetMap contributors', retrievedAt: new Date().toISOString(), osmBase: j.osm3s?.timestamp_osm_base, query: q, elements: j.elements }, null, 1))
console.log(`${iso}: ${j.elements.length} elements saved`)
