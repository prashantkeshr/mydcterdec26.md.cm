import { Link } from 'react-router-dom'
import { CalendarCheck, Mail, MessageCircle } from 'lucide-react'
import { loadAppointmentConfig } from '@/lib/data'
import { useAsync } from '@/lib/hooks'
import { contactLinks } from '@/lib/contact'
import { SupportArt } from './art'

export default function ContactSection({ heading = 'Need help finding the right doctor?', text = 'Tell us what you need. Our coordination team will suggest suitable doctors and contact the provider for you.' }: { heading?: string; text?: string }) {
  const cfg = useAsync(loadAppointmentConfig, [])
  const links = cfg.data ? contactLinks(cfg.data, 'Hello, I need help finding a doctor.') : null
  return (
    <section className="grain bg-gradient-to-br from-navy via-navy-2 to-[#0b63ae] text-white overflow-hidden" aria-labelledby="cta-h">
      <div className="container-x py-14 lg:py-16 grid lg:grid-cols-[1.4fr_1fr] gap-8 items-center">
        <div>
          <h2 id="cta-h" className="text-3xl sm:text-4xl">{heading}</h2>
          <p className="mt-3 text-white/85 max-w-xl">{text}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/appointment/" className="btn bg-white text-navy hover:bg-white/90"><CalendarCheck size={17} aria-hidden="true" />Request Appointment</Link>
            {links?.whatsapp && <a className="btn btn-on-navy" href={links.whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} aria-hidden="true" />WhatsApp</a>}
            {links && <a className="btn btn-on-navy" href={links.email}><Mail size={17} aria-hidden="true" />Email us</a>}
          </div>
          <p className="mt-5 text-sm text-white/70 max-w-xl">Appointment requests are confirmed only after the healthcare provider confirms. For emergencies, contact local emergency services.</p>
        </div>
        <SupportArt className="hidden lg:block w-full max-w-sm justify-self-end h-auto" />
      </div>
    </section>
  )
}
