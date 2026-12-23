// Central site configuration. Change values here, not inside components.
export const SITE = {
  name: 'mydoctar',
  tagline: 'Global doctor discovery and appointment assistance',
  // Public origin used for canonical URLs, sitemap and Open Graph. Override at build time with SITE_URL.
  url: (import.meta.env.VITE_SITE_URL as string | undefined) ?? 'https://example.github.io/mydoctar',
  description: 'Discover doctors, hospitals and specialists worldwide, explore professional profiles, and request appointments through our coordination team.',
  pageSize: 12,
  compareMax: 3,
  recentMax: 6,
  /** Shown wherever a medical provider could be implied. */
  disclaimer: 'mydoctar is a discovery and appointment-coordination service. We are not a medical provider and do not give medical advice, diagnosis or treatment. In an emergency, contact your local emergency services.',
  demoNotice: 'Early version. Jharkhand doctor and hospital listings are copied from official hospital pages and OpenStreetMap and are not yet verified. Profiles marked Demo are fictional.',
} as const

export const NAV = [
  { label: 'Home', to: '/' },
  { label: 'Find Doctors', to: '/doctors/' },
  { label: 'Hospitals', to: '/hospitals/' },
  { label: 'Specialties', to: '/specialties/' },
  { label: 'Locations', to: '/locations/' },
  { label: 'Medical Services', to: '/services/' },
  { label: 'International Patients', to: '/services/international-patient/' },
  { label: 'Health Knowledge Centre', to: '/health-library/' },
  { label: 'About Us', to: '/about/' },
  { label: 'Contact', to: '/contact/' },
] as const

export const HOSPITAL_CATEGORY_LABEL: Record<string, string> = {
  hospital: 'Hospital', multispecialty: 'Multispecialty hospital', specialty: 'Specialty hospital', clinic: 'Clinic', diagnostic: 'Diagnostic centre',
  dental: 'Dental hospital', eye: 'Eye hospital', rehabilitation: 'Rehabilitation centre', institution: 'Medical institution',
}

export const VERIFICATION: Record<string, { label: string; description: string }> = {
  unverified: { label: 'Unverified', description: 'Credentials have not been checked by mydoctar.' },
  'partially-verified': { label: 'Partially verified', description: 'Some details were checked against a named source.' },
  'professionally-verified': { label: 'Professionally verified', description: 'Registration and qualifications were checked with the relevant authority.' },
  'doctor-claimed': { label: 'Doctor-claimed', description: 'The doctor has claimed and manages this profile after an identity check.' },
}
