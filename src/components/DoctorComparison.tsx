import { Link } from 'react-router-dom'
import { X } from 'lucide-react'
import type { Doctor } from '@/types/schemas'
import { useTax } from '@/context/useTax'
import { Avatar, NotProvided, VerificationBadge } from './ui'
import { join } from '@/lib/format'

export default function DoctorComparison({ doctors, onRemove }: { doctors: Doctor[]; onRemove: (id: string) => void }) {
  const tax = useTax()
  const rows: [string, (d: Doctor) => React.ReactNode][] = [
    ['Specialty', (d) => tax.specialtyById.get(d.specialtyId)?.name],
    ['Subspecialties', (d) => d.subspecialtyIds.map((i) => tax.subById.get(i)?.name).join(', ') || <NotProvided />],
    ['Qualifications', (d) => d.qualifications.map((q) => q.degree).join(', ') || <NotProvided />],
    ['Training', (d) => d.training.map((t) => t.title).join('; ') || <NotProvided />],
    ['Experience', (d) => (d.experienceYears != null ? `${d.experienceYears} years (${d.experienceBasis === 'verified' ? 'verified' : 'unverified'})` : <NotProvided />)],
    ['Location', (d) => join(tax.cityById.get(d.locations[0]?.cityId)?.name, tax.countryById.get(d.locations[0]?.countryId)?.name)],
    ['Hospital affiliations', (d) => d.hospitalIds.map((i) => tax.hospitalById.get(i)?.name.replace(/^Demo /, '')).join(', ') || <NotProvided />],
    ['Consultation', (d) => d.consultation.types.map((t) => (t === 'online' ? 'Online' : 'In-person')).join(', ')],
    ['Languages', (d) => d.consultation.languages.join(', ') || <NotProvided />],
    ['Conditions managed', (d) => d.conditions.join(', ') || <NotProvided />],
    ['Procedures', (d) => d.procedures.join(', ') || <NotProvided />],
    ['Publications listed', (d) => d.publications.length],
    ['Verification', (d) => <VerificationBadge status={d.verification.status} />],
  ]
  return (
    <div className="overflow-x-auto card">
      <table className="w-full text-sm min-w-[40rem]">
        <caption className="sr-only">Side-by-side comparison of selected doctors</caption>
        <thead>
          <tr><td className="p-4 w-40" />{doctors.map((d) => (
            <th key={d.id} scope="col" className="p-4 text-left align-top font-normal border-l border-line">
              <div className="flex justify-between gap-2"><Avatar name={d.name} size={48} /><button onClick={() => onRemove(d.id)} aria-label={`Remove ${d.name} from comparison`} className="text-muted hover:text-fg h-fit"><X size={18} /></button></div>
              <Link to={`/doctors/${d.slug}/`} className="block mt-3 font-display text-xl hover:text-brand">{d.name}</Link>
              <span className="text-muted">{d.title}</span>
            </th>))}</tr>
        </thead>
        <tbody>
          {rows.map(([label, fn]) => (
            <tr key={label} className="border-t border-line align-top"><th scope="row" className="p-4 text-left text-muted font-medium">{label}</th>{doctors.map((d) => <td key={d.id} className="p-4 border-l border-line">{fn(d)}</td>)}</tr>))}
          <tr className="border-t border-line"><td className="p-4" />{doctors.map((d) => <td key={d.id} className="p-4 border-l border-line"><Link className="btn btn-primary" to={`/appointment/?doctor=${d.slug}`}>Request appointment</Link></td>)}</tr>
        </tbody>
      </table>
    </div>
  )
}
