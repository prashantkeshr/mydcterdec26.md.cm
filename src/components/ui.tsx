import { type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity, AlertTriangle, Baby, Bean, Bone, Brain, ChevronLeft, ChevronRight, Dna, Droplets, Eye, Flower2, Gauge, Hand, HeartPulse, Info, Loader2, Pill, ScanFace, Scissors, Smile, Stethoscope, Wind, BadgeCheck, ShieldCheck, ShieldQuestion, UserCheck, CircleHelp,
} from 'lucide-react'
import { DoctorPortrait, PatternBand } from './art'
import { VERIFICATION } from '@/config/site'
import type { VerificationStatus } from '@/types/schemas'

const ICONS: Record<string, typeof Activity> = { Activity, Baby, Bean, Bone, Brain, Dna, Droplets, Eye, Flower2, Gauge, Hand, HeartPulse, Pill, ScanFace, Scissors, Smile, Stethoscope, Wind }
export function SpecialtyIcon({ name, size = 22 }: { name: string; size?: number }) {
  const I = ICONS[name] ?? Stethoscope
  return <I size={size} strokeWidth={1.6} aria-hidden="true" />
}

export function Avatar({ name, size = 64 }: { name: string; size?: number }) {
  return <DoctorPortrait seed={name} size={size} rounded={size >= 80 ? 'rounded-2xl' : 'rounded-xl'} className="ring-1 ring-line" />
}

const V_ICON: Record<VerificationStatus, typeof BadgeCheck> = { unverified: ShieldQuestion, 'partially-verified': ShieldCheck, 'professionally-verified': BadgeCheck, 'doctor-claimed': UserCheck }
export function VerificationBadge({ status }: { status: VerificationStatus }) {
  const I = V_ICON[status]
  const good = status !== 'unverified'
  return (
    <span title={VERIFICATION[status].description} className={`inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold ${good ? 'text-brand' : 'text-muted'}`}>
      <I size={15} strokeWidth={1.8} aria-hidden="true" />{VERIFICATION[status].label}
    </span>
  )
}
export function DemoBadge({ label = 'Demonstration record' }: { label?: string }) {
  return <span className="inline-flex items-center gap-1 rounded-sm bg-warn-bg text-warn-fg px-1.5 py-0.5 text-xs font-semibold"><Info size={12} aria-hidden="true" />{label}</span>
}
export const NotProvided = ({ text = 'Not provided' }: { text?: string }) => <span className="text-muted italic">{text}</span>

export function Breadcrumbs({ items }: { items: { name: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight size={14} aria-hidden="true" />}
            {it.to && i < items.length - 1 ? <Link to={it.to} className="hover:text-brand underline-offset-2 hover:underline">{it.name}</Link> : <span aria-current={i === items.length - 1 ? 'page' : undefined} className={i === items.length - 1 ? 'text-fg' : ''}>{it.name}</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}

export function PageHeader({ title, intro, crumbs, children }: { title: string; intro?: ReactNode; crumbs?: { name: string; to?: string }[]; children?: ReactNode }) {
  return (
    <header className="bg-navy text-white relative overflow-hidden">
      <PatternBand className="absolute inset-y-0 right-0 h-full w-2/3 max-w-2xl pointer-events-none hidden sm:block" />
      <div className="container-x py-10 lg:py-14 relative">
        {crumbs && <div className="mb-5 [&_*]:!text-white/70 [&_[aria-current]]:!text-white"><Breadcrumbs items={crumbs} /></div>}
        <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] max-w-3xl">{title}</h1>
        {intro && <p className="mt-4 max-w-2xl text-white/80 text-lg">{intro}</p>}
        {children && <div className="mt-6">{children}</div>}
      </div>
    </header>
  )
}

export function SectionHead({ title, intro, action }: { title: string; intro?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
      <div className="max-w-2xl"><span className="block w-10 h-1 rounded-full bg-brand mb-3" aria-hidden="true" />
        <h2 className="text-2xl sm:text-3xl">{title}</h2>
        {intro && <p className="mt-2 text-muted">{intro}</p>}
      </div>
      {action}
    </div>
  )
}

export function Loading({ label = 'Loading' }: { label?: string }) {
  return <div role="status" className="flex items-center justify-center gap-2 py-20 text-muted"><Loader2 className="animate-spin" size={20} aria-hidden="true" />{label}…</div>
}
export function ErrorState({ title = 'Something went wrong', message, action }: { title?: string; message?: string; action?: ReactNode }) {
  return (
    <div role="alert" className="container-x py-16">
      <div className="card p-8 max-w-xl"><AlertTriangle className="text-brand mb-3" aria-hidden="true" /><h2 className="text-xl">{title}</h2>
        {message && <p className="mt-2 text-muted">{message}</p>}{action && <div className="mt-5">{action}</div>}</div>
    </div>
  )
}
export function EmptyState({ title, message, action }: { title: string; message: string; action?: ReactNode }) {
  return (
    <div className="card p-8 text-center">
      <CircleHelp className="mx-auto text-muted mb-3" aria-hidden="true" />
      <h3 className="text-xl">{title}</h3><p className="mt-2 text-muted max-w-md mx-auto">{message}</p>{action && <div className="mt-5">{action}</div>}
    </div>
  )
}
export function NotFound({ what = 'page' }: { what?: string }) {
  return <ErrorState title={`We couldn't find that ${what}`} message="The link may be out of date, or the record may have been removed." action={<Link to="/" className="btn btn-primary">Back to home</Link>} />
}

export function Pagination({ page, pages, onChange }: { page: number; pages: number; onChange: (p: number) => void }) {
  if (pages <= 1) return null
  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-3 mt-8">
      <button className="btn btn-outline" disabled={page <= 1} onClick={() => onChange(page - 1)}><ChevronLeft size={16} aria-hidden="true" />Previous</button>
      <span className="text-sm text-muted" aria-live="polite">Page {page} of {pages}</span>
      <button className="btn btn-outline" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next<ChevronRight size={16} aria-hidden="true" /></button>
    </nav>
  )
}

export const DEMO_TEXT = 'Fictional demonstration record'
