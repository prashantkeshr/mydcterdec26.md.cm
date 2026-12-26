// Dhanbad and Koderma doctors from official first-party pages, read 2026-12-26. Only facts the institution itself publishes
// (name, role/department, qualifications where given). No photos, phone numbers, emails, fees or consulting timings are copied.
//  1. Patliputra Multispeciality Hospital, Dhanbad   https://www.patliputrahospital.com/doctors.php      (no robots.txt)
//  2. Asian Dwarkadas Jalan Super Specialty Hospital https://asiandhanbad.aimsindia.com/find-a-doctor/   (robots allows all; qualifications from each profile page)
//  3. Alkari Devi Hospital, Dhanbad                  https://alkaridevihospital.com/doctors/             (crawl-delay respected: one page read)
//     Dr. Santosh Kumar (general surgery) is on both the Patliputra and Alkari Devi lists. Whether that is one person is not
//     established, so the Alkari Devi entry is NOT imported until someone confirms.
//  4. Sadar Hospital, Koderma                        https://koderma.nic.in/sadarhospitalkoderma/        (district portal; staff list date not shown; no qualifications)
//     Radiology, pathology and physiotherapy staff, the deputy superintendent (administrative post) and generic CMO posts are left out.
//   node scripts/collect/dhanbad-koderma.mjs && npx tsx scripts/import-hospitals.ts && npx tsx scripts/import-doctors.ts <csv> jharkhand
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const RETRIEVED = '2026-12-26'
const HEAD = 'name,gender,specialty,subspecialties,qualifications,title,experience_years,hospital_slugs,city,languages,consultation_types,bio,registration_authority,registration_number,show_registration_number,registration_jurisdiction,photo_url,photo_credit,photo_licence,consent,source_name,source_url,retrieved_on'
const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
const nm = (n) => 'Dr. ' + n.replace(/^\s*dr[.\s]*/i, '').replace(/\s*\((MD|MS|MBBS|DNB)\)\s*$/i, '').replace(/\s+/g, ' ').trim()
const toCsv = ({ rows, slug, city, sourceName, sourceUrl, suffix }) =>
  [HEAD, ...rows.map(([name, role, spec, qual]) => [nm(name), '', spec, '', qual ?? '', `${role}, ${suffix}`, '', slug, city, '', 'in-person', '', '', '', 'no', '', '', '', '', 'public-listing', sourceName, sourceUrl, RETRIEVED].map(esc).join(','))].join('\n') + '\n'

// 1. Patliputra: [name, role, specialty, qualifications ';'-separated, 'degree|institution|year']
const C = 'Consultant'
const PAT = [
  ['Rahul Kumar', C, 'cardiology', 'MBBS;MD (Medicine)|MAMC;DM (Cardiology, Interventional Cardiology)'], ['Y.K. Sushma Singh', C, 'cardiology', 'MBBS;MD (Medicine)|Kolkata;DM (Cardiology)'],
  ['Kunal Kishore', C, 'neurosurgery', 'MBBS;MS;MCh (Neurosurgery and Spine)'], ['Prakash Kr. Jha', C, 'gastroenterology', 'MBBS;MD|RIMS;DM'],
  ['Pratik Sharan', C, 'urology', 'MBBS;MS;MCh (Urology and Renal Transplant)'], ['Pradeep Kr. Sinha', C, 'urology', 'MS (Surgery)|Kolkata;DNB (Urology)'],
  ['Anamika Verma', C, 'pulmonology', 'MBBS;MD;DNB (Pulmonary and Critical Medicine);MNAMS'], ['Nikhil Drolia', C, 'orthopaedics', 'MBBS;MS (Trauma and Joint Replacement)'],
  ['Jafar Aqueel', C, 'plastic-surgery', 'MBBS;MCh'], ['Smita Priyadarshini', C, 'nephrology', 'MBBS;MD (Medicine);DM (Nephrology)'],
  ['B.B. Kumar', C, 'rheumatology', 'MBBS;MD (Medicine);FIPM;Fellowship in Rheumatology (Johns Hopkins, US)'], ['Neha Kumari', C, 'paediatrics', 'MBBS;MD (Paediatrics);FPID;Fellowship in Paediatric Immunology'],
  ['Vidisha Drolia', C, 'gynaecology', 'DNB'], ['Archana Kumari', C, 'gynaecology', 'DGO'], ['Sadhana Verma', C, 'gynaecology', 'DGO'],
  ['S.K. Pathak', C, 'general-medicine', 'MD'], ['Mani Kumar', C, 'general-medicine', 'MD'], ['Sanjay Mukherjee', C, 'general-medicine', 'MD'], ['V.S.V. Prasad', C, 'general-medicine', 'MD'],
  ['Satish Chandra', C, 'general-medicine', 'MBBS'], ['G. Chatterjee', C, 'general-medicine', 'MD'], ['Ajay Patwari', 'Consultant, Diabetology', 'endocrinology', 'MD'],
  ['Marinal Jha', C, 'psychiatry', 'MD'], ['Shilpi Kumari', C, 'psychiatry', 'MD'],
  ['B.K. Purohit', 'Consultant General Surgeon', 'general-surgery', 'MBBS;MS (General Surgery)'], ['Santosh Kumar', 'Consultant General Surgeon', 'general-surgery', 'MBBS;MS (General Surgery)'],
  ['Arun Agarwalla', 'Consultant General Surgeon', 'general-surgery', 'MBBS;MS (General Surgery)'], ['Samir Kumar', C, 'general-surgery', 'MS'],
  ['Jayant Chakraborty', C, 'ent', 'MS'], ['M. Junaid Alam', C, 'ent', 'MS'], ['Gurcharan Singh', C, 'ophthalmology', 'MS'],
  ['Sudhir Kumar', C, 'dentistry', 'MDS;BDS'], ['Vikash Kumar', C, 'dentistry', 'BDS'], ['Arvind Jha', C, 'paediatrics', 'DCH'], ['T. Sharma', C, 'paediatrics', 'DCH;MD'],
]
// 2. Asian Dhanbad (linked to the existing OpenStreetMap hospital record rather than a curated duplicate)
const ASN = [
  ['Abhishek Sharma', 'Head and Senior Consultant, Critical Care', 'critical-care', 'MBBS;MD (Anaesthesiology)'],
  ['Dinesh Kumar Prasad', 'Head and Senior Consultant, Critical Care Medicine', 'critical-care', 'MBBS|Delhi University;MD|Delhi University;DNB;FNB (Critical Care Medicine)'],
  ['Inder Prasad Rajak', 'Senior Consultant, Internal Medicine', 'general-medicine', 'MBBS||2002;MD (Medicine)||2006'],
  ['Anu Bharti', 'Consultant, Gynaecology and Obstetrics', 'gynaecology', 'MBBS|LHMC, Delhi University;MS|Kasturba Hospital, Delhi University'],
  ['Aishwarya', 'Consultant, Anaesthesiology', 'anaesthesiology', 'MBBS;MD'], ['Bimal Kumar Mandal', 'Consultant, Orthopaedics', 'orthopaedics', 'MBBS;MS (Orthopaedics)'],
  ['Dipti Jha', 'Consultant, Obstetrics and Gynaecology', 'gynaecology', 'MBBS|Government Medical College Hospital, Nagpur;DNB (Obstetrics and Gynaecology)|Tata Main Hospital, Jamshedpur'],
  ['Kumar Saurabh', 'Consultant, Interventional Cardiology', 'cardiology', 'MBBS (Hons.)|RIMS Ranchi;MD (Medicine)|A.K.U., Patna;DrNB (Cardiology)|Apollo Multispeciality Hospital, Kolkata'],
  ['Neeraj Pratap Singh', 'Consultant, Neurosurgery', 'neurosurgery', 'MBBS;DNB (General Surgery);DNB (Neurosurgery)|Apollo Hospital, Delhi'],
  ['Naushad Alam', 'Consultant, Paediatrics', 'paediatrics', 'MBBS|ANMMCH Gaya;DCH|PMCH Patna'], ['Rizwan Farooquee', 'Consultant, Paediatrics and Neonatology', 'paediatrics', 'MBBS|RIMS Ranchi;MD (Paediatrics)|RIMS Ranchi'],
  ['Sudhir Kumar', 'Consultant, Nephrology and Transplant Physician', 'nephrology', 'MBBS|Rajiv Gandhi University of Health Sciences;DNB (General Medicine);DrNB (Nephrology)'],
  ['Sarvesh Gupta', 'Associate Consultant, Respiratory Medicine', 'pulmonology', 'MBBS|AIIMS Patna;MD (Respiratory Medicine)'],
  ['Sharwan Kumar', 'Visiting Consultant, Urology', 'urology', 'MBBS;MS (General Surgery)|RIMS Ranchi;DNB (Urology)|Indraprastha Apollo Hospital, New Delhi'],
  ['Sunil Kumar Nayak', 'Visiting Consultant, General Surgery', 'general-surgery', 'MBBS;MS (General Surgery);FNB (Minimal Access Surgery)'],
  ['Vivek Dokania', 'Visiting Consultant, ENT and Head and Neck Surgery', 'ent', 'MBBS;MS (ENT)'], ['Zafar Aqueel', 'Visiting Consultant, Plastic Surgery', 'plastic-surgery', 'MBBS;MCh'],
  ['A.M. Ray', 'Anaesthesiologist', 'anaesthesiology', 'MBBS;MD (Anaesthesiology)'], ['Avinash Kumar Sinha', 'Visiting Consultant, Orthopaedics', 'orthopaedics', 'MBBS'],
  ['Gaurav Prakash', 'Visiting Consultant, Urology', 'urology', "MBBS|Patna Medical College and Hospital;MS (Surgery)|King George's Medical University, Lucknow;MCh (Urology)|King George's Medical University, Lucknow"],
  ['Jitendra Kumar', 'Consultant, Neurology', 'neurology', 'MBBS|MGM Medical College, Jamshedpur;MD (General Medicine)|RIMS Ranchi;DM (Neurology)|TKMC, Tamil Nadu'],
  ['Mayank Gupta', 'Associate Consultant, Internal Medicine', 'general-medicine', 'MBBS;DNB (Internal Medicine)'],
  ['Sandeep Kapoor Verma', 'Visiting Consultant, Clinical Oncology', 'oncology', 'MBBS|Delhi University;MD (Radiotherapy)'],
]
// 3. Alkari Devi (Dr. Santosh Kumar deliberately left out, see header)
const ALK = [
  ['Neetu Kumari Singh', 'Obstetrician and Gynaecologist', 'gynaecology', 'MBBS|RIMS;MD'], ['Manish Kumar', 'Child Specialist and Anaesthesiologist', 'paediatrics', 'MBBS;DCH;DA|RIMS;FIMS (USA)'],
  ['Sunil Sinha', 'General Physician', 'general-medicine', 'MBBS;PGDCC;CCEBDM'],
]
// 4. Koderma Sadar Hospital: [name, post as published, specialty]
const MO = 'Medical Officer'
const KOD = [
  ['Ajay Kumar', MO, 'general-medicine'], ['Sharad Kumar', 'Dental Officer', 'dentistry'], ['Neetu Sinha', 'Dentist', 'dentistry'], ['Manoj Kumar', MO, 'general-medicine'],
  ['Praveen Kumar', MO, 'general-medicine'], ['Kuldeep Kumar', MO, 'general-medicine'], ['Bharti Sinha', 'Paediatrician', 'paediatrics'], ['Sandeep Kumar Singh', 'Anaesthetist', 'anaesthesiology'],
  ['Abhishek Kumar', MO, 'general-medicine'], ['Twinkal Krishna', MO, 'general-medicine'], ['Mohd. Haviwur Rahman', MO, 'general-medicine'], ['Brajesh Singh', MO, 'general-medicine'],
  ['Chelna Jain', MO, 'general-medicine'], ['Vishal Kumar', MO, 'general-medicine'], ['Prabha Kumari', MO, 'general-medicine'], ['Versha Kumari', MO, 'general-medicine'],
  ['Ravikant Kumar Singh', MO, 'general-medicine'], ['Rupa Kumari', MO, 'general-medicine'], ['Sunil Kumar', 'Eye Surgeon', 'ophthalmology'], ['Amit Anand', 'Surgeon', 'general-surgery'],
  ['Sujata', 'Skin Medical Officer', 'dermatology'], ['Anup Mahto', 'Paediatrician', 'paediatrics'],
].map(([n, r, s]) => [n, r, s, ''])

mkdirSync('data-staging', { recursive: true })
const jobs = [
  ['patliputra-dhanbad', PAT, { slug: 'patliputra-multispeciality-hospital-dhanbad', city: 'Dhanbad', sourceName: 'Patliputra Multispeciality Hospital: official doctors page', sourceUrl: 'https://www.patliputrahospital.com/doctors.php', suffix: 'Patliputra Multispeciality Hospital' }],
  ['asian-dhanbad', ASN, { slug: 'asian-dwarkadas-jalan-super-speciality-hospital-dhanbad', city: 'Dhanbad', sourceName: 'Asian Hospital Dhanbad: official doctors pages', sourceUrl: 'https://asiandhanbad.aimsindia.com/find-a-doctor/', suffix: 'Asian Hospital Dhanbad' }],
  ['alkari-devi-dhanbad', ALK, { slug: 'alkari-devi-hospital-dhanbad', city: 'Dhanbad', sourceName: 'Alkari Devi Hospital: official doctors page', sourceUrl: 'https://alkaridevihospital.com/doctors/', suffix: 'Alkari Devi Hospital' }],
  ['koderma-sadar', KOD, { slug: 'sadar-hospital-koderma-koderma', city: 'Koderma', sourceName: 'Koderma district portal: Sadar Hospital medical officers list', sourceUrl: 'https://koderma.nic.in/sadarhospitalkoderma/', suffix: 'Sadar Hospital Koderma' }],
]
for (const [name, rows, o] of jobs) { writeFileSync(`data-staging/doctors-${name}.csv`, toCsv({ rows, ...o })); console.log(`${name}: ${rows.length} rows`) }

const f = 'scripts/collect/curated-hospitals.json'
const cur = JSON.parse(readFileSync(f, 'utf8'))
const mk = (slug, name, website, url, note, who) => ({ slug, name, category: 'hospital', city: 'Dhanbad', address: 'Dhanbad', website, overview: `${name} is a hospital in Dhanbad, Jharkhand. ${who} on mydoctar come from the hospital's own website and have not been independently verified.`, source: { url, note, retrievedAt: RETRIEVED } })
const add = [
  mk('patliputra-multispeciality-hospital-dhanbad', 'Patliputra Multispeciality Hospital', 'https://www.patliputrahospital.com/', 'https://www.patliputrahospital.com/doctors.php', 'Official website, doctors page', 'Doctor names and qualifications'),
  { ...mk('alkari-devi-hospital-dhanbad', 'Alkari Devi Hospital', 'https://alkaridevihospital.com/', 'https://alkaridevihospital.com/doctors/', 'Official website, doctors page', 'Doctor names and qualifications'), address: 'R.K. Nagar, Nawadih, Dhanbad' },
]
for (const h of add) if (!cur.items.some((x) => x.slug === h.slug)) cur.items.push(h)
writeFileSync(f, JSON.stringify(cur, null, 2) + '\n')
console.log('curated hospitals:', cur.items.length)
