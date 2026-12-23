// AIIMS Deoghar clinical faculty, as published on the institute's official department pages
// (https://www.aiimsdeoghar.edu.in/departments/list -> each department -> Faculty Members), read 2026-12-23.
// Only patient-facing clinical departments are kept. Emails, phone numbers and photos are NOT copied.
// Output: data-staging/doctors-aiims-deoghar.csv  (feed to: npx tsx scripts/import-doctors.ts <csv> jharkhand)
import { mkdirSync, writeFileSync } from 'node:fs'
const BASE = 'https://www.aiimsdeoghar.edu.in/departments/employee/'
const DEPT = { // department -> [source id, mydoctar specialty]
  ENT: [15, 'ent'], OBG: [19, 'gynaecology'], Medicine: [20, 'general-medicine'], Ophthalmology: [21, 'ophthalmology'], Orthopedics: [22, 'orthopaedics'],
  Surgery: [23, 'general-surgery'], Pediatrics: [24, 'paediatrics'], Dentistry: [25, 'dentistry'], Psychiatry: [26, 'psychiatry'], Dermatology: [27, 'dermatology'],
  Pulmonary: [30, 'pulmonology'], SurgOnc: [33, 'oncology'], CTVS: [34, 'cardiothoracic-surgery'], PMR: [35, 'rehabilitation'], Anaesthesia: [36, 'anaesthesiology'],
  Neurology: [38, 'neurology'], PaedSurg: [39, 'paediatric-surgery'], Urology: [44, 'urology'], Plastic: [46, 'plastic-surgery'], Neurosurgery: [47, 'neurosurgery'], Radiotherapy: [55, 'oncology'],
}
const O = 'Assistant Professor', A = 'Associate Professor', AP = 'Additional Professor', P = 'Professor'
// [department, name as published, qualification as published, designation as published]
const ROWS = [
  ['ENT', 'Dr. Bhartendu Bharti', 'MBBS, DLO, MS ENT (CMC Vellore)', AP], ['ENT', 'Dr. Dheeraj kumar', 'MS (ENT)', O], ['ENT', 'Dr. Suji P.S', 'MS, DNB (ENT)', O],
  ['OBG', 'Dr Priyanka Rai', 'MBBS, MS, FICOG', AP], ['OBG', 'Dr.Swati', 'MBBS, MS, DNB, MRCOG', AP], ['OBG', 'Dr. Swati Priya', 'MS, FICO, FICCP', A], ['OBG', 'Dr Vineeta', 'MBBS, MS, MRCOG', A], ['OBG', 'Dr. Shikha Sahay', 'MBBS, MS', O], ['OBG', 'Dr Divya M B', 'MBBS, MS', O],
  ['Medicine', 'Dr. Rajesh Kumar', '', P],
  ['Ophthalmology', 'Dr Abhishek Onkar', 'MS (Ophthalmology)', AP], ['Ophthalmology', 'Dr. Tajinder Pal', 'MBBS, MD, FVR, FAICO', A], ['Ophthalmology', 'Dr. Sujit Das', '', A],
  ['Orthopedics', 'Dr Manish Raj', '', A], ['Orthopedics', 'Dr Vikash Raj', '', AP],
  ['Surgery', 'Dr Satya Ranjan Patra', 'MBBS, MS (General Surgery)', P], ['Surgery', 'Dr. Amardeep Kumar', 'MBBS, MS (General Surgery), FMBS, FNB (Minimal Access Surgery)', A], ['Surgery', 'Dr. Niranjan Kumar', 'MBBS, MS, FMAS', A], ['Surgery', 'Dr Abhinav Prakash Arya', 'MBBS, MS (General Surgery)', A], ['Surgery', 'Dr Nishit Ranjan', 'MBBS, MS, FMAS', A], ['Surgery', 'Dr Arvind Kumar', 'MS, FMAS', O], ['Surgery', 'Dr. Bimal Krishna Sahay', 'MBBS, MS, FMAS', O],
  ['Pediatrics', 'Prof. (Dr,) Somashekhar Nimbalkar', 'MD (Pediatrics)', 'Professor and Head'], ['Pediatrics', 'Dr. Sarthak Das', 'MD', AP], ['Pediatrics', 'Dr. Saroj Kumar Tripathy', 'MD', A], ['Pediatrics', 'Dr. Rajan Kumar', 'MD, DPAA', A], ['Pediatrics', 'Dr. Soumi Kundu', 'MD', O], ['Pediatrics', 'Dr. Md. Ehtesham Ansari', 'MD', O],
  ['Dentistry', 'Dr. Ashok Kumar', 'MDS (Pediatric & Preventive Dentistry)', 'Professor and Head'], ['Dentistry', 'Dr. Gaurav Jain', 'MDS (Oral and Maxillofacial Surgery)', A], ['Dentistry', 'Dr. Ibadat Preet Kaur', 'MDS (Endodontics & Conservative Dentistry)', O],
  ['Psychiatry', 'Dr. Santanu Nath', 'MD (Psychiatry), DNB (Psychiatry)', A], ['Psychiatry', 'Dr. Adesh Kumar Agarwal', 'MD (Psychiatry)', O], ['Psychiatry', 'Dr. Saumya Mishra', 'MD (Psychiatry), DM (Addiction Psychiatry)', O], ['Psychiatry', 'Dr. Kaustav Kundu', 'MD (Psychiatry)', O],
  ['Dermatology', 'Dr. Ghazal Ahmed', 'MD, DNB (Dermatology, Venereology & Leprology)', A],
  ['Pulmonary', 'Dr Archana Malik', 'MD (Pulmonary Medicine)', A], ['Pulmonary', 'Dr. Anand Datta', '', O],
  ['SurgOnc', 'Dr. Amiy Arnav', 'MS (General Surgery), DrNB (Surgical Oncology), FEBS (Surgical Oncology)', A],
  ['CTVS', 'Dr. Rajat Agarwal', 'MBBS, MS, MCh', A],
  ['PMR', 'Dr Deepak Kumar', 'MBBS, MD (PMR)', 'Professor and Head'], ['PMR', 'Dr. Labani Biswas', 'MBBS, MD (PMR), PDCC (Pain Management)', O], ['PMR', 'Dr Raktim Swarnakar', 'MBBS, MD (PMR)', O],
  ['Anaesthesia', 'Dr. Sanjay Kumar', '', 'Additional Professor and Acting Head'], ['Anaesthesia', 'Dr. Rishabh Jaju', '', A], ['Anaesthesia', 'Dr.Vikash Bansal', '', A],
  ['Neurology', 'Dr.Baikuntha Panigrahi', 'MBBS, MD (Medicine), DM (Neurology), DrNB (Neurology), MNAMS', O],
  ['PaedSurg', 'Dr. Sandip Kumar Rahul', 'MS, MCh (Paediatric Surgery)', AP], ['PaedSurg', 'Dr. Rupesh Keshri', 'MS, MCh (Paediatric Surgery)', O],
  ['Urology', 'Dr. Ashutosh Kumar Tiwary', 'MBBS, MS (General Surgery), MCh (Urology)', O],
  ['Plastic', 'Dr. Abhishek Kumar Rai', '', O],
  ['Neurosurgery', 'Dr Chandrima Biswas', 'MBBS, MS (General Surgery), MCh (Neurosurgery)', O], ['Neurosurgery', 'Dr Anil Kumar', 'MBBS, MS (General Surgery), MCh (Neurosurgery)', O],
  ['Radiotherapy', 'Dr Dharmendra Singh', 'MD (Radiotherapy)', O],
]
const cleanName = (n) => 'Dr. ' + n.replace(/^\s*(prof\.?\s*)?\(?dr[.,]?\)?[.,]?\s*/i, '').replace(/\s+/g, ' ').trim()
const splitQual = (q) => { const out = []; let d = 0, cur = ''; for (const c of q) { if (c === '(') d++; if (c === ')') d--; if (c === ',' && d === 0) { out.push(cur); cur = '' } else cur += c } out.push(cur); return out.map((x) => x.trim()).filter(Boolean) }
const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
const head = 'name,gender,specialty,subspecialties,qualifications,title,experience_years,hospital_slugs,city,languages,consultation_types,bio,registration_authority,registration_number,show_registration_number,registration_jurisdiction,photo_url,photo_credit,photo_licence,consent,source_name,source_url,retrieved_on'
const lines = ROWS.map(([dept, name, qual, desig]) => {
  const [id, spec] = DEPT[dept]
  return [cleanName(name), '', spec, '', splitQual(qual).join(';'), `${desig}, AIIMS Deoghar`, '', 'aiims-deoghar', 'Deoghar', '', 'in-person', '', '', '', 'no', '', '', '', '', 'public-listing', 'AIIMS Deoghar official faculty page', `${BASE}${id}?type=ts`, '2026-12-23'].map(esc).join(',')
})
mkdirSync('data-staging', { recursive: true })
writeFileSync('data-staging/doctors-aiims-deoghar.csv', [head, ...lines].join('\n') + '\n')
console.log(`wrote ${lines.length} AIIMS Deoghar faculty rows`)
