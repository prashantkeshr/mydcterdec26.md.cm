import { Link } from 'react-router-dom'
import { SITE } from '@/config/site'
import { Logo } from './Header'

const cols = [
  { h: 'Discover', l: [['Find Doctors', '/doctors/'], ['Hospitals', '/hospitals/'], ['Specialties', '/specialties/'], ['Locations', '/locations/'], ['Expertise explorer', '/expertise/'], ['Compare doctors', '/compare/']] },
  { h: 'Services', l: [['Appointment assistance', '/services/appointment-assistance/'], ['Second opinion', '/services/second-opinion/'], ['International patients', '/services/international-patient/'], ['Teleconsultation', '/services/teleconsultation/'], ['Hospital selection', '/services/hospital-selection/']] },
  { h: 'Company', l: [['About us', '/about/'], ['Health Knowledge Centre', '/health-library/'], ['How we source data', '/data-sources/'], ['For doctors: claim a profile', '/claim-profile/'], ['Contact', '/contact/']] },
  { h: 'Legal', l: [['Privacy policy', '/privacy-policy/'], ['Terms and conditions', '/terms-and-conditions/']] },
]
export default function Footer() {
  return (
    <footer className="bg-navy text-white/80 mt-auto">
      <div className="container-x py-12 grid gap-10 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div>
          <Logo light />
          <p className="mt-4 text-sm max-w-xs">{SITE.tagline}.</p>
        </div>
        {cols.map((c) => (
          <nav key={c.h} aria-label={c.h}>
            <h2 className="font-sans font-semibold text-white text-sm mb-3">{c.h}</h2>
            <ul className="space-y-2 text-sm">{c.l.map(([t, to]) => <li key={to}><Link to={to} className="hover:text-white hover:underline underline-offset-2">{t}</Link></li>)}</ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/15">
        <div className="container-x py-6 text-xs text-white/70 space-y-2">
          <p><strong className="text-white">Not for emergencies.</strong> {SITE.disclaimer}</p>
          <p>{SITE.demoNotice}</p>
          <p>© {new Date().getFullYear()} {SITE.name}</p>
        </div>
      </div>
    </footer>
  )
}
