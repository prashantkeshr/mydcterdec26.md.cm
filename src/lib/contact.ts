import type { AppointmentConfig } from '@/types/schemas'
/** Builds email and WhatsApp links. WhatsApp is hidden until a number is configured. */
export function contactLinks(config: Pick<AppointmentConfig, 'contact'>, message: string) {
  const { email, whatsappNumber } = config.contact
  return {
    email: `mailto:${email}?subject=${encodeURIComponent('Appointment assistance enquiry')}&body=${encodeURIComponent(message)}`,
    whatsapp: whatsappNumber ? `https://wa.me/${whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(message)}` : null,
  }
}
