import { Award, Briefcase, GraduationCap, Stethoscope } from 'lucide-react'
import type { Doctor } from '@/types/schemas'

export interface TimelineEvent { year: number | null; end?: number | null; kind: 'education' | 'training' | 'position' | 'award'; title: string; place?: string | null }
export function buildTimeline(d: Doctor): TimelineEvent[] {
  const ev: TimelineEvent[] = [
    ...d.qualifications.map((q) => ({ year: q.year, kind: 'education' as const, title: q.degree, place: [q.institution, q.country].filter(Boolean).join(', ') })),
    ...d.training.map((t) => ({ year: t.startYear ?? t.endYear, end: t.endYear, kind: 'training' as const, title: t.title, place: t.institution })),
    ...d.positions.map((p) => ({ year: p.startYear, end: p.endYear, kind: 'position' as const, title: p.title, place: p.organisation })),
    ...d.awards.map((a) => ({ year: a.year, kind: 'award' as const, title: a.title, place: a.issuer })),
  ]
  return ev.sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999))
}
const ICON = { education: GraduationCap, training: Stethoscope, position: Briefcase, award: Award }
const LABEL = { education: 'Education', training: 'Training', position: 'Position', award: 'Recognition' }

export default function Timeline({ events }: { events: TimelineEvent[] }) {
  return (
    <ol className="relative border-l border-line ml-3 space-y-6">
      {events.map((e, i) => { const I = ICON[e.kind]; return (
        <li key={i} className="pl-7 relative">
          <span className="absolute -left-[13px] top-0.5 size-6 rounded-full bg-surface border border-line grid place-items-center text-brand"><I size={13} aria-hidden="true" /></span>
          <p className="text-sm text-muted tabular-nums">{e.year ?? 'Year not provided'}{e.end !== undefined && e.end !== e.year ? ` – ${e.end ?? 'present'}` : ''} <span className="sr-only">, {LABEL[e.kind]}</span></p>
          <p className="font-semibold leading-snug">{e.title}</p>
          {e.place && <p className="text-sm text-muted">{e.place}</p>}
        </li>) })}
    </ol>
  )
}
