// Paras HEC Hospital, Ranchi: consultants as listed on the hospital's own "Doctors in Ranchi" page
// https://www.parashospitals.com/ranchi/doctor-near-me  (robots.txt allows it), read 2026-12-23.
// Kept: name, designation, department, qualifications. Registration numbers are kept in the staging CSV
// ONLY for later checking against the medical council registers; they are never published (show_registration_number=no).
// Not copied: photos, phone numbers, fees, booking links.
// Output: data-staging/doctors-paras-ranchi.csv  ->  npx tsx scripts/import-doctors.ts <csv> jharkhand
import { mkdirSync, writeFileSync } from 'node:fs'
const SRC = 'https://www.parashospitals.com/ranchi/doctor-near-me'
const MAP = [ // [pattern on published department, mydoctar specialty]
  [/INTERNAL MEDICINE/, 'general-medicine'], [/CTVS/, 'cardiothoracic-surgery'], [/NEPHROLOGY/, 'nephrology'], [/GASTROENTEROLOGY/, 'gastroenterology'],
  [/NEUROSURGERY/, 'neurosurgery'], [/ORTHOPAEDICS/, 'orthopaedics'], [/ONCOLOGY/, 'oncology'], [/UROLOGY/, 'urology'], [/CARDIOLOGY/, 'cardiology'],
  [/ENT/, 'ent'], [/PULMONOLOGY/, 'pulmonology'], [/NEONATOLOGY|PAEDIATRICS/, 'paediatrics'], [/OBSTETRICS/, 'gynaecology'], [/NEUROLOGY/, 'neurology'],
  [/CRITICAL CARE/, 'critical-care'], [/GENERAL AND LAPAROSCOPIC|GI SURGERY/, 'general-surgery'], [/ANESTHESIOLOGY/, 'anaesthesiology'],
  [/DERMATOLOGY/, 'dermatology'], [/PLASTIC/, 'plastic-surgery'], [/PSYCHIATRY/, 'psychiatry'],
]
// [name, "Role - DEPARTMENT", qualification as published, registration as published]
const ROWS = [
  ['Dr. Ashutosh Kumar Thakur', 'Director & HOD - INTERNAL MEDICINE', 'MBBS; MD (Internal Medicine); MRCP (UK); Fellowship in Diabetes (UK)', 'JMC-5927'],
  ['Dr. Kunal Hazari', 'Director & HOD - CTVS', 'MBBS||1991; MS (General Surgery)||1996; MCh (Cardiothoracic Surgery)||2002', 'JCM-6620'],
  ['Dr. Ashok Kumar Baidya', 'Director - NEPHROLOGY', 'MBBS||1989; MD (General Medicine)||1994; DNB (Nephrology)||1998', 'BCM-24520'],
  ['Dr. Brig Alok Chandra', 'Director - GASTROENTEROLOGY', 'MBBS; MD (General Medicine); DNB (Gastroenterology)', 'DMC-13-13343'],
  ['Dr. Arun Kumar', 'Senior Consultant - NEUROSURGERY', 'MBBS; MS (General Surgery); DrNB (Neurosurgery)', 'JMC-1487'],
  ['Dr. Awkash Kumar', 'Senior Consultant - ORTHOPAEDICS', 'MBBS; MS (Orthopaedics); DNB; MRCS', 'DMC-72602'],
  ['Dr. Gunjesh Kumar Singh', 'Senior Consultant - MEDICAL ONCOLOGY', 'MBBS; MD (Radiotherapy); DM (Medical Oncology)', 'DMC-62378'],
  ['Dr. Kunal Kumar Singh', 'Senior Consultant - UROLOGY', 'MBBS; MS (General Surgery); MCh (Urology and Renal Transplant)', '6043'],
  ['Dr. Madan Prasad Gupta', 'Senior Consultant - SURGICAL ONCOLOGY', 'MBBS; MS (Otorhinolaryngology and Head and Neck Surgery); MCh (Head and Neck Surgical Oncology)', 'JMC/1591/2008'],
  ['Dr. Mahesh Kushwaha', 'Senior Consultant - CARDIOLOGY', 'MBBS||2009; MD (Medicine)||2015; DM (Cardiology)||2019', 'JCM/R/2989'],
  ['Dr. Nibha Niharika Kumar', 'Senior Consultant - ENT', 'MBBS; MS (Otolaryngology)', 'JCM/34'],
  ['Dr. Nirmal Kumar', 'Senior Consultant - ORTHOPAEDICS', 'MBBS; D.Ortho; DNB (Orthopaedics)', '77771'],
  ['Dr. Onkar Kumar Jha', 'Senior Consultant - PULMONOLOGY', 'MBBS; DNB (Pulmonary Medicine); DM (Pulmonary Medicine)', 'BIHAR-34124'],
  ['Dr. Pathak Kumar Nishant Shivram', 'Senior Consultant - NEONATOLOGY', 'MBBS||2013; MD (Paediatrics)||2020; DrNB (Neonatology)||2025', 'JMC-9787'],
  ['Dr. Preeti Singh', 'Senior Consultant - OBSTETRICS AND GYNAECOLOGY', 'MBBS; DNB (Obstetrics and Gynaecology)', 'JMC/10848'],
  ['Dr. Rupesh Kumar Singh', 'Senior Consultant - ENT', 'MBBS; MS (Otorhinolaryngology)', 'JMC/7646'],
  ['Dr. Sanjiv Kumar Sharma', 'Senior Consultant - NEUROLOGY', 'MBBS; MD (General Medicine); DM (Neurology)', 'JMC/3550/2011'],
  ['Dr. Saumik Chatterjee', 'Senior Consultant - UROLOGY', 'MBBS||2005; MS (General Surgery)||2010; MCh (Urology)||2015', 'TMC/98260'],
  ['Dr. Vikas Anand', 'Senior Consultant - PAEDIATRICS', 'MBBS||2008; MD (Paediatrics)||2016', 'MCI/08-32899'],
  ['Dr. Vivek Kumar David', 'Senior Consultant - ORTHOPAEDICS', 'MBBS; MS (Orthopaedics)', 'JMC-10615'],
  ['Dr. Shiv Akshat', 'Consultant & HOD - CRITICAL CARE', 'MBBS; MD (Anaesthesia)|AIIMS New Delhi; DM (Critical Care Medicine)', 'JCM-1729'],
  ['Dr. Abhijeet Kumar', 'Consultant - CARDIOLOGY', 'DrNB (Cardiology)', 'BCMR-42145'],
  ['Dr. Abhinav Shekhar', 'Consultant - SURGICAL ONCOLOGY', 'MBBS; MS (General Surgery); DNB (Surgical Oncology)', 'JMC/4947'],
  ['Dr. Abhishek Kumar', 'Consultant - CTVS', 'MBBS; MS (General Surgery); MCh (Cardiothoracic and Vascular Surgery)', '72447'],
  ['Dr. Amarendra Kumar', 'Consultant - GENERAL AND LAPAROSCOPIC SURGERY', 'MBBS; DNB (General Surgery); FMAS', 'JMC-7739'],
  ['Dr. Amit Kumar', 'Consultant - UROLOGY', 'MBBS; MS (General Surgery); DrNB (Urology and Kidney Transplant); FMAS', '3991'],
  ['Dr. Aniket Kumar', 'Consultant - GASTROENTEROLOGY', 'MBBS; MD (Internal Medicine); DrNB (Medical Gastroenterology)', '4306/2013'],
  ['Dr. Dhiraj Kumar', 'Consultant - NEPHROLOGY', 'MBBS; MD (Medicine); DrNB (Nephrology)', 'JMC-10720'],
  ['Dr. Kumar Dushyant', 'Consultant - ANESTHESIOLOGY', 'MBBS; DNB (Anaesthesia)', 'DMC-72649'],
  ['Dr. Manisha Thapa', 'Consultant - DERMATOLOGY', 'MBBS; MD (Dermatology, Venereology and Leprology)', 'DMC-16013'],
  ['Dr. Nandita Kujur', 'Consultant - NEUROSURGERY', 'MBBS; MS (General Surgery); MCh (Neurosurgery)', 'JMC-5887'],
  ['Dr. Naveen Kumar', 'Consultant - GI SURGERY', 'MBBS; MS (General Surgery)', 'JMC-6621'],
  ['Dr. Nishant Bhardwaj', 'Consultant - RADIATION ONCOLOGY', 'MBBS|RIMS Ranchi; MD (Radiation Oncology); FCPM (Palliative Care)', 'MPMC-28506'],
  ['Dr. Om Prakash Kunwar', 'Consultant - NEUROLOGY', 'MBBS; MD (Medicine); DM (Neurology)', 'DMC/R/11663'],
  ['Dr. Parmar Shiv Krishan', 'Consultant - INTERNAL MEDICINE', 'MBBS; DNB (Internal Medicine)|Narayana Hrudayalaya, Bengaluru', 'JMC/10408/F'],
  ['Dr. Pragya Sharma', 'Consultant - INTERNAL MEDICINE', 'MBBS|PMCH Dhanbad; MD (Internal Medicine)|RIMS Ranchi', '4892/2015'],
  ['Dr. Rajeev Ranjan Sahoo', 'Consultant - PSYCHIATRY', 'MBBS||2011; MD (Psychiatry)||2018', 'JCM/R/8903'],
  ['Dr. Ritika Pathak', 'Consultant - OBSTETRICS AND GYNAECOLOGY', 'MBBS; MD (Obstetrics and Gynaecology); DNB (Obstetrics and Gynaecology)', 'JMC/4949/2015'],
  ['Dr. Snigdha Chatterjee', 'Consultant - OBSTETRICS AND GYNAECOLOGY', 'MBBS||2005; Diploma (Obstetrics and Gynaecology)||2010; DNB (Obstetrics and Gynaecology)||2012', 'JMC/R/756'],
  ['Dr. Vivek Goswami', 'Consultant - PLASTIC SURGERY', 'MBBS||2012; MS (General Surgery)||2016; DNB (Plastic and Reconstructive Surgery)||2020', 'WBMC-66741'],
  ['Dr. Niraj Anand', 'Associate Consultant - GENERAL AND LAPAROSCOPIC SURGERY', 'MBBS; MS (General Surgery); FMAS', 'JMC/8226'],
  ['Dr. Sumit Arora', 'Associate Consultant - NEUROSURGERY', 'MBBS; MS (General Surgery); MCh (Neurosurgery)', '74353'],
  ['Dr. Sumit Kumar', 'Associate Consultant - PAEDIATRICS', 'MBBS; DNB (Paediatrics); Fellowship in Neonatology (IAP)', '69858/WB'],
]
const roleOf = (d) => d.split(' - ')[0].replace(/&/g, 'and').replace(/\bHOD\b/, 'Head of Department')
const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
const head = 'name,gender,specialty,subspecialties,qualifications,title,experience_years,hospital_slugs,city,languages,consultation_types,bio,registration_authority,registration_number,show_registration_number,registration_jurisdiction,photo_url,photo_credit,photo_licence,consent,source_name,source_url,retrieved_on'
const lines = ROWS.map(([name, desig, qual, reg]) => {
  const dept = desig.split(' - ')[1]; const spec = MAP.find(([re]) => re.test(dept))?.[1]
  if (!spec) throw new Error('no specialty for ' + dept)
  // "Degree||year" -> "Degree||year" (institution empty) ; importer reads degree|institution|year
  return [name, '', spec, '', qual.split(';').map((q) => q.trim()).join(';'), `${roleOf(desig)}, Paras HEC Hospital`, '', 'paras-hec-hospital-ranchi', 'Ranchi', '', 'in-person', '', '', reg, 'no', '', '', '', '', 'public-listing', 'Paras HEC Hospital, Ranchi: official doctors page', SRC, '2026-12-23'].map(esc).join(',')
})
mkdirSync('data-staging', { recursive: true })
writeFileSync('data-staging/doctors-paras-ranchi.csv', [head, ...lines].join('\n') + '\n')
console.log(`wrote ${lines.length} Paras HEC Ranchi rows`)
