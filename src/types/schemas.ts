// Zod schemas are the single source of truth for dataset shapes. Types are inferred from them.
import { z } from 'zod'

export const verificationStatus = z.enum(['unverified', 'partially-verified', 'professionally-verified', 'doctor-claimed'])
const sourceRef = z.object({ sourceId: z.string(), url: z.string().nullable(), retrievedAt: z.string(), note: z.string().optional() })

export const specialtySchema = z.object({
  id: z.string(), slug: z.string(), name: z.string(), icon: z.string(), description: z.string(),
  aliases: z.array(z.string()), layTerms: z.array(z.string()), conditions: z.array(z.string()), procedures: z.array(z.string()),
  parentId: z.string().nullable(),
})
export const subspecialtySchema = z.object({ id: z.string(), specialtyId: z.string(), name: z.string(), slug: z.string(), aliases: z.array(z.string()) })
export const terminologySchema = z.object({
  version: z.number(), note: z.string().optional(), synonymGroups: z.array(z.array(z.string())),
  entries: z.array(z.object({ id: z.string(), kind: z.enum(['lay-term', 'specialty-alias', 'condition', 'procedure']), term: z.string(), synonyms: z.array(z.string()), specialtyId: z.string() })),
})

export const continentSchema = z.object({ id: z.string(), slug: z.string(), name: z.string() })
export const countrySchema = z.object({
  id: z.string(), slug: z.string(), name: z.string(), continentId: z.string(), iso2: z.string(),
  subdivisionLabel: z.string().nullable(), summary: z.string(), medicalNotes: z.array(z.string()), regulators: z.array(z.string()),
})
export const stateSchema = z.object({ id: z.string(), slug: z.string(), name: z.string(), countryId: z.string(), type: z.string() })
export const citySchema = z.object({ id: z.string(), slug: z.string(), name: z.string(), countryId: z.string(), stateId: z.string().nullable(), lat: z.number(), lng: z.number() })

export const hospitalCategory = z.enum(['hospital', 'multispecialty', 'specialty', 'clinic', 'diagnostic', 'dental', 'eye', 'rehabilitation', 'institution'])
export const hospitalIndexSchema = z.object({
  id: z.string(), slug: z.string(), name: z.string(), category: hospitalCategory, cityId: z.string(), stateId: z.string().nullable(), countryId: z.string(),
  departments: z.array(z.string()), partition: z.string(), isDemo: z.boolean(), hasContact: z.boolean().default(false),
})
export const hospitalSchema = z.object({
  id: z.string(), slug: z.string(), name: z.string(), category: hospitalCategory, partition: z.string(), isDemo: z.boolean(), overview: z.string(),
  logo: z.string().nullable(), photos: z.array(z.string()),
  address: z.object({ line: z.string().nullable(), cityId: z.string(), stateId: z.string().nullable(), countryId: z.string(), postalCode: z.string().nullable() }),
  geo: z.object({ lat: z.number(), lng: z.number(), precision: z.enum(['city', 'exact']) }),
  contact: z.object({ phone: z.string().nullable(), email: z.string().nullable(), website: z.string().nullable() }),
  departments: z.array(z.string()), facilities: z.array(z.string()),
  accreditations: z.array(z.object({ name: z.string(), verifiedAt: z.string().nullable() })),
  sources: z.array(sourceRef), updatedAt: z.string(),
})

export const doctorIndexSchema = z.object({
  id: z.string(), slug: z.string(), name: z.string(), title: z.string(), gender: z.string().nullable(),
  specialtyId: z.string(), subspecialtyIds: z.array(z.string()), hospitalIds: z.array(z.string()),
  cityId: z.string(), stateId: z.string().nullable(), countryId: z.string(),
  languages: z.array(z.string()), consultationTypes: z.array(z.enum(['in-person', 'online'])),
  experienceYears: z.number().nullable(), qualifications: z.array(z.string()),
  conditions: z.array(z.string()), procedures: z.array(z.string()), interests: z.array(z.string()),
  verificationStatus: verificationStatus, partition: z.string(), isDemo: z.boolean(),
})
export const doctorSchema = z.object({
  id: z.string(), slug: z.string(), isDemo: z.boolean(), name: z.string(), title: z.string(), gender: z.string().nullable(),
  photo: z.string().nullable(), bio: z.string().nullable(),
  specialtyId: z.string(), subspecialtyIds: z.array(z.string()),
  qualifications: z.array(z.object({ degree: z.string(), institution: z.string().nullable(), country: z.string().nullable(), year: z.number().nullable() })),
  training: z.array(z.object({ type: z.enum(['residency', 'fellowship', 'training']), title: z.string(), institution: z.string().nullable(), startYear: z.number().nullable(), endYear: z.number().nullable() })),
  positions: z.array(z.object({ title: z.string(), organisation: z.string(), hospitalId: z.string().nullable(), startYear: z.number().nullable(), endYear: z.number().nullable() })),
  experienceYears: z.number().nullable(), experienceBasis: z.enum(['verified', 'unverified']),
  memberships: z.array(z.string()), teaching: z.array(z.object({ role: z.string(), institution: z.string() })),
  clinicalInterests: z.array(z.string()), conditions: z.array(z.string()), procedures: z.array(z.string()),
  consultation: z.object({ types: z.array(z.enum(['in-person', 'online'])), languages: z.array(z.string()), fee: z.string().nullable() }),
  hospitalIds: z.array(z.string()),
  locations: z.array(z.object({ label: z.string(), hospitalId: z.string().nullable(), address: z.string().nullable(), cityId: z.string(), countryId: z.string(), primary: z.boolean() })),
  awards: z.array(z.object({ title: z.string(), year: z.number().nullable(), issuer: z.string().nullable() })),
  publications: z.array(z.object({ title: z.string(), venue: z.string().nullable(), year: z.number().nullable(), identifier: z.string().nullable() })),
  conferences: z.array(z.object({ title: z.string(), role: z.string().nullable(), year: z.number().nullable() })),
  registrations: z.array(z.object({ authority: z.string(), number: z.string().nullable(), jurisdiction: z.string(), year: z.number().nullable(), numberDisplay: z.enum(['public', 'not-collected', 'withheld']) })),
  verification: z.object({ status: verificationStatus, verifiedAt: z.string().nullable(), method: z.string().nullable(), notes: z.string().nullable() }),
  sources: z.array(sourceRef), imageSource: z.object({ credit: z.string(), licence: z.string(), url: z.string().nullable() }).nullable(),
  updatedAt: z.string(), partition: z.string(),
})

export const articleSchema = z.object({
  id: z.string(), slug: z.string(), title: z.string(), category: z.string(), summary: z.string(), readMinutes: z.number(),
  publishedAt: z.string(), reviewStatus: z.enum(['editorial-draft', 'clinically-reviewed']), sections: z.array(z.object({ heading: z.string(), body: z.array(z.string()) })),
})
export const faqSchema = z.object({ group: z.string(), question: z.string(), answer: z.string() })
export const sourceSchema = z.object({ id: z.string(), name: z.string(), type: z.string(), status: z.string(), licence: z.string(), permittedUse: z.string(), robotsReviewed: z.string().nullable(), notes: z.string() })
export const appointmentConfigSchema = z.object({
  version: z.number(),
  submission: z.object({ mode: z.enum(['mailto', 'endpoint']), endpoint: z.string(), method: z.string(), note: z.string() }),
  contact: z.object({ email: z.string(), whatsappNumber: z.string(), whatsappMessage: z.string(), placeholder: z.boolean() }),
  consultationTypes: z.array(z.object({ id: z.string(), label: z.string() })),
  timePreferences: z.array(z.object({ id: z.string(), label: z.string() })),
  countryDialCodes: z.array(z.tuple([z.string(), z.string()])),
  messageMaxLength: z.number(), future: z.array(z.string()),
})

export const wrap = <T extends z.ZodTypeAny>(item: T) => z.object({ version: z.number() }).passthrough().extend({ items: z.array(item) })

export type Specialty = z.infer<typeof specialtySchema>
export type Subspecialty = z.infer<typeof subspecialtySchema>
export type Terminology = z.infer<typeof terminologySchema>
export type Continent = z.infer<typeof continentSchema>
export type Country = z.infer<typeof countrySchema>
export type State = z.infer<typeof stateSchema>
export type City = z.infer<typeof citySchema>
export type HospitalIndex = z.infer<typeof hospitalIndexSchema>
export type Hospital = z.infer<typeof hospitalSchema>
export type DoctorIndex = z.infer<typeof doctorIndexSchema>
export type Doctor = z.infer<typeof doctorSchema>
export type Article = z.infer<typeof articleSchema>
export type Faq = z.infer<typeof faqSchema>
export type DataSource = z.infer<typeof sourceSchema>
export type AppointmentConfig = z.infer<typeof appointmentConfigSchema>
export type VerificationStatus = z.infer<typeof verificationStatus>
export type HospitalCategory = z.infer<typeof hospitalCategory>
