export interface Doc { title: string; description: string; intro: string; sections: { h: string; p: string[] }[] }

export const ABOUT: Doc = { title: 'About us', description: 'mydoctar is a global doctor discovery and appointment coordination service.', intro: 'We help people find doctors and hospitals around the world and coordinate appointment requests with providers.',
  sections: [
    { h: 'What we do', p: ['mydoctar is a discovery directory and consultancy. You can explore doctor and hospital profiles, compare options and ask our team to request an appointment on your behalf.', 'We are not a hospital, clinic or medical provider, and we do not diagnose, treat or prescribe.'] },
    { h: 'How we treat information', p: ['Every record keeps its source and the date it was retrieved. Verification labels are applied only after an actual check, never automatically. When something is not known, the profile says “Not provided”.', 'AI tools may help us extract or classify information. They never certify a doctor’s credentials.'] },
    { h: 'Independence', p: ['A listing does not mean a doctor or hospital is our partner, and we do not imply endorsement. We do not display ratings, availability or partnerships we cannot substantiate.'] },
    { h: 'This version', p: ['This is an early version. For Jharkhand, doctor names, designations and qualifications are copied from the official pages of AIIMS Deoghar and Paras HEC Hospital, Ranchi, with a link to each source. Hospital and clinic listings come from community-maintained OpenStreetMap data. None of this has been checked against the medical council registers yet, and every profile says so. Profiles marked Demo are fictional examples used to show how the site works. Doctors can ask for a correction or removal through the claim-profile page.'] },
  ] }

export const PRIVACY: Doc = { title: 'Privacy policy', description: 'How mydoctar collects, uses and protects personal information.', intro: 'This policy explains what we collect when you use this website and why. It is a starting template: have it reviewed by qualified legal counsel for each country you operate in before launch.',
  sections: [
    { h: 'What we collect', p: ['Appointment request: your name, email, mobile number, country, the doctor, hospital or specialty you chose, your consultation preferences, and an optional short message.', 'On your device: your theme choice, the doctors you recently viewed and your comparison selection are stored in your browser’s local storage. This stays on your device and is never sent to us.'] },
    { h: 'What we ask you not to send', p: ['Please do not include medical records, test results, government identifiers or payment details in the form. If records are needed, our team will explain a secure way to share them.'] },
    { h: 'How we use it', p: ['We use your request details only to contact you and the healthcare provider about your request, and to keep a record of that request. We do not sell personal information.'] },
    { h: 'Who receives it', p: ['Your request is sent to our designated enquiry system and, when needed to arrange your request, to the healthcare provider you chose. Enquiry submissions may be processed by a secure third-party form service that we configure.'] },
    { h: 'Your choices', p: ['You can ask us to access, correct or delete your request details by emailing us. You can clear locally stored preferences at any time in your browser settings or with the “Clear history” control.'] },
    { h: 'Doctor and hospital information', p: ['Professional information about doctors is compiled from authorised, attributed sources. Doctors may ask us to correct or remove their profile through our contact page.'] },
    { h: 'Retention and security', p: ['We keep request details only as long as needed to handle the request and meet legal obligations. We use reputable services and limit access to the team members who coordinate requests.'] },
  ] }

export const TERMS: Doc = { title: 'Terms and conditions', description: 'The terms for using the mydoctar website and appointment request service.', intro: 'Please read these terms before using mydoctar. This is a starting template and should be reviewed by qualified legal counsel before launch.',
  sections: [
    { h: 'Our role', p: ['mydoctar provides a directory and appointment-coordination service. We are not a medical provider. Information on this site is not medical advice and is not a substitute for consulting a qualified doctor.'] },
    { h: 'Emergencies', p: ['This service is not for emergencies. If you may need urgent care, contact your local emergency number or go to the nearest emergency department.'] },
    { h: 'Appointment requests', p: ['Submitting a request does not create an appointment. An appointment exists only when the healthcare provider confirms it. Any fees, cancellation rules and treatment are agreed directly with the provider.'] },
    { h: 'Accuracy of listings', p: ['We work to keep listings accurate and show their sources and verification status, but we cannot guarantee that every detail is complete or current. Always confirm credentials and details with the doctor, hospital or relevant regulator.'] },
    { h: 'No endorsement', p: ['A listing does not imply endorsement or partnership. Trademarks and names belong to their owners.'] },
    { h: 'Acceptable use', p: ['Do not misuse the site, attempt to disrupt it, collect its data in bulk without permission, or submit false requests.'] },
    { h: 'Liability', p: ['To the extent the law allows, mydoctar is not liable for decisions made on the basis of information on this site, or for care provided by third parties.'] },
    { h: 'Changes', p: ['We may update these terms. The date of the latest version will be shown here.'] },
  ] }
