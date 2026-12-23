// Adds specialties needed for official hospital faculty lists (idempotent).  node scripts/add-specialties.mjs
import { readFileSync, writeFileSync } from 'node:fs'
const f = 'public/data/specialties/specialties.json'
const j = JSON.parse(readFileSync(f, 'utf8'))
const add = [
  ['ent', 'ENT (Ear, Nose and Throat)', 'Care for the ears, nose, throat, head and neck, including hearing and voice problems.', ['ent specialist', 'otolaryngologist', 'otorhinolaryngology', 'ent surgeon'], ['ear doctor', 'nose doctor', 'throat doctor', 'ear nose throat doctor'], ['Hearing loss', 'Sinusitis', 'Tonsillitis', 'Voice disorders'], ['Tonsillectomy', 'Cochlear implant', 'Sinus surgery']],
  ['neurosurgery', 'Neurosurgery', 'Surgery of the brain, spine and nervous system.', ['neurosurgeon', 'brain surgeon'], ['brain surgeon', 'spine surgeon'], ['Brain tumour', 'Head injury', 'Spinal disc problems'], ['Craniotomy', 'Spine surgery']],
  ['anaesthesiology', 'Anaesthesiology', 'Anaesthesia, pain relief and critical care around surgery.', ['anesthesiology', 'anaesthetist', 'anesthesiologist'], ['pain doctor', 'anaesthesia doctor'], ['Chronic pain', 'Pre-operative assessment'], ['General anaesthesia', 'Nerve blocks']],
  ['plastic-surgery', 'Plastic and Burns Surgery', 'Reconstructive and cosmetic surgery, and care of burns.', ['plastic surgeon', 'burns and plastic surgery', 'reconstructive surgery'], ['burn doctor', 'cosmetic surgeon'], ['Burns', 'Congenital deformities', 'Wound reconstruction'], ['Skin grafts', 'Reconstructive surgery']],
  ['rehabilitation', 'Physical Medicine and Rehabilitation', 'Helps people recover movement and independence after illness, injury or surgery.', ['pmr', 'physiatrist', 'physical medicine', 'rehabilitation medicine'], ['rehab doctor', 'physiotherapy doctor'], ['Stroke recovery', 'Cerebral palsy', 'Chronic pain'], ['Rehabilitation programmes']],
  ['cardiothoracic-surgery', 'Cardiothoracic and Vascular Surgery', 'Surgery of the heart, lungs, chest and blood vessels.', ['heart surgeon', 'cardiac surgeon', 'ctvs', 'cardiothoracic surgeon'], ['heart surgeon', 'bypass surgeon'], ['Coronary artery disease', 'Valve disease'], ['Bypass surgery', 'Valve replacement']],
  ['critical-care', 'Critical Care Medicine', 'Care for patients who are seriously ill and need intensive monitoring and support.', ['intensivist', 'icu doctor', 'critical care specialist'], ['icu doctor', 'intensive care doctor'], ['Sepsis', 'Respiratory failure', 'Multi-organ failure'], ['Ventilator care', 'ICU monitoring']],
  ['paediatric-surgery', 'Paediatric Surgery', 'Surgery for newborns, infants and children.', ['pediatric surgery', 'paediatric surgeon', 'pediatric surgeon'], ['child surgeon', 'baby surgeon'], ['Congenital anomalies', 'Hernia in children'], ['Neonatal surgery']],
]
for (const [id, name, description, aliases, layTerms, conditions, procedures] of add)
  if (!j.items.some((s) => s.id === id)) j.items.push({ id, slug: id, name, icon: 'Stethoscope', description, aliases, layTerms, conditions, procedures, parentId: null })
writeFileSync(f, JSON.stringify(j, null, 1) + '\n')
console.log('specialties:', j.items.length)
