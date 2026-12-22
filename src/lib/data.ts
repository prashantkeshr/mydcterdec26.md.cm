// Data service. All directory information is fetched from static JSON under /data.
// Swap the `fetchJson` implementation (or the base URL) to move to a real API later;
// the rest of the app only depends on the functions exported here.
import type { ZodTypeAny } from 'zod'
import * as S from '@/types/schemas'
import type {
  AppointmentConfig, Article, City, Continent, Country, DataSource, Doctor, DoctorIndex, Faq, Hospital, HospitalIndex, State, Specialty, Subspecialty, Terminology,
} from '@/types/schemas'

const DATA_BASE = (import.meta.env.VITE_DATA_BASE as string | undefined) ?? `${import.meta.env.BASE_URL}data/`
const cache = new Map<string, Promise<unknown>>()

function once<T>(key: string, fn: () => Promise<T>): Promise<T> {
  if (!cache.has(key)) cache.set(key, fn().catch((e) => { cache.delete(key); throw e }))
  return cache.get(key) as Promise<T>
}

async function fetchJson<T>(path: string, schema?: ZodTypeAny): Promise<T> {
  return once(path, async () => {
    const res = await fetch(DATA_BASE + path)
    if (!res.ok) throw new Error(`Could not load ${path} (${res.status})`)
    const json = await res.json()
    // Validate in development only; production trusts build-time validation (npm run validate:data).
    if (import.meta.env.DEV && schema) {
      const r = schema.safeParse(json)
      if (!r.success) console.error(`[data] ${path} failed validation`, r.error.issues.slice(0, 5))
    }
    return json as T
  })
}
const items = async <T>(path: string, schema: ZodTypeAny) => (await fetchJson<{ items: T[] }>(path, S.wrap(schema))).items

export const loadSpecialties = () => items<Specialty>('specialties/specialties.json', S.specialtySchema)
export const loadSubspecialties = () => items<Subspecialty>('specialties/subspecialties.json', S.subspecialtySchema)
export const loadTerminology = () => fetchJson<Terminology>('specialties/medical-terminology.json', S.terminologySchema)
export const loadContinents = () => items<Continent>('locations/continents.json', S.continentSchema)
export const loadCountries = () => items<Country>('locations/countries.json', S.countrySchema)
export const loadStates = () => items<State>('locations/states.json', S.stateSchema)
export const loadCities = () => items<City>('locations/cities.json', S.citySchema)
export const loadHospitalIndex = () => items<HospitalIndex>('hospitals/hospitals-index.json', S.hospitalIndexSchema)
export const loadDoctorIndex = () => items<DoctorIndex>('doctors/doctors-index.json', S.doctorIndexSchema)
export const loadArticles = () => items<Article>('content/articles.json', S.articleSchema)
export const loadFaqs = () => items<Faq>('content/faqs.json', S.faqSchema)
export const loadSources = () => items<DataSource>('sources/data-sources.json', S.sourceSchema)
export const loadAppointmentConfig = () => fetchJson<AppointmentConfig>('appointments/appointment-config.json', S.appointmentConfigSchema)

/** Full doctor record. Only the partition file that contains it is downloaded. */
export async function loadDoctor(slug: string): Promise<Doctor | null> {
  const idx = (await loadDoctorIndex()).find((d) => d.slug === slug)
  if (!idx) return null
  const part = await items<Doctor>(`doctors/doctors-${idx.partition}.json`, S.doctorSchema)
  return part.find((d) => d.id === idx.id) ?? null
}
export async function loadHospital(slug: string): Promise<Hospital | null> {
  const idx = (await loadHospitalIndex()).find((h) => h.slug === slug)
  if (!idx) return null
  const part = await items<Hospital>(`hospitals/hospitals-${idx.partition}.json`, S.hospitalSchema)
  return part.find((h) => h.id === idx.id) ?? null
}
export async function loadDoctorsByIds(ids: string[]): Promise<Doctor[]> {
  const index = await loadDoctorIndex()
  const parts = new Set(index.filter((d) => ids.includes(d.id)).map((d) => d.partition))
  const all = (await Promise.all([...parts].map((p) => items<Doctor>(`doctors/doctors-${p}.json`, S.doctorSchema)))).flat()
  return ids.map((id) => all.find((d) => d.id === id)).filter(Boolean) as Doctor[]
}

export interface Taxonomy {
  specialties: Specialty[]; subspecialties: Subspecialty[]; continents: Continent[]; countries: Country[]; states: State[]; cities: City[]; hospitals: HospitalIndex[]
  specialtyById: Map<string, Specialty>; subById: Map<string, Subspecialty>; countryById: Map<string, Country>; stateById: Map<string, State>; cityById: Map<string, City>; hospitalById: Map<string, HospitalIndex>
}
const byId = <T extends { id: string }>(a: T[]) => new Map(a.map((x) => [x.id, x]))
/** Small reference data needed on almost every page. */
export const loadTaxonomy = (): Promise<Taxonomy> => once('taxonomy', async () => {
  const [specialties, subspecialties, continents, countries, states, cities, hospitals] = await Promise.all([
    loadSpecialties(), loadSubspecialties(), loadContinents(), loadCountries(), loadStates(), loadCities(), loadHospitalIndex(),
  ])
  return { specialties, subspecialties, continents, countries, states, cities, hospitals, specialtyById: byId(specialties), subById: byId(subspecialties), countryById: byId(countries), stateById: byId(states), cityById: byId(cities), hospitalById: byId(hospitals) }
})
