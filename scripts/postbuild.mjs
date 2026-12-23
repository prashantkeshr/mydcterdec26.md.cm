// After `vite build`: writes a static HTML entry per route (GitHub Pages-friendly, with unique meta tags),
// a 404.html SPA fallback, sitemap.xml and robots.txt.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dist = join(process.cwd(), 'dist'), data = join(process.cwd(), 'public', 'data')
const SITE_URL = (process.env.SITE_URL || 'https://example.github.io/mydoctar').replace(/\/$/, '')
const INDEX_DEMO = process.env.VITE_INDEX_DEMO === 'true'
const J = (p) => JSON.parse(readFileSync(join(data, p), 'utf8'))
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

const specialties = J('specialties/specialties.json').items, doctors = J('doctors/doctors-index.json').items, hospitals = J('hospitals/hospitals-index.json').items
const countries = J('locations/countries.json').items, states = J('locations/states.json').items, cities = J('locations/cities.json').items, articles = J('content/articles.json').items
const SERVICES = ['appointment-assistance', 'second-opinion', 'international-patient', 'teleconsultation', 'hospital-selection']
const SVC_TITLE = { 'appointment-assistance': 'Appointment assistance', 'second-opinion': 'Second opinion coordination', 'international-patient': 'International patient assistance', teleconsultation: 'Teleconsultation discovery', 'hospital-selection': 'Hospital selection assistance' }

const routes = [] // [path, title, description, demo]
const add = (path, title, description, demo = false) => routes.push({ path, title, description, demo })
const fixed = [
  ['/doctors/', 'Find Doctors Worldwide', 'Search doctors by name, specialty, condition, treatment, hospital or location.'], ['/hospitals/', 'Hospitals, Clinics and Medical Institutions', 'Browse hospitals, clinics, diagnostic centres and medical institutions.'],
  ['/specialties/', 'Medical Specialties and Departments', 'Explore medical specialties with related conditions, procedures, doctors and hospitals.'], ['/locations/', 'Doctors and Hospitals by Location', 'Browse by continent, country, state or province, and city.'],
  ['/services/', 'Medical Services and Consultancy', 'Appointment assistance, second opinions, international patient support and more.'], ['/health-library/', 'Health Knowledge Centre', 'Educational guides on choosing doctors, hospitals and care abroad.'],
  ['/about/', 'About us', 'mydoctar is a global doctor discovery and appointment coordination service.'], ['/contact/', 'Contact', 'Contact the mydoctar coordination team.'],
  ['/privacy-policy/', 'Privacy policy', 'How mydoctar collects, uses and protects personal information.'], ['/terms-and-conditions/', 'Terms and conditions', 'Terms for using the mydoctar website and appointment request service.'],
  ['/appointment/', 'Request an Appointment', 'Send an appointment request. It is confirmed only after the provider confirms.'], ['/data-sources/', 'How We Source and Verify Data', 'Where information comes from and what verification labels mean.'],
  ['/expertise/', 'Doctor Expertise Explorer', 'Find specialists by procedure, condition and clinical interest.'], ['/claim-profile/', 'Claim Your Doctor Profile', 'Doctors can request to claim and manage their profile.'],
]
fixed.forEach(([p, t, d]) => add(p, t, d))
for (const s of SERVICES) add(`/services/${s}/`, SVC_TITLE[s], `${SVC_TITLE[s]} from the mydoctar coordination team.`)
for (const s of specialties) add(`/specialties/${s.slug}/`, `${s.name}: Doctors, Conditions and Hospitals`, `${s.description} Find ${s.name.toLowerCase()} doctors and hospitals and request an appointment.`)
for (const a of articles) add(`/health-library/${a.slug}/`, a.title, a.summary)
for (const c of countries) {
  add(`/locations/${c.slug}/`, `Doctors and Hospitals in ${c.name}`, `Find doctors and hospitals in ${c.name}. Explore specialties and request an appointment.`)
  const st = states.filter((s) => s.countryId === c.id)
  for (const s of st) add(`/locations/${c.slug}/${s.slug}/`, `Doctors and Hospitals in ${s.name}`, `Find doctors and hospitals in ${s.name}, ${c.name}.`)
  for (const ct of cities.filter((x) => x.countryId === c.id)) {
    const p = ct.stateId ? `/locations/${c.slug}/${states.find((s) => s.id === ct.stateId).slug}/${ct.slug}/` : `/locations/${c.slug}/${ct.slug}/`
    add(p, `Doctors and Hospitals in ${ct.name}`, `Find doctors and hospitals in ${ct.name}, ${c.name}.`)
  }
}
const cityName = (id) => cities.find((c) => c.id === id)?.name
for (const d of doctors) add(`/doctors/${d.slug}/`, `${d.name} – ${specialties.find((s) => s.id === d.specialtyId).name} in ${cityName(d.cityId)}`, `${d.name}, ${d.title} in ${cityName(d.cityId)}. View profile details and request an appointment.`, d.isDemo)
for (const h of hospitals) add(`/hospitals/${h.slug}/`, `${h.name}, ${cityName(h.cityId)}`, `${h.name}: departments, facilities and listed doctors in ${cityName(h.cityId)}.`, h.isDemo || !h.hasContact)

const tpl = readFileSync(join(dist, 'index.html'), 'utf8')
function render(r) {
  const title = `${r.title} | mydoctar`
  const url = SITE_URL + r.path
  const robots = r.demo && !INDEX_DEMO ? 'noindex,follow' : 'index,follow'
  let h = tpl.replace(/<title>.*?<\/title>/s, `<title>${esc(title)}</title>`).replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(r.description)}" />`)
  const extra = `<link rel="canonical" href="${url}" /><meta name="robots" content="${robots}" /><meta property="og:title" content="${esc(title)}" /><meta property="og:description" content="${esc(r.description)}" /><meta property="og:url" content="${url}" /><meta property="og:type" content="website" /><meta property="og:site_name" content="mydoctar" /><meta name="twitter:card" content="summary" />`
  h = h.replace('</head>', extra + '</head>').replace('<div id="root"></div>', `<div id="root"><main><h1>${esc(r.title)}</h1><p>${esc(r.description)}</p></main></div><noscript>mydoctar needs JavaScript to search the directory.</noscript>`)
  return h
}
for (const r of routes) { const dir = join(dist, r.path); mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, 'index.html'), render(r)) }
writeFileSync(join(dist, '404.html'), tpl) // SPA fallback for any other deep link
writeFileSync(join(dist, '.nojekyll'), '')

const urls = ['/', ...routes.filter((r) => !(r.demo && !INDEX_DEMO)).map((r) => r.path)]
const today = new Date().toISOString().slice(0, 10)
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE_URL}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`)
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /compare/\nDisallow: /appointment/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`)
console.log(`postbuild: ${routes.length} static routes, ${urls.length} sitemap URLs${INDEX_DEMO ? '' : ' (demo records excluded and noindex)'}`)
