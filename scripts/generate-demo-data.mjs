// Generates the DEMONSTRATION datasets under public/data/.
// Every doctor and hospital produced here is fictional and flagged `isDemo: true`.
// Replace these files with real, licensed, verified data (see docs/DATA-COLLECTION.md).
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'data')
const out = (p, data) => {
  const f = join(root, p)
  mkdirSync(dirname(f), { recursive: true })
  writeFileSync(f, JSON.stringify(data, null, 1) + '\n')
}
const slug = (s) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const NOW = '2026-12-01'
const YEAR = 2026

// ---------------------------------------------------------------- specialties
// [id, name, icon, description, layTerms, aliases, [subspecialties], [conditions], [procedures]]
const S = [
  ['cardiology', 'Cardiology', 'HeartPulse', 'Diagnosis and care of heart and blood-vessel conditions, from rhythm problems to coronary disease.', ['heart specialist', 'heart doctor', 'cardiac doctor'], ['cardiologist', 'cardiac'], ['Interventional Cardiology', 'Electrophysiology', 'Heart Failure', 'Paediatric Cardiology', 'Preventive Cardiology'], ['Coronary artery disease', 'Hypertension', 'Heart failure', 'Arrhythmia', 'Valvular heart disease'], ['Coronary angiography', 'Angioplasty and stenting', 'Echocardiography', 'Pacemaker implantation']],
  ['neurology', 'Neurology', 'Brain', 'Care for conditions of the brain, spinal cord and nerves, including stroke, epilepsy and movement disorders.', ['brain specialist', 'brain doctor', 'nerve doctor'], ['neurologist', 'neuro'], ['Epilepsy', 'Stroke Neurology', 'Movement Disorders', 'Headache Medicine', 'Neuromuscular Medicine'], ['Stroke', 'Epilepsy', 'Migraine', "Parkinson's disease", 'Multiple sclerosis'], ['EEG', 'Nerve conduction study', 'Lumbar puncture']],
  ['oncology', 'Oncology', 'Dna', 'Evaluation and treatment of cancer through medical, radiation and surgical approaches, often in multidisciplinary teams.', ['cancer doctor', 'cancer specialist', 'tumour doctor'], ['oncologist', 'cancer care'], ['Medical Oncology', 'Radiation Oncology', 'Surgical Oncology', 'Haemato-oncology', 'Paediatric Oncology'], ['Breast cancer', 'Lung cancer', 'Colorectal cancer', 'Lymphoma', 'Prostate cancer'], ['Chemotherapy', 'Radiotherapy', 'Immunotherapy', 'Tumour resection']],
  ['orthopaedics', 'Orthopaedics', 'Bone', 'Care for bones, joints, ligaments and the spine, including injury, degeneration and joint replacement.', ['bone doctor', 'bone specialist', 'joint doctor', 'bone surgeon'], ['orthopedics', 'orthopaedic', 'orthopedic', 'orthopaedist'], ['Joint Replacement', 'Sports Medicine', 'Spine Surgery', 'Paediatric Orthopaedics', 'Orthopaedic Trauma'], ['Osteoarthritis', 'Fractures', 'ACL injury', 'Scoliosis', 'Slipped disc'], ['Knee replacement', 'Hip replacement', 'Arthroscopy', 'Spinal fusion']],
  ['dermatology', 'Dermatology', 'ScanFace', 'Medical and procedural care for skin, hair and nail conditions.', ['skin doctor', 'skin specialist', 'hair doctor'], ['dermatologist', 'skin'], ['Cosmetic Dermatology', 'Paediatric Dermatology', 'Dermatopathology', 'Trichology'], ['Acne', 'Eczema', 'Psoriasis', 'Alopecia', 'Vitiligo'], ['Skin biopsy', 'Phototherapy', 'Laser treatment']],
  ['gastroenterology', 'Gastroenterology', 'Pill', 'Care for the digestive system, including the stomach, intestines, liver and pancreas.', ['stomach doctor', 'digestive specialist', 'liver doctor', 'gut doctor'], ['gastroenterologist', 'gastro', 'gi'], ['Hepatology', 'Therapeutic Endoscopy', 'Inflammatory Bowel Disease', 'Pancreatic and Biliary Disease'], ['GERD', 'Irritable bowel syndrome', "Crohn's disease", 'Fatty liver disease', 'Hepatitis'], ['Colonoscopy', 'Upper GI endoscopy', 'ERCP']],
  ['nephrology', 'Nephrology', 'Bean', 'Care for kidney disease, blood pressure related to the kidneys, dialysis and transplant medicine.', ['kidney doctor', 'kidney specialist'], ['nephrologist', 'renal'], ['Dialysis', 'Transplant Nephrology', 'Glomerular Disease'], ['Chronic kidney disease', 'Kidney stones', 'Nephrotic syndrome', 'Acute kidney injury'], ['Haemodialysis', 'Peritoneal dialysis', 'Kidney biopsy']],
  ['urology', 'Urology', 'Droplets', 'Surgical and medical care for the urinary tract and the male reproductive system.', ['urine doctor', 'prostate doctor'], ['urologist', 'urological'], ['Endourology', 'Uro-oncology', 'Andrology', 'Paediatric Urology'], ['Kidney stones', 'Enlarged prostate', 'Urinary incontinence', 'Urinary tract infection'], ['Cystoscopy', 'Lithotripsy', 'Prostate surgery']],
  ['gynaecology', 'Gynaecology', 'Flower2', "Care for women's reproductive health, pregnancy and childbirth.", ['women doctor', "women's doctor", 'pregnancy doctor', 'maternity doctor'], ['gynecology', 'gynecologist', 'gynaecologist', 'obstetrics', 'obgyn', 'ob-gyn'], ['Obstetrics', 'Reproductive Medicine', 'Gynaecological Oncology', 'Minimally Invasive Gynaecology'], ['Polycystic ovary syndrome', 'Endometriosis', 'Fibroids', 'Infertility', 'High-risk pregnancy'], ['Hysteroscopy', 'Laparoscopic surgery', 'Antenatal care']],
  ['paediatrics', 'Paediatrics', 'Baby', 'Medical care for infants, children and adolescents.', ['child doctor', 'kids doctor', 'baby doctor', 'children specialist'], ['pediatrics', 'pediatrician', 'paediatrician', 'child health'], ['Neonatology', 'Paediatric Neurology', 'Paediatric Gastroenterology', 'Developmental Paediatrics'], ['Childhood asthma', 'Neonatal jaundice', 'Developmental delay', 'Childhood infections'], ['Childhood immunisation', 'Developmental assessment', 'Newborn screening']],
  ['ophthalmology', 'Ophthalmology', 'Eye', 'Medical and surgical care for the eyes and vision.', ['eye doctor', 'eye specialist', 'vision doctor'], ['ophthalmologist', 'eye'], ['Cataract and Refractive Surgery', 'Retina', 'Glaucoma', 'Cornea', 'Paediatric Ophthalmology'], ['Cataract', 'Glaucoma', 'Diabetic retinopathy', 'Myopia', 'Dry eye'], ['Cataract surgery', 'LASIK', 'Retinal laser therapy']],
  ['psychiatry', 'Psychiatry', 'Activity', 'Assessment and treatment of mental health conditions.', ['mental health doctor', 'mind doctor'], ['psychiatrist', 'mental health'], ['Child and Adolescent Psychiatry', 'Addiction Psychiatry', 'Geriatric Psychiatry'], ['Depression', 'Anxiety disorders', 'Bipolar disorder', 'Schizophrenia'], ['Psychiatric assessment', 'Pharmacotherapy', 'Neuromodulation']],
  ['pulmonology', 'Pulmonology', 'Wind', 'Care for lung and breathing conditions, including sleep-related breathing disorders.', ['lung doctor', 'chest doctor', 'breathing doctor'], ['pulmonologist', 'respiratory', 'chest physician'], ['Interventional Pulmonology', 'Sleep Medicine', 'Critical Care'], ['Asthma', 'COPD', 'Pneumonia', 'Sleep apnoea', 'Interstitial lung disease'], ['Bronchoscopy', 'Spirometry', 'Sleep study']],
  ['endocrinology', 'Endocrinology', 'Gauge', 'Care for hormone-related conditions including diabetes, thyroid and metabolic disorders.', ['diabetes doctor', 'thyroid doctor', 'hormone doctor', 'sugar doctor'], ['endocrinologist', 'diabetologist', 'hormone'], ['Diabetology', 'Thyroid Disease', 'Paediatric Endocrinology', 'Metabolic Bone Disease'], ['Type 2 diabetes', 'Type 1 diabetes', 'Hypothyroidism', 'Hyperthyroidism', 'Obesity'], ['Continuous glucose monitoring', 'Thyroid ultrasound', 'Hormone testing']],
  ['rheumatology', 'Rheumatology', 'Hand', 'Care for autoimmune and inflammatory conditions affecting joints, muscles and connective tissue.', ['arthritis doctor', 'autoimmune doctor'], ['rheumatologist', 'rheumatic'], ['Inflammatory Arthritis', 'Connective Tissue Disease', 'Vasculitis'], ['Rheumatoid arthritis', 'Lupus', 'Ankylosing spondylitis', 'Gout'], ['Joint injection', 'Biologic therapy', 'Autoantibody testing']],
  ['dentistry', 'Dentistry', 'Smile', 'Preventive, restorative and surgical care for teeth, gums and the mouth.', ['tooth doctor', 'teeth doctor', 'dental surgeon'], ['dentist', 'dental', 'teeth'], ['Orthodontics', 'Endodontics', 'Periodontics', 'Oral and Maxillofacial Surgery', 'Implantology'], ['Dental caries', 'Gum disease', 'Malocclusion', 'Impacted wisdom teeth'], ['Root canal treatment', 'Dental implants', 'Braces and aligners']],
  ['general-medicine', 'General Medicine', 'Stethoscope', 'First-line assessment and ongoing care for adult illness, chronic disease management and preventive health.', ['family doctor', 'physician', 'general doctor', 'gp'], ['general practitioner', 'internal medicine', 'internist', 'general physician'], ['Internal Medicine', 'Preventive Medicine', 'Geriatrics'], ['Fever', 'Diabetes follow-up', 'Hypertension follow-up', 'Preventive health check'], ['Health check-up', 'Vaccination advice']],
  ['general-surgery', 'General Surgery', 'Scissors', 'Surgical care for abdominal, soft-tissue and many common conditions requiring an operation.', ['surgeon', 'operation doctor'], ['general surgeon', 'surgery'], ['Laparoscopic Surgery', 'Colorectal Surgery', 'Breast Surgery', 'Bariatric Surgery'], ['Hernia', 'Gallstones', 'Appendicitis', 'Obesity requiring surgery'], ['Hernia repair', 'Laparoscopic cholecystectomy', 'Appendectomy']],
]

const specialties = S.map(([id, name, icon, description, lay, aliases, subs, conds, procs]) => ({
  id, slug: id, name, icon, description, aliases, layTerms: lay, conditions: conds, procedures: procs, parentId: null,
}))
const subspecialties = S.flatMap(([id, , , , , , subs]) => subs.map((n) => ({ id: `${id}--${slug(n)}`, specialtyId: id, name: n, slug: slug(n), aliases: [] })))
const specById = Object.fromEntries(specialties.map((s) => [s.id, s]))
const subsOf = (sid) => subspecialties.filter((x) => x.specialtyId === sid)
out('specialties/specialties.json', { version: 1, items: specialties })
out('specialties/subspecialties.json', { version: 1, items: subspecialties })

const terms = []
for (const s of specialties) {
  for (const t of s.layTerms) terms.push({ id: `lay-${slug(t)}`, kind: 'lay-term', term: t, synonyms: [], specialtyId: s.id })
  for (const a of s.aliases) terms.push({ id: `alias-${slug(a)}`, kind: 'specialty-alias', term: a, synonyms: [], specialtyId: s.id })
  for (const c of s.conditions) terms.push({ id: `cond-${slug(c)}-${s.id}`, kind: 'condition', term: c, synonyms: [], specialtyId: s.id })
  for (const p of s.procedures) terms.push({ id: `proc-${slug(p)}-${s.id}`, kind: 'procedure', term: p, synonyms: [], specialtyId: s.id })
}
// Extra lay / spelling variants
const extra = [
  ['lay-term', 'cancer', 'oncology', ['tumor', 'tumour', 'malignancy', 'chemo']],
  ['lay-term', 'bones', 'orthopaedics', ['fracture', 'broken bone', 'joint pain', 'back pain', 'knee pain']],
  ['lay-term', 'sugar', 'endocrinology', ['diabetes', 'blood sugar', 'thyroid']],
  ['lay-term', 'cataract', 'ophthalmology', ['cataract surgery', 'eye operation']],
  ['lay-term', 'skin', 'dermatology', ['rash', 'pimples', 'hair fall', 'hair loss']],
  ['lay-term', 'heart attack', 'cardiology', ['chest pain', 'bypass', 'cholesterol']],
  ['lay-term', 'headache', 'neurology', ['seizure', 'fits', 'paralysis']],
  ['lay-term', 'pregnancy', 'gynaecology', ['antenatal', 'delivery', 'fertility', 'ivf']],
  ['lay-term', 'depression', 'psychiatry', ['stress', 'anxiety', 'sleep problem']],
  ['lay-term', 'asthma', 'pulmonology', ['cough', 'breathlessness', 'wheezing']],
]
for (const [kind, term, specialtyId, synonyms] of extra) terms.push({ id: `lay-${slug(term)}`, kind, term, synonyms, specialtyId })
out('specialties/medical-terminology.json', {
  version: 1,
  note: 'Educational lookup used only to route searches to specialties. It is not a diagnostic tool.',
  synonymGroups: [
    ['doctor', 'physician', 'specialist', 'consultant', 'dr', 'doc'],
    ['hospital', 'medical centre', 'medical center', 'clinic', 'institute'],
    ['surgery', 'surgeon', 'operation', 'surgical'],
    ['gynecology', 'gynaecology', 'gyn'],
    ['orthopedic', 'orthopaedic', 'orthopedics', 'orthopaedics'],
    ['pediatric', 'paediatric', 'pediatrics', 'paediatrics', 'child', 'children', 'kids'],
    ['cardiac', 'cardio', 'heart'],
    ['oncology', 'cancer'],
    ['online', 'video', 'teleconsultation', 'telemedicine', 'tele'],
  ],
  entries: terms,
})

// ------------------------------------------------------------------ locations
const continents = [
  ['asia', 'Asia'], ['europe', 'Europe'], ['north-america', 'North America'], ['africa', 'Africa'], ['south-america', 'South America'], ['oceania', 'Oceania'],
].map(([id, name]) => ({ id, slug: id, name }))
out('locations/continents.json', { version: 1, items: continents })

const C = (id, name, continentId, iso2, subdivisionLabel, summary, regulator, notes) => ({ id, slug: id, name, continentId, iso2, subdivisionLabel, summary, medicalNotes: notes, regulators: regulator })
const countries = [
  C('india', 'India', 'asia', 'IN', 'State / Union Territory', 'A large and varied healthcare landscape with major referral hospitals in its metropolitan cities.', ['National Medical Commission', 'State medical councils'], ['Doctors are generally registered with a state medical council and the National Medical Commission.', 'Confirm the registration status of any doctor directly with the relevant council before relying on a profile.']),
  C('united-arab-emirates', 'United Arab Emirates', 'asia', 'AE', 'Emirate', 'Healthcare is licensed by emirate-level authorities, with a high concentration of international hospitals.', ['Dubai Health Authority', 'Department of Health – Abu Dhabi', 'Ministry of Health and Prevention'], ['Licensing is handled per emirate, so a licence in one emirate does not automatically apply in another.']),
  C('singapore', 'Singapore', 'asia', 'SG', null, 'A city-state without a state or province tier. Hospitals and doctors are listed directly under the city.', ['Singapore Medical Council'], ['Registered practitioners appear on the public register of the Singapore Medical Council.']),
  C('thailand', 'Thailand', 'asia', 'TH', 'Province', 'A well-established destination for international patients, with several large private hospitals in Bangkok.', ['Medical Council of Thailand'], ['Doctors practising in Thailand hold a licence from the Medical Council of Thailand.']),
  C('united-kingdom', 'United Kingdom', 'europe', 'GB', 'Nation', 'Healthcare is delivered through both the public NHS and a private sector, regulated across the four nations.', ['General Medical Council'], ['Doctors must be on the General Medical Council register with a licence to practise.']),
  C('germany', 'Germany', 'europe', 'DE', 'State (Bundesland)', 'A federal country where healthcare regulation involves both federal and state bodies.', ['State medical chambers (Landesärztekammern)'], ['Physicians are members of the medical chamber of the state in which they practise.']),
  C('united-states', 'United States', 'north-america', 'US', 'State', 'Licensing and board certification are separate: licences are issued by state medical boards.', ['State medical boards', 'American Board of Medical Specialties member boards'], ['A licence is issued per state. Board certification is a separate, voluntary credential.']),
]
out('locations/countries.json', { version: 1, items: countries })

const ST = (id, name, countryId, type) => ({ id, slug: slug(name), name, countryId, type })
const states = [
  ST('in-maharashtra', 'Maharashtra', 'india', 'State'), ST('in-delhi', 'Delhi', 'india', 'Union Territory'), ST('in-karnataka', 'Karnataka', 'india', 'State'),
  ST('in-tamil-nadu', 'Tamil Nadu', 'india', 'State'), ST('in-telangana', 'Telangana', 'india', 'State'),
  ST('ae-dubai', 'Dubai', 'united-arab-emirates', 'Emirate'), ST('ae-abu-dhabi', 'Abu Dhabi', 'united-arab-emirates', 'Emirate'),
  ST('th-bangkok', 'Bangkok', 'thailand', 'Province'),
  ST('gb-england', 'England', 'united-kingdom', 'Nation'),
  ST('de-berlin', 'Berlin', 'germany', 'State'), ST('de-bavaria', 'Bavaria', 'germany', 'State'),
  ST('us-new-york', 'New York', 'united-states', 'State'), ST('us-texas', 'Texas', 'united-states', 'State'),
]
out('locations/states.json', { version: 1, items: states })

const CT = (id, name, countryId, stateId, lat, lng) => ({ id, slug: slug(name), name, countryId, stateId, lat, lng })
const cities = [
  CT('mumbai', 'Mumbai', 'india', 'in-maharashtra', 19.076, 72.8777), CT('new-delhi', 'New Delhi', 'india', 'in-delhi', 28.6139, 77.209),
  CT('bengaluru', 'Bengaluru', 'india', 'in-karnataka', 12.9716, 77.5946), CT('chennai', 'Chennai', 'india', 'in-tamil-nadu', 13.0827, 80.2707),
  CT('hyderabad', 'Hyderabad', 'india', 'in-telangana', 17.385, 78.4867),
  CT('dubai', 'Dubai', 'united-arab-emirates', 'ae-dubai', 25.2048, 55.2708), CT('abu-dhabi', 'Abu Dhabi', 'united-arab-emirates', 'ae-abu-dhabi', 24.4539, 54.3773),
  CT('singapore', 'Singapore', 'singapore', null, 1.3521, 103.8198),
  CT('bangkok', 'Bangkok', 'thailand', 'th-bangkok', 13.7563, 100.5018),
  CT('london', 'London', 'united-kingdom', 'gb-england', 51.5072, -0.1276),
  CT('berlin', 'Berlin', 'germany', 'de-berlin', 52.52, 13.405), CT('munich', 'Munich', 'germany', 'de-bavaria', 48.1351, 11.582),
  CT('new-york-city', 'New York City', 'united-states', 'us-new-york', 40.7128, -74.006), CT('houston', 'Houston', 'united-states', 'us-texas', 29.7604, -95.3698),
]
out('locations/cities.json', { version: 1, items: cities })
const cityById = Object.fromEntries(cities.map((c) => [c.id, c]))

// ------------------------------------------------------------------ hospitals
const ALL = specialties.map((s) => s.id)
const FAC = {
  multispecialty: ['Outpatient clinics', 'Inpatient wards', 'Intensive care', 'Diagnostic imaging', 'Laboratory services', 'Pharmacy', 'Emergency department'],
  specialty: ['Outpatient clinics', 'Day-care procedures', 'Specialised diagnostics', 'Inpatient care'],
  clinic: ['Consultation rooms', 'Basic diagnostics', 'Vaccination services'],
  diagnostic: ['Imaging services', 'Laboratory services', 'Health check-up packages'],
  dental: ['Dental surgery suites', 'Dental imaging', 'Orthodontic clinic'],
  eye: ['Eye examination suites', 'Operating theatres', 'Retina laser services'],
  rehabilitation: ['Physiotherapy', 'Occupational therapy', 'Inpatient rehabilitation'],
  institution: ['Teaching hospital', 'Outpatient clinics', 'Inpatient wards', 'Research programmes'],
}
// [key, name, category, cityId, depts, line]
const H = [
  ['mum-mer', 'Demo Meridian Multispecialty Hospital', 'multispecialty', 'mumbai', ['cardiology', 'neurology', 'orthopaedics', 'dermatology', 'oncology', 'paediatrics', 'pulmonology', 'rheumatology', 'general-medicine', 'general-surgery', 'gastroenterology', 'psychiatry'], 'Demo address line, Mumbai'],
  ['del-cr', 'Demo Crestview Institute of Medical Sciences', 'institution', 'new-delhi', ['orthopaedics', 'gastroenterology', 'oncology', 'endocrinology', 'general-surgery', 'neurology', 'cardiology', 'nephrology', 'urology'], 'Demo address line, New Delhi'],
  ['blr-ev', 'Demo Evergreen Heart and Vascular Centre', 'specialty', 'bengaluru', ['cardiology', 'general-medicine'], 'Demo address line, Bengaluru'],
  ['blr-dx', 'Demo Lumen Diagnostic Centre', 'diagnostic', 'bengaluru', ['general-medicine'], 'Demo address line, Bengaluru'],
  ['che-vi', 'Demo Vision Care Eye Hospital', 'eye', 'chennai', ['ophthalmology'], 'Demo address line, Chennai'],
  ['che-ma', "Demo Marina Women and Children's Hospital", 'specialty', 'chennai', ['gynaecology', 'paediatrics'], 'Demo address line, Chennai'],
  ['hyd-ap', 'Demo Aarogya Multispecialty Hospital', 'multispecialty', 'hyderabad', ['urology', 'nephrology', 'psychiatry', 'general-medicine', 'cardiology', 'gastroenterology'], 'Demo address line, Hyderabad'],
  ['hyd-sm', 'Demo SmileWorks Dental Hospital', 'dental', 'hyderabad', ['dentistry'], 'Demo address line, Hyderabad'],
  ['mum-rh', 'Demo Renew Rehabilitation Centre', 'rehabilitation', 'mumbai', ['orthopaedics', 'neurology'], 'Demo address line, Mumbai'],
  ['del-fc', 'Demo FamilyFirst Clinic', 'clinic', 'new-delhi', ['general-medicine', 'general-surgery', 'paediatrics'], 'Demo address line, New Delhi'],
  ['dxb-gh', 'Demo Gulf Horizon Hospital', 'multispecialty', 'dubai', ['cardiology', 'orthopaedics', 'neurology', 'gynaecology', 'dermatology', 'general-medicine'], 'Demo address line, Dubai'],
  ['auh-os', 'Demo Oasis Specialty Hospital', 'specialty', 'abu-dhabi', ['oncology', 'gastroenterology', 'endocrinology'], 'Demo address line, Abu Dhabi'],
  ['lon-th', 'Demo Thameside Clinic', 'clinic', 'london', ['gynaecology', 'ophthalmology', 'general-medicine'], 'Demo address line, London'],
  ['nyc-hm', 'Demo Hudson Medical Institute', 'institution', 'new-york-city', ['neurology', 'paediatrics', 'oncology', 'cardiology'], 'Demo address line, New York City'],
  ['hou-ls', 'Demo Lone Star Heart Hospital', 'specialty', 'houston', ['cardiology'], 'Demo address line, Houston'],
  ['sin-lc', 'Demo Lion City Multispecialty Hospital', 'multispecialty', 'singapore', ['dermatology', 'gastroenterology', 'cardiology', 'oncology', 'general-medicine'], 'Demo address line, Singapore'],
  ['bkk-cp', 'Demo Chao Phraya International Hospital', 'multispecialty', 'bangkok', ['orthopaedics', 'cardiology', 'dermatology', 'general-medicine'], 'Demo address line, Bangkok'],
  ['ber-su', 'Demo Spree University Hospital', 'institution', 'berlin', ['psychiatry', 'neurology', 'oncology'], 'Demo address line, Berlin'],
  ['muc-io', 'Demo Isar Orthopaedic Centre', 'specialty', 'munich', ['orthopaedics', 'rheumatology'], 'Demo address line, Munich'],
]
const hospIdx = {}
const CATS = { multispecialty: 'multispecialty hospital', specialty: 'specialty hospital', clinic: 'clinic', diagnostic: 'diagnostic centre', dental: 'dental hospital', eye: 'eye hospital', rehabilitation: 'rehabilitation centre', institution: 'medical institution' }
const hospitals = H.map(([key, name, category, cityId, depts, line]) => {
  const c = cityById[cityId]
  const id = `h-${key}`
  hospIdx[key] = id
  const partition = c.countryId === 'india' ? 'india' : 'global'
  return {
    id, slug: slug(name), name, category, partition, isDemo: true,
    overview: `${name} is a fictional demonstration ${CATS[category]} in ${c.name}. It exists only to show how a hospital profile page is structured and must not be read as a real facility.`,
    logo: null, photos: [],
    address: { line: line, cityId, stateId: c.stateId, countryId: c.countryId, postalCode: null },
    geo: { lat: c.lat, lng: c.lng, precision: 'city' },
    contact: { phone: null, email: null, website: null },
    departments: depts, facilities: FAC[category],
    accreditations: [],
    sources: [{ sourceId: 'src-demo', url: null, retrievedAt: NOW, note: 'Fictional demonstration record' }],
    updatedAt: NOW,
  }
})
const hospIndexFields = (h) => ({ id: h.id, slug: h.slug, name: h.name, category: h.category, cityId: h.address.cityId, stateId: h.address.stateId, countryId: h.address.countryId, departments: h.departments, partition: h.partition, isDemo: true })
out('hospitals/hospitals-index.json', { version: 1, partitions: { india: 'hospitals-india.json', global: 'hospitals-global.json' }, items: hospitals.map(hospIndexFields) })
out('hospitals/hospitals-india.json', { version: 1, items: hospitals.filter((h) => h.partition === 'india') })
out('hospitals/hospitals-global.json', { version: 1, items: hospitals.filter((h) => h.partition === 'global') })

// -------------------------------------------------------------------- doctors
const REG = {
  india: 'State medical council / National Medical Commission', 'united-arab-emirates': 'Emirate health authority', singapore: 'Singapore Medical Council',
  thailand: 'Medical Council of Thailand', 'united-kingdom': 'General Medical Council', germany: 'State medical chamber (Landesärztekammer)', 'united-states': 'State medical board',
}
const SURGICAL = new Set(['orthopaedics', 'urology', 'general-surgery', 'ophthalmology', 'gynaecology'])
// [name, gender, specialtyId, [subIdx], city, [hospitalKeys], exp, languages]
const D = [
  ['Meera Iyer', 'female', 'cardiology', [0, 1], 'mumbai', ['mum-mer'], 19, ['English', 'Hindi', 'Marathi']],
  ['Rohan Deshpande', 'male', 'cardiology', [2], 'bengaluru', ['blr-ev'], 14, ['English', 'Kannada', 'Hindi']],
  ['Kavya Menon', 'female', 'neurology', [0, 2], 'mumbai', ['mum-mer', 'mum-rh'], 16, ['English', 'Malayalam', 'Hindi']],
  ['Arjun Malhotra', 'male', 'orthopaedics', [0, 1], 'new-delhi', ['del-cr'], 21, ['English', 'Hindi', 'Punjabi']],
  ['Farah Qureshi', 'female', 'dermatology', [0, 3], 'mumbai', ['mum-mer'], 11, ['English', 'Hindi', 'Urdu']],
  ['Sanjay Pillai', 'male', 'gastroenterology', [0, 1], 'new-delhi', ['del-cr'], 18, ['English', 'Hindi', 'Malayalam']],
  ['Ishita Banerjee', 'female', 'oncology', [0, 3], 'new-delhi', ['del-cr'], 15, ['English', 'Hindi', 'Bengali']],
  ['Vikram Reddy', 'male', 'urology', [0], 'hyderabad', ['hyd-ap'], 17, ['English', 'Telugu', 'Hindi']],
  ['Ananya Krishnan', 'female', 'gynaecology', [0, 1], 'chennai', ['che-ma'], 13, ['English', 'Tamil']],
  ['Neha Kulkarni', 'female', 'paediatrics', [0, 1], 'mumbai', ['mum-mer'], 9, ['English', 'Marathi', 'Hindi']],
  ['Dev Sharma', 'male', 'ophthalmology', [0], 'chennai', ['che-vi'], 17, ['English', 'Hindi', 'Tamil']],
  ['Priya Natarajan', 'female', 'ophthalmology', [1], 'chennai', ['che-vi'], 8, ['English', 'Tamil']],
  ['Aditya Rao', 'male', 'psychiatry', [0], 'hyderabad', ['hyd-ap'], 12, ['English', 'Telugu', 'Hindi']],
  ['Sunita Verma', 'female', 'endocrinology', [0, 1], 'new-delhi', ['del-cr'], 22, ['English', 'Hindi']],
  ['Imran Sheikh', 'male', 'pulmonology', [1], 'mumbai', ['mum-mer'], 13, ['English', 'Hindi', 'Urdu']],
  ['Lakshmi Venkatesh', 'female', 'dentistry', [0, 4], 'hyderabad', ['hyd-sm'], 10, ['English', 'Telugu', 'Tamil']],
  ['Harpreet Gill', 'male', 'general-surgery', [0, 1], 'new-delhi', ['del-cr', 'del-fc'], 24, ['English', 'Hindi', 'Punjabi']],
  ['Tarun Joshi', 'male', 'general-medicine', [0], 'new-delhi', ['del-fc'], 7, ['English', 'Hindi']],
  ['Rhea Dsouza', 'female', 'rheumatology', [0], 'mumbai', ['mum-mer'], 11, ['English', 'Hindi', 'Konkani']],
  ['Nikhil Bhatt', 'male', 'nephrology', [0, 1], 'hyderabad', ['hyd-ap'], 15, ['English', 'Hindi', 'Gujarati']],
  ['Layla Haddad', 'female', 'cardiology', [0], 'dubai', ['dxb-gh'], 17, ['English', 'Arabic']],
  ['Omar Al-Farsi', 'male', 'orthopaedics', [2, 1], 'dubai', ['dxb-gh'], 20, ['English', 'Arabic']],
  ['Elena Petrova', 'female', 'oncology', [0], 'abu-dhabi', ['auh-os'], 18, ['English', 'Russian']],
  ['Hannah Whitfield', 'female', 'gynaecology', [0, 1], 'london', ['lon-th'], 16, ['English']],
  ['James Okafor', 'male', 'neurology', [1], 'new-york-city', ['nyc-hm'], 23, ['English']],
  ['Sofia Ramirez', 'female', 'paediatrics', [3], 'new-york-city', ['nyc-hm'], 12, ['English', 'Spanish']],
  ['Daniel Brooks', 'male', 'cardiology', [0, 2], 'houston', ['hou-ls'], 25, ['English']],
  ['Wei Ling Tan', 'female', 'dermatology', [0], 'singapore', ['sin-lc'], 13, ['English', 'Mandarin', 'Malay']],
  ['Rajesh Subramaniam', 'male', 'gastroenterology', [1], 'singapore', ['sin-lc'], 19, ['English', 'Tamil', 'Malay']],
  ['Somchai Wattana', 'male', 'orthopaedics', [0], 'bangkok', ['bkk-cp'], 15, ['English', 'Thai']],
  ['Klara Neumann', 'female', 'psychiatry', [0], 'berlin', ['ber-su'], 14, ['English', 'German']],
  ['Markus Hoffmann', 'male', 'orthopaedics', [2, 0], 'munich', ['muc-io'], 22, ['English', 'German']],
  ['Amira Nasser', 'female', 'endocrinology', [0], 'abu-dhabi', ['auh-os'], 11, ['English', 'Arabic']],
  ['Chloe Laurent', 'female', 'ophthalmology', [2], 'london', ['lon-th'], 10, ['English', 'French']],
]

const doctors = D.map(([name, gender, sid, subIdx, cityId, hKeys, exp, langs], i) => {
  const spec = specById[sid]
  const city = cityById[cityId]
  const country = countries.find((c) => c.id === city.countryId)
  const subs = subsOf(sid)
  const subIds = subIdx.map((k) => subs[k]).filter(Boolean)
  const subNames = subIds.map((s) => s.name)
  const hospitalIds = hKeys.map((k) => hospIdx[k])
  const hosp0 = hospitals.find((h) => h.id === hospitalIds[0])
  const india = country.id === 'india'
  const ug = india ? 'MBBS' : country.id === 'united-kingdom' ? 'MBBS' : 'MD'
  const gradYear = YEAR - exp - 9
  const pgYear = gradYear + 4
  const pgDeg = india ? `${SURGICAL.has(sid) ? 'MS' : 'MD'} (${spec.name})` : sid === 'dentistry' ? 'DDS' : `Board training in ${spec.name}`
  const fellowYear = pgYear + 3
  const startYear = fellowYear + 2
  const dental = sid === 'dentistry'
  const qualifications = [
    { degree: dental ? 'BDS' : ug, institution: `Demo Medical College, ${city.name}`, country: country.name, year: gradYear },
    { degree: dental ? 'MDS' : pgDeg, institution: 'Demo University of Medical Sciences', country: country.name, year: pgYear },
  ]
  const training = [
    { type: 'residency', title: `Residency in ${spec.name}`, institution: 'Demo University Hospital', startYear: pgYear - 3, endYear: pgYear },
  ]
  if (subNames[0]) training.push({ type: 'fellowship', title: `Fellowship in ${subNames[0]}`, institution: 'Demo Institute of Advanced Medicine', startYear: pgYear + 1, endYear: fellowYear })
  const positions = [
    { title: `Consultant ${spec.name}`.replace('Consultant General', 'Consultant'), organisation: hosp0.name, hospitalId: hosp0.id, startYear, endYear: null },
    { title: 'Senior Resident', organisation: 'Demo University Hospital', hospitalId: null, startYear: pgYear, endYear: startYear },
  ]
  const slugName = slug(name)
  const regAuthority = REG[country.id]
  const publications = i % 5 === 0 ? [
    { title: `A demonstration abstract on ${spec.conditions[0].toLowerCase()} outcomes`, venue: 'Demo Journal of Clinical Practice', year: YEAR - 3, identifier: null },
    { title: `Demonstration case series: ${spec.procedures[0].toLowerCase()}`, venue: 'Demo Medical Review', year: YEAR - 5, identifier: null },
  ] : []
  return {
    id: `d-${slugName}`, slug: `dr-${slugName}`, isDemo: true,
    name: `Dr. ${name}`, title: `Consultant ${spec.name}`.replace('Consultant General Medicine', 'General Physician').replace('Consultant General Surgery', 'General Surgeon').replace('Consultant Dentistry', 'Dental Surgeon'),
    gender, photo: null,
    bio: `This is a fictional demonstration profile. Dr. ${name.split(' ').slice(-1)[0]} practises ${spec.name.toLowerCase()}${subNames.length ? `, with a focus on ${subNames.join(' and ').toLowerCase()}` : ''}, and is shown here as consulting at ${hosp0.name} in ${city.name}. All details exist only to demonstrate the layout of a verified profile.`,
    specialtyId: sid, subspecialtyIds: subIds.map((s) => s.id),
    qualifications, training, positions,
    experienceYears: exp, experienceBasis: 'unverified',
    memberships: [], teaching: i % 4 === 0 ? [{ role: 'Visiting faculty', institution: 'Demo University of Medical Sciences' }] : [],
    clinicalInterests: [...subNames, spec.conditions[1]].filter(Boolean),
    conditions: spec.conditions.slice(0, 4), procedures: spec.procedures.slice(0, 3),
    consultation: { types: i % 3 === 0 ? ['in-person', 'online'] : ['in-person'], languages: langs, fee: null },
    hospitalIds,
    locations: hospitalIds.map((hid, k) => ({ label: hospitals.find((h) => h.id === hid).name, hospitalId: hid, address: hospitals.find((h) => h.id === hid).address.line, cityId, countryId: country.id, primary: k === 0 })),
    awards: i % 7 === 0 ? [{ title: 'Demonstration recognition award', year: YEAR - 4, issuer: 'Demo Medical Society' }] : [],
    publications,
    conferences: i % 6 === 0 ? [{ title: `Demo ${spec.name} Congress`, role: 'Speaker', year: YEAR - 2 }] : [],
    registrations: [{ authority: regAuthority, number: null, jurisdiction: country.name, year: null, numberDisplay: 'not-collected' }],
    verification: { status: 'unverified', verifiedAt: null, method: null, notes: 'Fictional demonstration record. No credential check has been performed.' },
    sources: [{ sourceId: 'src-demo', url: null, retrievedAt: NOW, note: 'Fictional demonstration record' }],
    imageSource: null,
    updatedAt: NOW,
    partition: country.id === 'india' ? 'india' : 'global',
  }
})

const idxDoc = (d) => {
  const loc = cityById[d.locations[0].cityId]
  return {
    id: d.id, slug: d.slug, name: d.name, title: d.title, gender: d.gender,
    specialtyId: d.specialtyId, subspecialtyIds: d.subspecialtyIds, hospitalIds: d.hospitalIds,
    cityId: loc.id, stateId: loc.stateId, countryId: loc.countryId,
    languages: d.consultation.languages, consultationTypes: d.consultation.types,
    experienceYears: d.experienceYears, qualifications: d.qualifications.map((q) => q.degree),
    conditions: d.conditions, procedures: d.procedures, interests: d.clinicalInterests,
    verificationStatus: d.verification.status, partition: d.partition, isDemo: true,
  }
}
out('doctors/doctors-index.json', { version: 1, generatedAt: NOW, partitions: { india: 'doctors-india.json', global: 'doctors-global.json' }, items: doctors.map(idxDoc) })
out('doctors/doctors-india.json', { version: 1, items: doctors.filter((d) => d.partition === 'india') })
out('doctors/doctors-global.json', { version: 1, items: doctors.filter((d) => d.partition === 'global') })

console.log(`specialties ${specialties.length}, subspecialties ${subspecialties.length}, terms ${terms.length}, hospitals ${hospitals.length}, doctors ${doctors.length}`)
