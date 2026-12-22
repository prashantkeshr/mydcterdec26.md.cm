import { useEffect } from 'react'
import { SITE } from '@/config/site'
import type { Doctor, Hospital } from '@/types/schemas'
import type { Taxonomy } from '@/lib/data'

// Demonstration records should not be indexed as if they were real professionals.
const INDEX_DEMO = import.meta.env.VITE_INDEX_DEMO === 'true'

export interface SeoInput { title: string; description: string; path: string; jsonLd?: object[]; noindex?: boolean; demo?: boolean }
export const abs = (path: string) => SITE.url.replace(/\/$/, '') + path

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el) }
  el.setAttribute('content', content)
}

export function useSeo({ title, description, path, jsonLd, noindex, demo }: SeoInput) {
  const full = path === '/' ? `${SITE.name} — ${SITE.tagline}` : `${title} | ${SITE.name}`
  const hide = noindex || (demo && !INDEX_DEMO)
  const ld = JSON.stringify(jsonLd ?? [])
  useEffect(() => {
    document.title = full
    setMeta('name', 'description', description)
    setMeta('name', 'robots', hide ? 'noindex,follow' : 'index,follow')
    setMeta('property', 'og:title', full)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:type', 'website')
    setMeta('property', 'og:url', abs(path))
    setMeta('property', 'og:site_name', SITE.name)
    setMeta('name', 'twitter:card', 'summary')
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link) }
    link.href = abs(path)
    document.head.querySelectorAll('script[data-ld]').forEach((n) => n.remove())
    for (const obj of JSON.parse(ld) as object[]) {
      const s = document.createElement('script'); s.type = 'application/ld+json'; s.dataset.ld = '1'; s.text = JSON.stringify(obj); document.head.appendChild(s)
    }
  }, [full, description, path, hide, ld])
}

export const breadcrumbLd = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
})

/** Conservative Physician markup: identity, specialty and city only. No ratings, availability or unverified affiliations. */
export function physicianLd(d: Doctor, tax: Taxonomy) {
  const city = tax.cityById.get(d.locations[0]?.cityId ?? '')
  const country = tax.countryById.get(d.locations[0]?.countryId ?? '')
  return {
    '@context': 'https://schema.org', '@type': 'Physician', name: d.name, url: abs(`/doctors/${d.slug}/`),
    medicalSpecialty: tax.specialtyById.get(d.specialtyId)?.name,
    ...(city && country ? { address: { '@type': 'PostalAddress', addressLocality: city.name, addressCountry: country.iso2 } } : {}),
    ...(d.verification.status !== 'unverified' && d.verification.verifiedAt ? { description: `Verification status: ${d.verification.status}.` } : {}),
  }
}
export function hospitalLd(h: Hospital, tax: Taxonomy) {
  const city = tax.cityById.get(h.address.cityId), country = tax.countryById.get(h.address.countryId)
  return {
    '@context': 'https://schema.org', '@type': h.category === 'clinic' ? 'MedicalClinic' : 'Hospital', name: h.name, url: abs(`/hospitals/${h.slug}/`),
    ...(city && country ? { address: { '@type': 'PostalAddress', addressLocality: city.name, addressCountry: country.iso2 } } : {}),
    ...(h.contact.website ? { sameAs: [h.contact.website] } : {}),
  }
}
export const orgLd = { '@context': 'https://schema.org', '@type': 'Organization', name: SITE.name, description: SITE.description, url: SITE.url }
