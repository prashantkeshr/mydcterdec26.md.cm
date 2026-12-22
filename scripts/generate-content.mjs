// Generates content, sources and appointment config JSON (editable source of truth is the JSON in public/data).
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'data')
const w = (p, d) => writeFileSync(join(root, p), JSON.stringify(d, null, 1) + '\n')

const A = (id, title, category, summary, readMinutes, sections) => ({ id, slug: id, title, category, summary, readMinutes, publishedAt: '2026-12-01', reviewStatus: 'editorial-draft', sections: sections.map(([heading, ...body]) => ({ heading, body })) })
w('content/articles.json', { version: 1, categories: ['Doctor selection', 'Hospital selection', 'International healthcare', 'Specialty guides', 'General health'], items: [
 A('how-to-choose-a-doctor', 'How to choose a doctor for your condition', 'Doctor selection', 'A practical checklist for comparing doctors on training, experience, language and location.', 5, [
  ['Start with the right specialty', 'Different specialties treat different problems. If you are unsure which applies, a general physician can usually refer you, or you can ask our coordination team to help you narrow it down.'],
  ['Check registration and training', 'Look for the regulator that licenses the doctor in their country and confirm the registration directly with that regulator. Qualifications, residency and fellowship training show how a doctor reached their specialty.', 'On this site, each profile states what has and has not been verified.'],
  ['Consider practicalities', 'Consultation language, travel distance, hospital facilities and whether online consultation is offered all affect your experience. Write down your questions before the first visit.']]),
 A('choosing-a-hospital', 'What to look at when choosing a hospital', 'Hospital selection', 'Departments, facilities, accreditation and how to ask the right questions.', 5, [
  ['Match the hospital to the need', 'A large multispecialty hospital suits complex or multi-team care. A specialty hospital or clinic can be a better fit for focused, routine needs.'],
  ['Ask about accreditation', 'Accreditation is granted by independent bodies and should be confirmed with the accrediting organisation. We list accreditation only when it has been checked at source.'],
  ['Ask about costs and aftercare', 'Request a written estimate, ask what is included, and ask who to contact after you leave the hospital.']]),
 A('preparing-for-international-treatment', 'Preparing for medical treatment abroad', 'International healthcare', 'Records, visas, language support and follow-up planning for international patients.', 7, [
  ['Gather your records', 'Bring recent reports, imaging, a medication list and a short summary from your current doctor. Share only what is needed, and only through secure channels.'],
  ['Plan travel and stay', 'Medical visas, travel insurance and accommodation near the hospital need to be arranged well ahead. Rules differ by country, so check official government sources.'],
  ['Plan your follow-up', 'Ask how follow-up care will be coordinated with your doctor at home, and what to do if a complication arises after you return.']]),
 A('getting-a-second-opinion', 'When and how to get a second opinion', 'International healthcare', 'A second opinion can confirm or refine a diagnosis or treatment plan before a major decision.', 4, [
  ['When it helps', 'Consider a second opinion before major surgery, for a rare or complex diagnosis, or when you are unsure about a recommended treatment.'],
  ['How it works', 'You share your existing reports and questions with a second specialist, who reviews them and gives an independent view. Your own doctor remains central to your care.']]),
 A('understanding-cardiology', 'Understanding cardiology: when to see a heart specialist', 'Specialty guides', 'What cardiologists do, and the kinds of concerns that lead to a referral.', 5, [
  ['What a cardiologist does', 'Cardiologists assess and treat conditions of the heart and blood vessels, including high blood pressure, rhythm disorders, coronary disease and heart failure.'],
  ['When to seek care', 'Persistent chest discomfort, unexplained breathlessness or fainting should be assessed promptly by a doctor. In an emergency, contact local emergency services immediately; this website cannot help in emergencies.']]),
 A('understanding-orthopaedics', 'Understanding orthopaedics: bones, joints and the spine', 'Specialty guides', 'How orthopaedic care works, from physiotherapy-led treatment to joint replacement.', 5, [
  ['A wide field', 'Orthopaedic doctors treat injury and long-term wear in bones, joints, ligaments and the spine. Many problems are managed without surgery.'],
  ['Questions to ask', 'Ask about non-surgical options, expected recovery time, rehabilitation and what outcome is realistic for your situation.']]),
 A('what-is-teleconsultation', 'What to expect from an online consultation', 'General health', 'How video consultations work and what they cannot do.', 4, [
  ['Good for', 'Follow-up visits, discussing test results and initial advice are often suited to video consultation.'],
  ['Not for', 'Emergencies, and conditions that need a physical examination or tests. Rules for teleconsultation differ between countries, so a doctor may be unable to see patients located in some places.']]),
 A('preventive-health-checkups', 'Preventive health check-ups: what they are for', 'General health', 'Why check-ups are tailored to age, history and risk rather than being one-size-fits-all.', 4, [
  ['Tailored, not generic', 'The right tests depend on your age, family history and current health. A general physician can recommend a suitable schedule.'],
  ['Treat results with care', 'Results should be interpreted by a doctor who knows your history. Do not change medication without medical advice.']]),
] })

const F = (q, a) => ({ question: q, answer: a })
w('content/faqs.json', { version: 1, items: [
 { group: 'Appointments', ...F('Is an appointment request the same as a confirmed booking?', 'No. A request tells our coordination team what you need. An appointment is confirmed only after the healthcare provider confirms it, and we will tell you when that happens.') },
 { group: 'Appointments', ...F('Do you show available appointment slots?', 'No. We do not have live access to provider calendars, so we never show slots. You tell us your preferred date and time and we check with the provider.') },
 { group: 'About mydoctar', ...F('Is mydoctar a hospital or a medical provider?', 'No. We are a discovery and coordination service. We do not diagnose, treat or prescribe, and we are not a substitute for professional medical advice.') },
 { group: 'About mydoctar', ...F('Are the doctors and hospitals on this site partners?', 'Not unless a profile says so. Listings are compiled from stated sources and a listing does not imply any partnership or endorsement.') },
 { group: 'Profiles', ...F('What do the verification labels mean?', 'Unverified means we have not checked the credentials. Partially verified means some details were checked against a source. Professionally verified means registration and qualifications were checked with the relevant authority. Doctor-claimed means the doctor manages the profile. Labels are only applied after an actual check.') },
 { group: 'Profiles', ...F('Why do some profile fields say "Not provided"?', 'We do not invent information. If a detail has not been supplied or checked, we say so rather than leave it blank or guess.') },
 { group: 'Profiles', ...F('Are the profiles on this demonstration site real?', 'No. Records marked "Demonstration record" are fictional and exist to show how real profiles will look.') },
 { group: 'Privacy', ...F('Should I send medical records in the enquiry form?', 'No. Keep the message short and do not include sensitive medical details. Our team will tell you how to share records securely if needed.') },
 { group: 'Emergencies', ...F('Can I use this website in a medical emergency?', 'No. In an emergency contact your local emergency number or go to the nearest emergency department.') },
] })

w('sources/data-sources.json', { version: 1, items: [
 { id: 'src-demo', name: 'Fictional demonstration data', type: 'demonstration', status: 'active', licence: 'Project-authored', permittedUse: 'Interface demonstration only', robotsReviewed: null, notes: 'All demonstration doctors and hospitals are fictional.' },
 { id: 'src-medical-registries', name: 'Official medical registries', type: 'registry', status: 'planned', licence: 'Per registry terms', permittedUse: 'Registration checks where the registry permits lookup or data licensing', robotsReviewed: null, notes: 'Check each registry terms of use and robots.txt before any automated access.' },
 { id: 'src-hospital-sites', name: 'Hospital websites', type: 'hospital-website', status: 'planned', licence: 'Permission required', permittedUse: 'Permitted extraction or manual transcription with attribution', robotsReviewed: null, notes: 'Respect robots.txt, copyright and image licences.' },
 { id: 'src-orcid', name: 'ORCID', type: 'academic', status: 'planned', licence: 'ORCID public API terms', permittedUse: 'Public record lookups via the official API', robotsReviewed: null, notes: 'Only link records the doctor has made public.' },
 { id: 'src-pubmed', name: 'PubMed', type: 'academic', status: 'planned', licence: 'NCBI E-utilities usage policy', permittedUse: 'Publication metadata via E-utilities', robotsReviewed: null, notes: 'Author name matches are never assumed to be the same person.' },
 { id: 'src-doctor-submitted', name: 'Doctor-submitted profiles', type: 'self-submitted', status: 'planned', licence: 'Granted by the doctor', permittedUse: 'As consented by the submitting doctor', robotsReviewed: null, notes: 'Marked doctor-claimed only after identity checks.' },
] })

w('appointments/appointment-config.json', { version: 1,
  submission: { mode: 'mailto', endpoint: '', method: 'POST', note: 'Set `endpoint` (or VITE_ENQUIRY_ENDPOINT) to a secure form service URL to send enquiries directly. While empty, the form prepares an email draft instead.' },
  contact: { email: 'enquiries@mydoctar.example', whatsappNumber: '', whatsappMessage: 'Hello, I would like help with a doctor appointment request.', placeholder: true },
  consultationTypes: [{ id: 'in-person', label: 'In-person' }, { id: 'online', label: 'Online' }, { id: 'either', label: 'No preference' }],
  timePreferences: [{ id: 'morning', label: 'Morning' }, { id: 'afternoon', label: 'Afternoon' }, { id: 'evening', label: 'Evening' }, { id: 'any', label: 'Any time' }],
  countryDialCodes: [['India', '+91'], ['United Arab Emirates', '+971'], ['Singapore', '+65'], ['Thailand', '+66'], ['United Kingdom', '+44'], ['Germany', '+49'], ['United States', '+1'], ['Other', '+']],
  messageMaxLength: 500,
  future: ['real-time availability', 'hospital scheduling systems', 'confirmation', 'rescheduling and cancellation', 'patient accounts', 'notifications', 'payments'],
})
console.log('content written')
