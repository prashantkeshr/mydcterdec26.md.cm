import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Building2, Check, Clock, Globe2, GitCompareArrows, MapPin, Video } from 'lucide-react'
import type { DoctorIndex, HospitalIndex, Specialty } from '@/types/schemas'
import { useTax } from '@/context/useTax'
import { useApp } from '@/context/AppContext'
import { HospitalBanner } from './art'
import { Avatar, DemoBadge, SpecialtyIcon, VerificationBadge } from './ui'
import { HOSPITAL_CATEGORY_LABEL, SITE } from '@/config/site'
import { join } from '@/lib/format'

export function DoctorCard({ doctor: d, compact = false }: { doctor: DoctorIndex; compact?: boolean }) {
  const tax = useTax(); const { compare, toggleCompare } = useApp()
  const spec = tax.specialtyById.get(d.specialtyId)
  const city = tax.cityById.get(d.cityId), country = tax.countryById.get(d.countryId)
  const hosp = d.hospitalIds.map((id) => tax.hospitalById.get(id)).filter(Boolean)
  const picked = compare.includes(d.id)
  const full = !picked && compare.length >= SITE.compareMax
  return (
    <article className="card card-link p-5 flex flex-col gap-4 h-full">
      <div className="flex gap-4">
        <Avatar name={d.name} />
        <div className="min-w-0">
          <h3 className="text-xl leading-tight"><Link to={`/doctors/${d.slug}/`} className="hover:text-brand">{d.name}</Link></h3>
          <p className="text-sm text-muted">{d.title}</p>
          <p className="text-sm mt-1 font-medium">{spec?.name}{d.qualifications.length > 0 && <span className="text-muted font-normal"> · {d.qualifications.join(', ')}</span>}</p>
        </div>
      </div>
      <ul className="text-sm space-y-1.5 text-muted">
        <li className="flex gap-2"><MapPin size={15} className="mt-0.5 shrink-0" aria-hidden="true" />{join(city?.name, country?.name)}</li>
        {hosp[0] && <li className="flex gap-2"><Building2 size={15} className="mt-0.5 shrink-0" aria-hidden="true" /><span>{hosp[0].name.replace(/^Demo /, '')}{hosp.length > 1 && ` +${hosp.length - 1} more`}</span></li>}
        {!compact && d.experienceYears != null && <li className="flex gap-2"><Clock size={15} className="mt-0.5 shrink-0" aria-hidden="true" />{d.experienceYears} years (unverified)</li>}
        {!compact && <li className="flex gap-2"><Globe2 size={15} className="mt-0.5 shrink-0" aria-hidden="true" />{d.languages.join(', ')}</li>}
        {!compact && d.consultationTypes.includes('online') && <li className="flex gap-2"><Video size={15} className="mt-0.5 shrink-0" aria-hidden="true" />Online consultation offered</li>}
      </ul>
      <div className="mt-auto pt-3 border-t border-line flex flex-wrap items-center gap-x-3 gap-y-2 justify-between">
        <div className="flex flex-col gap-1"><VerificationBadge status={d.verificationStatus} />{d.isDemo && <DemoBadge />}</div>
        <div className="flex gap-2">
          <button onClick={() => toggleCompare(d.id)} disabled={full} aria-pressed={picked} className={`btn btn-outline !px-3 !py-1.5 text-sm ${picked ? '!border-brand !text-brand' : ''}`} title={full ? `You can compare up to ${SITE.compareMax} doctors` : undefined}>
            {picked ? <Check size={15} aria-hidden="true" /> : <GitCompareArrows size={15} aria-hidden="true" />}{picked ? 'Added' : 'Compare'}
          </button>
          <Link to={`/doctors/${d.slug}/`} className="btn btn-primary !px-3 !py-1.5 text-sm">View profile<span className="sr-only"> of {d.name}</span></Link>
        </div>
      </div>
    </article>
  )
}

export function HospitalCard({ hospital: h, doctorCount }: { hospital: HospitalIndex; doctorCount?: number }) {
  const tax = useTax()
  const city = tax.cityById.get(h.cityId), country = tax.countryById.get(h.countryId)
  return (
    <article className="card card-link flex flex-col h-full overflow-hidden">
      <HospitalBanner seed={h.id} className="w-full h-28 border-b border-line" />
      <div className="p-5 flex flex-col gap-3 flex-1">
      <div className="flex gap-3 items-start">
        <div>
          <h3 className="text-xl leading-tight"><Link to={`/hospitals/${h.slug}/`} className="hover:text-brand">{h.name}</Link></h3>
          <p className="text-sm text-muted">{HOSPITAL_CATEGORY_LABEL[h.category]}</p>
        </div>
      </div>
      <p className="text-sm text-muted flex gap-2"><MapPin size={15} className="mt-0.5 shrink-0" aria-hidden="true" />{join(city?.name, country?.name)}</p>
      <p className="text-sm text-muted">{h.departments.slice(0, 4).map((id) => tax.specialtyById.get(id)?.name).join(' · ')}{h.departments.length > 4 && ` · +${h.departments.length - 4}`}</p>
      <div className="mt-auto pt-3 border-t border-line flex justify-between items-center text-sm">
        <span className="text-muted">{doctorCount != null ? `${doctorCount} doctor${doctorCount === 1 ? '' : 's'} listed` : ''}</span>
        {h.isDemo && <DemoBadge />}
      </div>
      </div>
    </article>
  )
}

export function SpecialtyCard({ specialty: s, count }: { specialty: Specialty; count?: number }) {
  return (
    <Link to={`/specialties/${s.slug}/`} className="card card-link p-5 flex gap-4 items-start h-full">
      <span className="size-12 shrink-0 rounded-xl bg-gradient-to-br from-brand-soft to-surface-2 text-brand grid place-items-center ring-1 ring-line"><SpecialtyIcon name={s.icon} size={24} /></span>
      <span>
        <span className="block font-semibold">{s.name}</span>
        <span className="block text-sm text-muted mt-0.5 line-clamp-2">{s.description}</span>
        {count != null && <span className="block text-xs text-muted mt-2">{count} doctor{count === 1 ? '' : 's'} listed</span>}
      </span>
    </Link>
  )
}

/** Hospital cards with incremental loading so very large lists stay fast. */
export function HospitalGrid({ hospitals, doctorCounts, step = 12 }: { hospitals: HospitalIndex[]; doctorCounts?: Record<string, number>; step?: number }) {
  const [n, setN] = useState(step)
  useEffect(() => setN(step), [hospitals, step])
  return (
    <>
      <ul className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">{hospitals.slice(0, n).map((h) => <li key={h.id}><HospitalCard hospital={h} doctorCount={doctorCounts?.[h.id]} /></li>)}</ul>
      {n < hospitals.length && (
        <div className="mt-8 text-center"><p className="text-sm text-muted mb-3" aria-live="polite">Showing {Math.min(n, hospitals.length)} of {hospitals.length}</p>
          <button className="btn btn-outline" onClick={() => setN(n + step * 2)}>Show more</button></div>
      )}
    </>
  )
}
