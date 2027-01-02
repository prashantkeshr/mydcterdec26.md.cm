// More Ranchi doctors from official first-party pages, read 2027-01-02. Only facts the institution itself publishes
// (name, role/department, qualifications). No photos, phone numbers, emails, fees or timings are copied.
//  1. Manipal Hospitals, Ranchi  https://www.manipalhospitals.com/ranchi/doctors-list/ (pages 1 to 5; robots.txt only blocks query-string URLs)
//     Left out: emergency medicine, transfusion medicine, radiology and microbiology staff (no matching specialty on the site),
//     and Dr. Snigdha Chatterjee, who is already listed from Paras HEC Ranchi.
//  2. Santevita Hospital, Ranchi  https://www.santevitahospital.com/find-doctor (robots.txt allows all; qualifications from each profile)
//     Left out: Dr. Bhoomika Sachhar (clinical psychologist, not a medical doctor) and Dr. Snigdha Chatterjee (already listed).
//  Held back for a person to confirm identity (possible duplicates): Dr. Dhananjay Kumar and Dr. Shekhar Swaroop (Manipal Ranchi; the latter
//  also appears on the Wellmark Bokaro list) and Dr. Pawan Kumar (Santevita; a Hazaribagh orthopaedic professor has the same name).
//   node scripts/collect/ranchi-more.mjs && npx tsx scripts/import-hospitals.ts && npx tsx scripts/import-doctors.ts <csv> jharkhand
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const RETRIEVED = '2027-01-02'
const HEAD = 'name,gender,specialty,subspecialties,qualifications,title,experience_years,hospital_slugs,city,languages,consultation_types,bio,registration_authority,registration_number,show_registration_number,registration_jurisdiction,photo_url,photo_credit,photo_licence,consent,source_name,source_url,retrieved_on'
const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
const nm = (n) => 'Dr. ' + n.replace(/^\s*dr[.\s]*/i, '').replace(/\s+/g, ' ').trim()
const toCsv = ({ rows, slug, city, sourceName, sourceUrl, suffix }) =>
  [HEAD, ...rows.map(([name, role, spec, qual]) => [nm(name), '', spec, '', qual ?? '', `${role}, ${suffix}`, '', slug, city, '', 'in-person', '', '', '', 'no', '', '', '', '', 'public-listing', sourceName, sourceUrl, RETRIEVED].map(esc).join(','))].join('\n') + '\n'

const MAN = [
  ['Vijay Kumar Mishra', 'Chairman, Critical Care', 'critical-care', 'MBBS;MD;FRCA;FICCM'],
  ['Tejveer Singh', 'Consultant and HOD, Respiratory, Sleep Medicine and Interventional Pulmonology', 'pulmonology', 'MBBS;MD (Pulmonary Medicine);Fellowship in Interventional Pulmonology'],
  ['A Nilekya Naidu', 'Consultant, Internal Medicine', 'general-medicine', 'MBBS;DNB (General Medicine)'],
  ['Abhinav Mishra', 'Consultant, Orthopaedics', 'orthopaedics', 'MBBS;MS (Orthopaedics)|AIIMS Delhi;DNB (Orthopaedics)'],
  ['Aman Sainky', 'Consultant, Obstetrics and Gynaecology', 'gynaecology', 'MBBS;DNB;FMAS;CIMP'],
  ['Amar Prem', 'Consultant, Surgical Oncology', 'oncology', 'MBBS;MS (General Surgery);MCh (Surgical Oncology)'],
  ['Amit Kumar', 'Senior Consultant, Neurosurgery', 'neurosurgery', 'MBBS;MS;MCh'],
  ['Amit Prakash Chandra', 'Senior Consultant, Cardiac Anaesthesiology', 'anaesthesiology', 'MBBS;MD (Anaesthesiology);FNB'],
  ['Anjana Gandhi', 'Senior Consultant, General Surgery, Laser and Laparoscopic Surgery', 'general-surgery', 'MBBS;MS (General Surgery);DGO'],
  ['Antriksh Kumar', 'Consultant, Gastroenterology', 'gastroenterology', 'MBBS;MD;DM'],
  ['Archana Kumari', 'Consultant, Ophthalmology and Retina Surgery', 'ophthalmology', 'MBBS;MS;FVRS (Fellowship in Vitreous Retina Surgery)'],
  ['Deepak Chandra Prakash', 'Senior Consultant, Neurology', 'neurology', 'MBBS;MD (General Medicine);DM (Neurology)'],
  ['Deepak Kumar', 'Consultant, Cardiology', 'cardiology', 'MBBS;MD (General Medicine);DM (Cardiology)'],
  ['Dhananjay Kumar', 'Consultant, Cardiology', 'cardiology', 'MBBS;MD (Medicine);DM (Cardiology)'],
  ['Gaganjot Kaur', 'Consultant and HOD, Internal Medicine', 'general-medicine', 'MBBS;MD (General Medicine)'],
  ['Gautam Chandra', 'Senior Consultant, General and Minimal Invasive Surgery', 'general-surgery', 'MBBS;MS;Fellowship in Minimal Access Surgery'],
  ['Kumar Prateek', 'Consultant, Dermatology', 'dermatology', 'MBBS;MD (Dermatology)'],
  ['Kumar Ujjwal', 'Consultant, Cardiothoracic and Vascular Surgery', 'cardiothoracic-surgery', 'MBBS;DrNB (Cardiovascular and Thoracic Surgery)'],
  ['Manoj Kumar Ray', 'Consultant, Critical Care Medicine', 'critical-care', 'MBBS;MD (Anaesthesiology)'],
  ['Nidhi Jha', 'Associate Consultant, Internal Medicine', 'general-medicine', 'MBBS;MD (General Medicine)'],
  ['Pankaj Kumar Mishra', 'Senior Consultant, Nephrology', 'nephrology', 'MBBS;MD;DNB'],
  ['Rajesh Kumar Singh', 'Senior Consultant, Critical Care Medicine', 'critical-care', 'MBBS;MD (Internal Medicine);FNB (Critical Care Medicine)'],
  ['Rakesh Agarwal', 'Senior Consultant, Orthopaedics', 'orthopaedics', 'MBBS;MS (Orthopaedics)'],
  ['Rakhi Jha', 'Consultant, ENT', 'ent', 'MBBS;DORL;DNB (ENT)'],
  ['Rashmi Singh', 'Consultant, Obstetrics and Gynaecology', 'gynaecology', 'MBBS;MD (Obstetrics and Gynaecology);FMAS;DMAS'],
  ['Ritika', 'Consultant, Ophthalmology', 'ophthalmology', 'MBBS;MS (Ophthalmology);Fellowship in Vitreoretina (FMRF)'],
  ['Rohit Keshav', 'Consultant, Neurology and Movement Disorders', 'neurology', "MBBS;MD (Medicine);DM (Neurology);Post-Doctoral Fellowship in Parkinson's Disease and Movement Disorders"],
  ['Rohit Kumar', 'Consultant, Cardiology', 'cardiology', 'MBBS;MD;DM (Cardiology)'],
  ['Samir Saurabh', 'Consultant, Anaesthesia and Pain Management', 'anaesthesiology', 'MBBS;MD (Anaesthesiology);Fellowship in Advanced Regional Anaesthesia and Perioperative Pain Management;Fellowship in Interventional Pain Management'],
  ['Satish Sharma', 'Consultant, Medical Oncology', 'oncology', 'MBBS;DNB (Medicine);DM (Medical Oncology);ECMO (European Certified Medical Oncologist)'],
  ['Saurabh Toppo', 'Consultant, Anaesthesiology', 'anaesthesiology', 'MBBS;MD (Anaesthesia)'],
  ['Shailendra Mohan Shukla', 'Senior Consultant, Urology', 'urology', 'MBBS;MS (General Surgery);MCh (Urology)'],
  ['Shekhar Swaroop', 'Consultant, Gastroenterology and Hepatology', 'gastroenterology', 'MBBS;MD (Medicine);DM (Gastroenterology);Fellowship (Hepatology)'],
  ['Siddharth Kumar', 'Senior Consultant, Urology', 'urology', 'MBBS;MS (General Surgery);MCh (Urology)|AIIMS Rishikesh'],
  ['Vikram Singh', 'Senior Consultant, Neurosurgery', 'neurosurgery', 'MCh (Neurosurgery)|NIMHANS'],
  ['Vinod Kumar', 'Consultant, Paediatrics', 'paediatrics', 'MBBS;DCH;Fellowship in Neonatology;PGPN'],
]
const SAN = [
  ['Ashutosh Charan', 'Internal Medicine', 'general-medicine', 'MBBS|PMCH Dhanbad;MD (Medicine)|RIMS'],
  ['Mohit Narayan', 'Internal Medicine', 'general-medicine', 'MBBS;MD (Medicine)'],
  ['R. K. Maroo', 'General Surgery', 'general-surgery', 'MBBS|RIMS Ranchi;MS (Surgery)|Tribhuvan University Teaching Hospital, Kathmandu'],
  ['R. S. Das', 'General Surgery', 'general-surgery', 'MBBS (Hons);MS (General Surgery);FICS'],
  ['R. P. Shrivastva', 'General Surgery', 'general-surgery', 'MS|Banaras Hindu University;FRCS (England);FRCS (Glasgow)'],
  ['Anju Kumar', 'Obstetrics', 'gynaecology', 'MBBS|NHL Medical College, Ahmedabad;MD (Obstetrics and Gynaecology)|University of Gujarat|1998;DGO|University of Gujarat|1997'],
  ['Rashmi Rai', 'Obstetrics', 'gynaecology', 'MBBS|Patna Medical College|1978;MRCOG|London|1986'],
  ['Mukta Narayan', 'Obstetrics', 'gynaecology', 'MBBS|Patna Medical College;DGO|Patna Medical College'],
  ['Sakshi Singh', 'Obstetrics', 'gynaecology', 'MBBS (Gold Medal)|Kolkata;MS (Obstetrics and Gynaecology);DNB (Obstetrics and Gynaecology)|Kolkata'],
  ['Vipula Verma', 'Obstetrics', 'gynaecology', 'MBBS|Nalanda Medical College, Patna;DNB (Obstetrics and Gynaecology)'],
  ['Agnes Minz', 'Obstetrics', 'gynaecology', "MBBS|Lady Hardinge Medical College;DGO|Lady Hardinge Medical College;DNB|St. Stephen's Hospital, Delhi"],
  ['Ajit Sahay', 'Paediatrics', 'paediatrics', 'MBBS;MD;MAP;FCCP'],
  ['Anitabh Kumar', 'Paediatrics', 'paediatrics', 'MBBS|RIMS Ranchi;MD (Paediatrics)|PMCH Patna'],
  ['Amit Mohan', 'Paediatrics', 'paediatrics', 'MBBS;DCH;MRCPCH (UK)'],
  ['Mahesh Kumar', 'Paediatrics', 'paediatrics', 'MBBS|VMMC and Safdarjung Hospital, New Delhi;MD (Paediatrics)|Dr. RML Hospital, New Delhi;Fellowship in Neonatology (IAP);PGPN'],
  ['Purva', 'Dermatology', 'dermatology', 'MBBS (Hons)|PMCH Dhanbad;DVD|RIMS Ranchi'],
  ['Pankaj Chaudhary', 'Orthopaedics', 'orthopaedics', 'MBBS|Shri Siddhartha Medical College;MS (Orthopaedics)|BGH Bokaro;DNB (Orthopaedics)|BGH Bokaro'],
  ['Rohit Kumar Rungta', 'Orthopaedics', 'orthopaedics', 'MBBS|M.S. Ramaiah Medical College, Bangalore;DNB (Orthopaedics)|Hardikar Hospital, Pune;D.Ortho|J.J.M. Medical College, Davangere;Fellowship in Knee and Hip Replacement|Shalby Hospital, Ahmedabad'],
  ['Pawan Kumar', 'Orthopaedics', 'orthopaedics', 'MBBS|Patna;MS (Orthopaedics)|Bhopal;FICS'],
  ['Anup Kumar Sahu', 'Urology', 'urology', 'MBBS|RMCH;MS|MAHE, Manipal;FICS;DNB (Urology)|National Board, Delhi'],
  ['Ajay Chhabra', 'Diabetology', 'endocrinology', 'MBBS;Diploma in Diabetology'],
  ['Varun Kumar', 'Cardiology', 'cardiology', 'MBBS|Calcutta National Medical College;MD|IPGME&R, Kolkata;DM|LPS Institute of Cardiology, Kanpur'],
  ['Anil Kumar', 'Psychiatry', 'psychiatry', 'MBBS;MD (Psychiatry)'],
  ['R. K. Jha', 'ENT', 'ent', 'MBBS|RIMS Ranchi;MS (ENT)|RIMS Ranchi;Fellowship in Functional Endoscopic Sinus Surgery'],
  ['Tarun Kumar Adukia', 'Neurosurgery', 'neurosurgery', 'MBBS;MS;DNB;MNAMS;MCh|PGI Chandigarh'],
  ['Ajay Kumar', 'Paediatrics', 'paediatrics', 'MBBS|M.A.M. College, New Delhi;DCH|New Delhi;DNB|JGH, New Delhi'],
  ['Arvind C. Mangal', 'Nephrology', 'nephrology', 'MBBS;MD (Medicine);DNB (Nephrology);Fellow, American Society of Nephrology'],
  ['Vinay K. Dhandhania', 'Diabetology', 'endocrinology', 'MBBS|University of Mumbai;Diploma in Diabetology|University of Mumbai'],
  ['Vivek Raj', 'Neurosurgery', 'neurosurgery', 'MBBS|Kasturba Medical College, Manipal;DNB (Neurosurgery)|SSSIHMS, Bangalore'],
  ['Chandra Kiran', 'Psychiatry', 'psychiatry', 'MBBS|RIMS Ranchi;MD|RINPAS, Ranchi'],
  ['Richa Katiyar Agrawal', 'Obstetrics', 'gynaecology', 'MBBS;DGO;MS (Obstetrics and Gynaecology)'],
  ['Siddharth Jain Patodi', 'Paediatrics and Paediatric Gastroenterology', 'paediatrics', 'MBBS|KIMS, Bhubaneswar;DNB (Paediatrics and Neonatology)|VPIMS, Lucknow;Fellowship in Paediatric Gastroenterology|ISPGHAN'],
  ['Heena Shadiyah', 'ENT', 'ent', 'MBBS;MS (ENT and Head and Neck Surgery);DAA'],
  ['Suman Sinha', 'Obstetrics', 'gynaecology', 'MBBS|Patna Medical College;DGO|RIMS'],
  ['Vinita Gupta', 'Obstetrics and Gynaecology', 'gynaecology', 'MBBS;MS (Obstetrics and Gynaecology);DNB (Obstetrics and Gynaecology)'],
  ['Sumedha Gargy', 'Gynaecological Oncology', 'oncology', 'MBBS;MD (Obstetrics and Gynaecology)'],
]

mkdirSync('data-staging', { recursive: true })
const jobs = [
  ['manipal-ranchi', MAN, { slug: 'manipal-hospitals-ranchi', city: 'Ranchi', sourceName: 'Manipal Hospitals Ranchi: official doctors list', sourceUrl: 'https://www.manipalhospitals.com/ranchi/doctors-list/', suffix: 'Manipal Hospitals Ranchi' }],
  ['santevita-ranchi', SAN, { slug: 'santevita-hospital-ranchi', city: 'Ranchi', sourceName: 'Santevita Hospital: official Find a Doctor pages', sourceUrl: 'https://www.santevitahospital.com/find-doctor', suffix: 'Santevita Hospital' }],
]
for (const [name, rows, o] of jobs) { writeFileSync(`data-staging/doctors-${name}.csv`, toCsv({ rows, ...o })); console.log(`${name}: ${rows.length} rows`) }

const f = 'scripts/collect/curated-hospitals.json'
const cur = JSON.parse(readFileSync(f, 'utf8'))
const h = { slug: 'manipal-hospitals-ranchi', name: 'Manipal Hospitals', category: 'hospital', city: 'Ranchi', address: 'Ranchi', website: 'https://www.manipalhospitals.com/ranchi/', overview: "Manipal Hospitals is a hospital in Ranchi, Jharkhand. Doctor names, roles and qualifications on mydoctar come from the hospital's own website and have not been independently verified.", source: { url: 'https://www.manipalhospitals.com/ranchi/doctors-list/', note: 'Official website, doctors list', retrievedAt: RETRIEVED } }
if (!cur.items.some((x) => x.slug === h.slug)) cur.items.push(h)
writeFileSync(f, JSON.stringify(cur, null, 2) + '\n')
console.log('curated hospitals:', cur.items.length)
