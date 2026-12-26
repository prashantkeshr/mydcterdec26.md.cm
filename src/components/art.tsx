// Original illustrations drawn for mydoctar. No stock photos and no real people: the portraits are generic
// illustrated avatars (never a doctor's actual photo) and the buildings are generic skylines.
import { useId } from 'react'

export function hash(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 }
const pick = <T,>(a: T[], h: number, shift = 0) => a[(h >>> shift) % a.length]

const SKIN = ['#f3d2b3', '#e2b48c', '#c68b62', '#9a6544', '#7a4b30']
const HAIR = ['#1d1b1f', '#33261d', '#4a3526', '#6b6b73', '#101826']
const TINT = ['#d8eeea', '#dde8f6', '#e6e3f5', '#e4efe0', '#f5e8dc', '#dbeaf2']
const SCRUB = ['#0b6b66', '#123560', '#2a7f9a', '#3f6f55']

function Glyph({ h }: { h: number }) {
  const skin = pick(SKIN, h), hair = pick(HAIR, h, 3), scrub = pick(SCRUB, h, 6), style = (h >>> 9) % 3, glasses = (h >>> 12) % 3 === 0
  return (
    <g>
      <path d="M8 100 C10 76 30 67 50 67 C70 67 90 76 92 100 Z" fill="#f8fafc" />
      <path d="M50 67 C56 70 62 70 66 68 L74 100 L26 100 L34 68 C38 70 44 70 50 67Z" fill="#eef3f8" />
      <path d="M37 68 L50 90 L63 68 C58 72 42 72 37 68Z" fill={scrub} />
      <rect x="43.5" y="56" width="13" height="16" rx="6" fill={skin} />
      <rect x="43.5" y="62" width="13" height="7" fill="#000" opacity=".1" />
      <circle cx="35.2" cy="46" r="3" fill={skin} /><circle cx="64.8" cy="46" r="3" fill={skin} />
      <ellipse cx="50" cy="44" rx="15" ry="17.5" fill={skin} />
      {style === 0 && <path d="M34.5 43 C33 26 42 21 50 21 C59 21 67 26 65.5 43 C62 35 58 32 50 32.5 C42 32.5 38 35 34.5 43Z" fill={hair} />}
      {style === 1 && <path d="M33.5 45 C29 27 43 19.5 53 21 C64 22.5 70 33 66 45 C64.5 37 59 31.5 47 32.5 C40 33 36 38 33.5 45Z" fill={hair} />}
      {style === 2 && <path d="M35 40 C36 27 44 24 50 24 C57 24 64 27 65 40 C60 33 40 33 35 40Z" fill={hair} />}
      <circle cx="43.8" cy="45.5" r="1.5" fill="#1c2430" /><circle cx="56.2" cy="45.5" r="1.5" fill="#1c2430" />
      {glasses && <g fill="none" stroke="#1c2430" strokeWidth="1.2"><circle cx="43.8" cy="45.5" r="4.6" /><circle cx="56.2" cy="45.5" r="4.6" /><path d="M48.4 45.3h3.2" /></g>}
      <path d="M45.5 53 Q50 56.5 54.5 53" fill="none" stroke="#7a3b2e" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M33 70 C30 86 44 94 53 88" fill="none" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
      <circle cx="54" cy="88" r="3.2" fill="#94a3b8" stroke="#334155" strokeWidth="1" />
    </g>
  )
}

export function DoctorPortrait({ seed, size = 64, className = '', rounded = 'rounded-xl' }: { seed: string; size?: number; className?: string; rounded?: string }) {
  const h = hash(seed), id = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={`shrink-0 ${rounded} ${className}`} aria-hidden="true" focusable="false">
      <defs><clipPath id={id}><rect width="100" height="100" /></clipPath></defs>
      <rect width="100" height="100" fill={pick(TINT, h, 15)} />
      <circle cx="82" cy="18" r="22" fill="#fff" opacity=".35" />
      <g clipPath={`url(#${id})`}><Glyph h={h} /></g>
    </svg>
  )
}

/* Skyline banner for hospital cards. Three generic building styles, picked from the id. */
export function HospitalBanner({ seed, className = '' }: { seed: string; className?: string }) {
  const h = hash(seed), v = h % 3, tint = pick(TINT, h, 4)
  const win = (x: number, y: number, c: number, r: number, w = 7, g = 6, fill = '#fff', o = 0.85) =>
    Array.from({ length: r }, (_, j) => Array.from({ length: c }, (_, i) => <rect key={`${i}-${j}`} x={x + i * (w + g)} y={y + j * (w + g + 2)} width={w} height={w + 2} rx="1.5" fill={fill} opacity={o} />))
  return (
    <svg viewBox="0 0 400 130" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true" focusable="false">
      <rect width="400" height="130" fill={tint} />
      <circle cx="338" cy="30" r="36" fill="#fff" opacity=".45" />
      <ellipse cx="90" cy="34" rx="34" ry="9" fill="#fff" opacity=".6" /><ellipse cx="112" cy="28" rx="22" ry="8" fill="#fff" opacity=".6" />
      <g fill="#b7cbd9" opacity=".7"><rect x="14" y="70" width="40" height="60" /><rect x="344" y="62" width="44" height="68" /><rect x="296" y="84" width="34" height="46" /></g>
      {v === 0 && <g>
        <rect x="120" y="40" width="160" height="90" fill="#123560" />
        <rect x="170" y="14" width="60" height="116" fill="#0b2545" />
        <rect x="190" y="22" width="20" height="20" rx="4" fill="#2dd4bf" /><path d="M200 26v12M194 32h12" stroke="#0b2545" strokeWidth="3" strokeLinecap="round" />
        {win(128, 52, 4, 4, 7, 6, '#9fd9d2')}{win(238, 52, 4, 4, 7, 6, '#9fd9d2')}{win(180, 52, 3, 5, 7, 4, '#6ea8c9', 0.9)}
        <rect x="190" y="100" width="20" height="30" rx="2" fill="#2dd4bf" />
      </g>}
      {v === 1 && <g>
        <rect x="96" y="58" width="100" height="72" fill="#0b6b66" /><rect x="196" y="30" width="110" height="100" fill="#123560" />
        {win(104, 68, 5, 4, 7, 6, '#d8f3ef')}{win(206, 42, 6, 5, 7, 6, '#9fd9d2')}
        <rect x="236" y="102" width="26" height="28" rx="2" fill="#2dd4bf" />
        <rect x="262" y="8" width="26" height="22" rx="4" fill="#fff" /><path d="M275 12v14M268 19h14" stroke="#e04f5f" strokeWidth="3.5" strokeLinecap="round" />
      </g>}
      {v === 2 && <g>
        <rect x="80" y="64" width="240" height="66" fill="#123560" /><rect x="70" y="58" width="260" height="10" rx="3" fill="#0b2545" />
        {win(94, 76, 11, 2, 9, 8, '#9fd9d2')}
        <rect x="176" y="92" width="48" height="38" fill="#0b2545" /><rect x="170" y="86" width="60" height="8" rx="3" fill="#2dd4bf" />
        <circle cx="200" cy="48" r="14" fill="#fff" /><path d="M200 41v14M193 48h14" stroke="#0b6b66" strokeWidth="3.5" strokeLinecap="round" />
      </g>}
      <g><rect x="52" y="100" width="4" height="30" fill="#6b4f3a" /><circle cx="54" cy="94" r="14" fill="#3f8f6b" /><rect x="352" y="104" width="4" height="26" fill="#6b4f3a" /><circle cx="354" cy="98" r="12" fill="#4aa07a" /></g>
      <rect y="126" width="400" height="4" fill="#0b2545" opacity=".15" />
    </svg>
  )
}

/* Home page hero scene: an illustrated portrait in an arch, a skyline and three honest "what you get" cards. */
export function HeroArt({ className = '' }: { className?: string }) {
  const id = useId(), h = hash('mydoctar-hero')
  const card = { filter: 'drop-shadow(0 10px 18px rgba(11,37,69,.16))' }
  return (
    <svg viewBox="0 0 560 480" className={className} role="img" aria-label="Illustration of a doctor in front of a hospital, with cards showing verification status, an appointment request and a location">
      <defs><clipPath id={id}><path d="M240 430 V320 a130 130 0 0 1 260 0 V430 Z" /></clipPath>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfe6e0" /><stop offset="1" stopColor="#e7f5f2" /></linearGradient></defs>
      <circle cx="320" cy="250" r="215" fill="var(--brand-soft)" />
      <circle cx="320" cy="250" r="168" fill="none" stroke="var(--brand)" strokeOpacity=".18" strokeDasharray="3 9" strokeWidth="2" />
      <g opacity=".95"><rect x="22" y="300" width="64" height="130" rx="4" fill="#9db8cc" /><rect x="96" y="262" width="78" height="168" rx="4" fill="#123560" />
        <rect x="136" y="236" width="2" height="26" fill="#123560" />
        {Array.from({ length: 5 }, (_, j) => Array.from({ length: 3 }, (_, i) => <rect key={`${i}${j}`} x={106 + i * 22} y={276 + j * 29} width="13" height="17" rx="2" fill="#9fd9d2" opacity=".85" />))}
        {Array.from({ length: 4 }, (_, j) => Array.from({ length: 2 }, (_, i) => <rect key={`b${i}${j}`} x={32 + i * 26} y={314 + j * 28} width="12" height="16" rx="2" fill="#fff" opacity=".7" />))}</g>
      <path d="M240 430 V320 a130 130 0 0 1 260 0 V430 Z" fill={`url(#${id}g)`} stroke="#fff" strokeWidth="8" style={{ filter: "drop-shadow(0 14px 24px rgba(11,37,69,.18))" }} />
      <g clipPath={`url(#${id})`}>
        <circle cx="440" cy="250" r="46" fill="#fff" opacity=".45" />
        <g transform="translate(220 130) scale(3)"><Glyph h={h % 5 === 0 ? h + 1 : h} /></g>
      </g>
      <rect x="40" y="428" width="480" height="6" rx="3" fill="#0b2545" opacity=".12" />
      {/* verification card */}
      <g style={card}><rect x="26" y="96" width="214" height="72" rx="16" fill="#fff" />
        <circle cx="62" cy="132" r="19" fill="#e0f1ee" /><path d="M62 119l12 4.5v8c0 8-5.5 13-12 15-6.500-2-12-7-12-15v-8z" fill="#0b6b66" /><path d="M56.500 132l4 4 7-8" fill="none" stroke="#fff" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" />
        <text x="92" y="127" fontSize="14" fontWeight="700" fill="#0b2545">Verification status</text><text x="92" y="146" fontSize="12.500" fill="#4d5f78">Shown on every profile</text></g>
      {/* appointment card */}
      <g style={card}><rect x="300" y="352" width="226" height="84" rx="16" fill="#fff" />
        <rect x="318" y="372" width="40" height="44" rx="9" fill="#0b2545" /><rect x="318" y="372" width="40" height="13" rx="6" fill="#2dd4bf" /><circle cx="330" cy="400" r="2.600" fill="#fff" /><circle cx="338" cy="400" r="2.600" fill="#fff" /><circle cx="346" cy="400" r="2.600" fill="#fff" /><circle cx="330" cy="408" r="2.600" fill="#fff" opacity=".5" /><circle cx="338" cy="408" r="2.600" fill="#fff" /><circle cx="346" cy="408" r="2.600" fill="#fff" opacity=".5" />
        <text x="370" y="391" fontSize="14" fontWeight="700" fill="#0b2545">Appointment request</text><text x="370" y="410" fontSize="12.500" fill="#4d5f78">Confirmed by the provider</text></g>
      {/* location pill */}
      <g style={card}><rect x="34" y="300" width="172" height="46" rx="23" fill="#fff" />
        <path d="M66 313c-6 0-10 4.200-10 9.500 0 6.500 10 14 10 14s10-7.500 10-14c0-5.300-4-9.500-10-9.500z" fill="#e04f5f" /><circle cx="66" cy="322.500" r="3.600" fill="#fff" />
        <text x="86" y="328" fontSize="13.500" fontWeight="600" fill="#0b2545">Ranchi, Jharkhand</text></g>
      <g fill="none" stroke="#0b6b66" strokeWidth="3" strokeLinecap="round" opacity=".55"><path d="M508 70v18M499 79h18" /><path d="M262 58v12M256 64h12" /></g>
      <circle cx="476" cy="130" r="5" fill="#2dd4bf" /><circle cx="300" cy="86" r="3.500" fill="#0b6b66" opacity=".5" /><circle cx="530" cy="300" r="4" fill="#0b6b66" opacity=".4" />
    </svg>
  )
}

/* Decorative arcs and crosses for navy page headers. */
export function PatternBand({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 520 260" className={className} aria-hidden="true" focusable="false" preserveAspectRatio="xMaxYMid slice">
      <g fill="none" stroke="#fff" strokeOpacity=".1" strokeWidth="1.500"><circle cx="400" cy="130" r="60" /><circle cx="400" cy="130" r="110" /><circle cx="400" cy="130" r="160" /><circle cx="400" cy="130" r="210" /></g>
      <g stroke="#2dd4bf" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round"><path d="M440 70v20M430 80h20" /><path d="M330 190v14M323 197h14" /><path d="M480 200v10M475 205h10" /></g>
      <g fill="#2dd4bf" opacity=".5"><circle cx="352" cy="82" r="3.500" /><circle cx="462" cy="150" r="3" /><circle cx="395" cy="226" r="3" /></g>
      <path d="M300 130h40l12-26 18 56 14-42 10 12h46" fill="none" stroke="#2dd4bf" strokeOpacity=".5" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/* Globe with routes, for the international care section. */
export function GlobeArt({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 320" className={className} aria-hidden="true" focusable="false">
      <circle cx="160" cy="160" r="128" fill="#123560" />
      <g fill="none" stroke="#fff" strokeOpacity=".18" strokeWidth="1.500"><circle cx="160" cy="160" r="128" /><ellipse cx="160" cy="160" rx="56" ry="128" /><ellipse cx="160" cy="160" rx="100" ry="128" /><path d="M32 160h256M44 104h232M44 216h232" /></g>
      <g fill="#2dd4bf" opacity=".28"><path d="M96 96c14-14 38-16 50-6 8 8 0 18-10 20-6 12-22 10-26 22-8 4-18-6-14-18z" /><path d="M176 132c16-6 36 0 40 14 4 16-8 22-14 38-10 6-22-6-24-18-2-12-8-26-2-34z" /><path d="M214 80c10-4 22 2 24 10-6 8-18 8-24 2z" /></g>
      <path d="M92 190 C130 80 220 70 250 120" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="2 7" strokeLinecap="round" />
      <path d="M250 120l-14-3 6 12z" fill="#fff" transform="rotate(8 250 120)" />
      <g><circle cx="92" cy="190" r="9" fill="#2dd4bf" /><circle cx="92" cy="190" r="16" fill="none" stroke="#2dd4bf" strokeOpacity=".5" /><circle cx="250" cy="120" r="9" fill="#e04f5f" /><circle cx="250" cy="120" r="16" fill="none" stroke="#e04f5f" strokeOpacity=".5" /></g>
      <g stroke="#2dd4bf" strokeWidth="3" strokeLinecap="round"><path d="M270 40v18M261 49h18" /><path d="M36 60v12M30 66h12" opacity=".6" /></g>
    </svg>
  )
}
