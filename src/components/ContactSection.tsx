import { Link } from 'react-router-dom'
import { CalendarCheck, Mail, MessageCircle } from 'lucide-react'
import { loadAppointmentConfig } from '@/lib/data'
import { useAsync } from '@/lib/hooks'
import { contactLinks } from '@/lib/contact'

export default function ContactSection({ heading = 'Need help finding the right doctor?', text = 'Tell us what you need. Our coordination team will suggest suitable doctors and contact the provider for you.' }: { heading?: string; text?: string }) {
  const cfg = useAsync(loadAppointmentConfig, [])
  const links = cfg.data ? contactLinks(cfg.data, 'Hello, I need help finding a doctor.') : null
  return (
    <section className="bg-navy text-white" aria-labelledby="cta-h">
      <div className="container-x py-14 grid lg:grid-cols-[1.3fr_1fr] gap-8 items-center">
        <div><h2 id="cta-h" className="text-3xl">{heading}</h2><p className="mt-3 text-white/80 max-w-xl">{text}</p>
          <p className="mt-3 text-sm text-white/65">Appointment requests are confirmed only after the healthcare provider confirms. For emergencies, contact local emergency services.</p></div>
        <div className="flex flex-wrap gap-3 lg:justify-end">
          <Link to="/appointment/" className="btn btn-primary"><CalendarCheck size={17} aria-hidden="true" />Request Appointment</Link>
          {links?.whatsapp && <a className="btn btn-on-navy" href={links.whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} aria-hidden="true" />WhatsApp</a>}
          {links && <a className="btn btn-on-navy" href={links.email}><Mail size={17} aria-hidden="true" />Email us</a>}
        </div>
      </div>
    </section>
  )
}
