// More Jharkhand doctors from official first-party pages, read 2026-12-23/24. Only facts the institution itself publishes:
// name, designation/role, department, qualifications (where given). No photos, phones, emails or fees are copied.
//   1. Sheikh Bhikhari Medical College & Hospital, Hazaribagh  (teaching staff page; no qualifications are published there)
//      https://hazaribagmedicalcollege.org/index.php/teachstaff/   (robots.txt allows; senior/junior residents, blank rows and
//      pre/para-clinical departments left out)
//   2. Wellmark Hospital, Bokaro Steel City  ("Our Expert Consultants" on the home page; qualifications are not published)
//      https://wellmarkhospital.com/
//   3. Brahmananda Narayana Multispeciality Hospital, Jamshedpur  (Narayana Health doctor directory; robots.txt allows /ocaapp/doctors)
//      https://www.narayanahealth.org/ocaapp/doctors/jamshedpur
// Output: data-staging/doctors-{hazaribagh,bokaro,jamshedpur}.csv, and scripts/collect/curated-hospitals.json is extended.
//   node scripts/collect/more-jharkhand.mjs && npx tsx scripts/import-hospitals.ts && npx tsx scripts/import-doctors.ts <csv> jharkhand
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const RETRIEVED = '2026-12-24'
const HEAD = 'name,gender,specialty,subspecialties,qualifications,title,experience_years,hospital_slugs,city,languages,consultation_types,bio,registration_authority,registration_number,show_registration_number,registration_jurisdiction,photo_url,photo_credit,photo_licence,consent,source_name,source_url,retrieved_on'
const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
const titleCase = (s) => s.toLowerCase().replace(/(^|[\s.(-])([a-z])/g, (_, a, b) => a + b.toUpperCase())
const cleanName = (n) => 'Dr. ' + titleCase(n.replace(/^\s*dr[.\s]*/i, '').replace(/\s+/g, ' ').trim()).replace(/\bKr\b\.?/, 'Kr.')
const toCsv = ({ rows, hospitalSlug, city, sourceName, sourceUrl, titleSuffix }) =>
  [HEAD, ...rows.map(([name, role, spec, qual]) => [cleanName(name), '', spec, '', qual ?? '', `${role}, ${titleSuffix}`, '', hospitalSlug, city, '', 'in-person', '', '', '', 'no', '', '', '', '', 'public-listing', sourceName, sourceUrl, RETRIEVED].map(esc).join(','))].join('\n') + '\n'

// 1. Hazaribagh: [name, designation, specialty]
const P = 'Professor', AS = 'Associate Professor', AT = 'Assistant Professor'
const HZB = [
  ['Anukaran Purty', 'Professor and Head of Department', 'general-medicine'], ['Smita Priyadarshini', AT, 'general-medicine'], ['Himanshu Kr. Bhaiya', AS, 'general-medicine'],
  ['Soma Oraon', AS, 'general-medicine'], ['Anil Kumar', AS, 'general-medicine'], ['Nilashish Dey', AT, 'general-medicine'],
  ['K K Singh', P, 'general-surgery'], ['Sumedha Rana', AS, 'general-surgery'], ['Utkrisht Kant', AS, 'general-surgery'], ['Abhishek Kumar', AT, 'general-surgery'],
  ['Diwakar Yadav', AT, 'general-surgery'], ['Vivek Bhasker', AS, 'general-surgery'], ['Mrigendra Rai', 'Associate Professor and Head of Department', 'general-surgery'],
  ['Nutan Dayal', P, 'gynaecology'], ['Sweta Lal', AS, 'gynaecology'], ['K K Lal', P, 'ophthalmology'], ['Rohit Jha', AS, 'ent'], ['Rakhi Kumari', 'Faculty', 'ent'],
  ['Chitiz Anand', AS, 'paediatrics'], ['Shankar Niwas', AS, 'orthopaedics'], ['Pawan Kumar', P, 'orthopaedics'], ['Kumar Satyam', AT, 'orthopaedics'],
  ['Sanjeev Kumar', AS, 'anaesthesiology'], ['Piyush Kumar Sengar', AT, 'anaesthesiology'], ['Indrajit Gupta', AT, 'anaesthesiology'], ['Rajshree', AS, 'psychiatry'],
]
// 2. Bokaro (Wellmark): [name, role as published, specialty]
const WM = [
  ['Satish Kumar', 'Chief Clinical Cardiologist and Chairman', 'cardiology'], ['Rahul Kumar', 'Consultant Interventional Cardiologist', 'cardiology'],
  ['Sujit Pandeya', 'Chief Consultant, General and Laparoscopic Surgery', 'general-surgery'], ['R. N. Pradhan', 'Consultant Neuro-Physician', 'neurology'],
  ['Mukteshwar Rajak', 'Chief Consultant, Nephrology and Dialysis Unit', 'nephrology'], ['Praveen Pushkar', 'Consultant Urologist and Laparoscopic Surgeon', 'urology'],
  ['Satish Chandra Kumar', 'Consultant General and Laparoscopic Surgeon and Traumatologist', 'general-surgery'], ['Alok Kumar Singh', 'Consultant Orthopaedic and Joint Replacement Surgeon', 'orthopaedics'],
  ['B. N. Sinha', 'Consultant Physician', 'general-medicine'], ['Prerna Bardhan', 'Consultant Physician', 'general-medicine'], ['Prabhat Kumar', 'Physician and Consultant Psychiatrist', 'psychiatry'],
  ['Nasim Azam', 'Orthopaedic Surgeon and Traumatologist', 'orthopaedics'], ['T. M. Singh', 'Cancer Specialist', 'oncology'],
  ['Awaneesh Shrivastava', 'Consultant Intensivist and Anaesthesiologist', 'anaesthesiology'], ['Shivam Jaiswal', 'Anaesthesiologist and Intensivist', 'anaesthesiology'],
  ['Roopam Singh', 'Consultant, Obstetrics and Gynaecology', 'gynaecology'], ['Varuna Jha', 'Consultant Obstetrician and Gynaecologist', 'gynaecology'], ['Shubhra Verma', 'Consultant Obstetrician and Gynaecologist', 'gynaecology'],
  ['Pankaj Bhushan', 'Paediatrician and Neonatologist', 'paediatrics'], ['Sunil Kumar', 'Consultant ENT Surgeon', 'ent'],
  ['Shekhar Swaroop', 'Consultant Medical Gastroenterology and Hepatology', 'gastroenterology'], ['Tarique Jamil Hasan', 'Consultant Brain and Spine Specialist', 'neurosurgery'],
]
// 3. Jamshedpur (Narayana): [name, role as published, specialty, qualifications]
const NH = [
  ['Rajesh Singh', 'Visiting Consultant, Orthopaedic Surgery', 'orthopaedics', 'MBBS;MS (Orthopaedics)'], ['P Preetam Hansraj', 'Visiting Consultant, ENT', 'ent', 'MBBS;MS (ENT)'],
  ['Abdul Waheed Khan', 'Senior Consultant, Nephrology', 'nephrology', 'MBBS;MD (General Medicine);DrNB (Nephrology)'],
  ['Vivek Mohan Sharma', 'Consultant, Medical Gastroenterology', 'gastroenterology', 'MBBS;MD (General Medicine);DM (Gastroenterology)'],
  ['Champai Saren', 'Senior Consultant, Urology', 'urology', 'MBBS;MS (General Surgery);DrNB (Urology)'], ['Albinus Lakra', 'Senior Consultant, General Surgery', 'general-surgery', 'MBBS;MS (General Surgery)'],
  ['Ashish Kumar', 'Senior Consultant, Surgical Oncology', 'oncology', 'MBBS;MS (General Surgery);DrNB (Surgical Oncology)'],
  ['Amitabha Bandyopadhyay', 'Senior Consultant and Clinical Lead, General Surgery', 'general-surgery', 'MBBS;MS (General Surgery)'],
  ['Kalyan Kumar', 'Consultant, General Medicine', 'general-medicine', 'MBBS;MD (General Medicine)'],
  ['Sunil Kumar Kedia', 'Consultant, Adult Critical Care Medicine', 'critical-care', 'MBBS;DNB (Anaesthesiology);DrNB (Critical Care Medicine);FNB (Critical Care Medicine)'],
  ['Batsalya Anand', 'Consultant, Medical Gastroenterology', 'gastroenterology', 'MBBS;MD (General Medicine);DrNB (Medical Gastroenterology)'],
  ['Amit Kumar', 'Senior Consultant, Medical Oncology', 'oncology', 'MBBS;MD (Radiotherapy)'], ['Md Aftab Ansari', 'Consultant, Nephrology', 'nephrology', 'DM (Nephrology)'],
  ['Parwaiz Alam', 'Senior Consultant, Paediatric and Congenital Heart Surgery, Adult Cardiac Surgery', 'cardiothoracic-surgery', 'MBBS;MS (General Surgery);MCh (Cardiothoracic and Vascular Surgery)'],
  ['Arun Kumar', 'Senior Consultant, Neurology', 'neurology', 'MBBS;MD (General Medicine);DM (Neurology)'], ['Akhlaque Ahmed', 'Consultant, Adult Cardiology', 'cardiology', 'MBBS;MD (General Medicine);DM (Cardiology)'],
  ['Rahul Deb Das', 'Senior Consultant, Anaesthesiology', 'anaesthesiology', 'MBBS;MD (Anaesthesiology)'], ['Mullah Layaque Ali', 'Clinical Director, General Medicine', 'general-medicine', 'MBBS;MD (General Medicine)'],
  ['Prashant Arya', 'Consultant, Orthopaedic Surgery', 'orthopaedics', 'MBBS;MS (Orthopaedics)'], ['Umesh Prasad', 'Senior Consultant, Anaesthesiology', 'anaesthesiology', 'MBBS;DA (Anaesthesiology)'],
  ['Jagdish Lohia', 'Consultant, Pulmonology', 'pulmonology', 'MBBS;DNB (Pulmonary Medicine);PDCC (Interventional Pulmonology)'],
  ['Ajay Kumar Agarwal', 'Senior Consultant, Adult Cardiology', 'cardiology', 'MBBS;MD (General Medicine);DM (Cardiology)'], ['Rajiv Maharshi', 'Senior Consultant, Neurosurgery', 'neurosurgery', 'MBBS;DNB (General Surgery);DrNB (Neurosurgery)'],
]

mkdirSync('data-staging', { recursive: true })
const jobs = [
  ['hazaribagh', HZB.map(([n, r, s]) => [n, r, s, '']), { hospitalSlug: 'sheikh-bhikhari-medical-college-hospital-hazaribagh', city: 'Hazaribagh', sourceName: 'Sheikh Bhikhari Medical College & Hospital: official teaching staff page', sourceUrl: 'https://hazaribagmedicalcollege.org/index.php/teachstaff/', titleSuffix: 'Sheikh Bhikhari Medical College, Hazaribagh' }],
  ['bokaro', WM.map(([n, r, s]) => [n, r, s, '']), { hospitalSlug: 'wellmark-hospital-bokaro-steel-city', city: 'Bokaro Steel City', sourceName: 'Wellmark Hospital: official consultants list', sourceUrl: 'https://wellmarkhospital.com/', titleSuffix: 'Wellmark Hospital' }],
  ['jamshedpur', NH, { hospitalSlug: 'brahmananda-narayana-multispeciality-hospital-jamshedpur', city: 'Jamshedpur', sourceName: 'Narayana Health: official doctor directory for Jamshedpur', sourceUrl: 'https://www.narayanahealth.org/ocaapp/doctors/jamshedpur', titleSuffix: 'Brahmananda Narayana Multispeciality Hospital' }],
]
for (const [name, rows, o] of jobs) { writeFileSync(`data-staging/doctors-${name}.csv`, toCsv({ rows, ...o })); console.log(`${name}: ${rows.length} rows`) }

// curated hospitals (merged by import-hospitals.ts)
const f = 'scripts/collect/curated-hospitals.json'
const cur = JSON.parse(readFileSync(f, 'utf8'))
const add = [
  { slug: 'sheikh-bhikhari-medical-college-hospital-hazaribagh', name: 'Sheikh Bhikhari Medical College and Hospital, Hazaribagh', category: 'hospital', city: 'Hazaribagh', address: 'Hazaribagh', website: 'https://hazaribagmedicalcollege.org/',
    overview: 'Sheikh Bhikhari Medical College and Hospital (formerly Hazaribagh Medical College) is a government medical college and teaching hospital in Hazaribagh, Jharkhand. Doctor names and designations on mydoctar come from the college\'s published teaching staff list and have not been independently verified.',
    source: { url: 'https://hazaribagmedicalcollege.org/index.php/teachstaff/', note: 'Official website, teaching staff page', retrievedAt: RETRIEVED } },
  { slug: 'wellmark-hospital-bokaro-steel-city', name: 'Wellmark Hospital', category: 'hospital', city: 'Bokaro Steel City', address: 'Bokaro Steel City', website: 'https://wellmarkhospital.com/',
    overview: 'Wellmark Hospital is a multispeciality hospital in Bokaro Steel City, Jharkhand. Consultant names and roles on mydoctar come from the hospital\'s own website and have not been independently verified.',
    source: { url: 'https://wellmarkhospital.com/', note: 'Official website, consultants section', retrievedAt: RETRIEVED } },
  { slug: 'brahmananda-narayana-multispeciality-hospital-jamshedpur', name: 'Brahmananda Narayana Multispeciality Hospital', category: 'hospital', city: 'Jamshedpur', address: 'Jamshedpur', website: 'https://www.narayanahealth.org/',
    overview: 'Brahmananda Narayana Multispeciality Hospital is a Narayana Health hospital in Jamshedpur, Jharkhand. Doctor names, roles and qualifications on mydoctar come from Narayana Health\'s published doctor directory and have not been independently verified.',
    source: { url: 'https://www.narayanahealth.org/ocaapp/doctors/jamshedpur', note: 'Official doctor directory', retrievedAt: RETRIEVED } },
]
for (const h of add) if (!cur.items.some((x) => x.slug === h.slug)) cur.items.push(h)
writeFileSync(f, JSON.stringify(cur, null, 2) + '\n')
console.log('curated hospitals:', cur.items.length)
