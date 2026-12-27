// Original artwork drawn for mydoctar. No stock photos, no real people, no cartoon faces.
import { useId } from 'react'
import { initials } from '@/lib/format'

export function hash(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 }
const pick = <T,>(a: T[], h: number, shift = 0) => a[(h >>> shift) % a.length]

/* A monogram plate. It is honest (we hold no photograph) and reads as a printed directory, not a game avatar. */
const PLATE: [string, string][] = [['#e1ebe8', '#0f4f4a'], ['#e3e8f0', '#1d3557'], ['#efe7da', '#6a4a22'], ['#e7e3ee', '#4a3a6b'], ['#e2eadf', '#35552f'], ['#ecdfe0', '#6b3340']]
export function Monogram({ name, size = 64, className = '' }: { name: string; size?: number; className?: string }) {
  const [bg, fg] = pick(PLATE, hash(name))
  return (
    <div className={`shrink-0 grid place-items-center font-display select-none ${className}`} aria-hidden="true"
      style={{ width: size, height: size, borderRadius: size * 0.28, background: bg, color: fg, fontSize: size * 0.38, letterSpacing: '0.02em', boxShadow: `inset 0 0 0 1px ${fg}22` }}>
      {initials(name)}
    </div>
  )
}

/* Hospital elevation for cards: one ink colour on a muted tint, windows cut out of the tint. */
const WASH = ['#e3ece9', '#e4e9f1', '#efe9df', '#e8e5ee']
export function HospitalBanner({ seed, className = '' }: { seed: string; className?: string }) {
  const h = hash(seed), v = h % 3, wash = pick(WASH, h, 4), ink = '#17304d', ink2 = '#0e2238'
  const win = (x: number, y: number, c: number, r: number, w = 7, g = 7) =>
    Array.from({ length: r }, (_, j) => Array.from({ length: c }, (_, i) => <rect key={`${i}-${j}`} x={x + i * (w + g)} y={y + j * (w + g + 3)} width={w} height={w + 3} rx="3" fill={wash} opacity=".9" />))
  return (
    <svg viewBox="0 0 400 130" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true" focusable="false">
      <rect width="400" height="130" fill={wash} />
      <circle cx="326" cy="40" r="22" fill="#e2a33a" opacity=".55" />
      <g fill={ink} opacity=".12"><rect x="12" y="74" width="46" height="56" /><rect x="342" y="66" width="46" height="64" /><rect x="292" y="90" width="38" height="40" /></g>
      {v === 0 && <g>
        <rect x="116" y="46" width="168" height="84" fill={ink} /><rect x="168" y="18" width="64" height="112" fill={ink2} />
        <path d="M200 26v16M192 34h16" stroke="#7fd8cc" strokeWidth="3" strokeLinecap="round" />
        {win(124, 58, 4, 3)}{win(244, 58, 4, 3)}{win(177, 52, 3, 4, 8, 6)}
        <path d="M190 130v-24a10 10 0 0 1 20 0v24z" fill={wash} opacity=".9" />
      </g>}
      {v === 1 && <g>
        <rect x="92" y="62" width="108" height="68" fill={ink} /><rect x="200" y="30" width="112" height="100" fill={ink2} />
        {win(100, 72, 5, 3)}{win(210, 42, 6, 4)}
        <path d="M242 130v-20a10 10 0 0 1 20 0v20z" fill={wash} opacity=".9" />
        <path d="M268 14v16M260 22h16" stroke="#0b6b66" strokeWidth="3.4" strokeLinecap="round" />
      </g>}
      {v === 2 && <g>
        <rect x="76" y="68" width="248" height="62" fill={ink} /><rect x="66" y="62" width="268" height="9" rx="2" fill={ink2} />
        {win(90, 80, 11, 2, 9, 8)}
        <path d="M184 130v-30a16 16 0 0 1 32 0v30z" fill={wash} opacity=".9" />
        <path d="M200 38v16M192 46h16" stroke="#0b6b66" strokeWidth="3.4" strokeLinecap="round" />
      </g>}
      <rect y="127" width="400" height="3" fill={ink2} opacity=".35" />
    </svg>
  )
}

/* Home hero: three arched windows with a fine-line hospital drawn into them. */
export function HeroArt({ className = '' }: { className?: string }) {
  const id = useId()
  const ln = { fill: 'none', stroke: '#0e2238', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  const arch = (x: number, top: number, w = 150) => `M${x} 452 V${top + w / 2} a${w / 2} ${w / 2} 0 0 1 ${w} 0 V452 Z`
  return (
    <svg viewBox="0 0 520 500" className={className} role="img" aria-label="Line drawing of hospital buildings set inside three arched windows, with a low sun">
      <defs>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#cfe3df" /><stop offset="1" stopColor="#e9f2ef" /></linearGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d5dcea" /><stop offset="1" stopColor="#eaeef5" /></linearGradient>
        <linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f0dcb8" /><stop offset="1" stopColor="#f7eddb" /></linearGradient>
      </defs>
      <path d={arch(30, 150)} fill={`url(#${id}a)`} /><path d={arch(185, 60)} fill={`url(#${id}b)`} /><path d={arch(340, 200)} fill={`url(#${id}c)`} />
      <circle cx="260" cy="190" r="30" fill="#e2a33a" />
      {/* left: tower */}
      <g {...ln} fill="#fff" fillOpacity=".55"><rect x="68" y="262" width="74" height="190" /><path d="M68 262h74M105 262v-24" fill="none" /></g>
      <g {...ln} strokeWidth="1.2">{Array.from({ length: 6 }, (_, j) => Array.from({ length: 3 }, (_, i) => <rect key={`${i}${j}`} x={78 + i * 22} y={278 + j * 28} width="12" height="16" rx="2" />))}</g>
      {/* centre: main hospital */}
      <g {...ln} fill="#fff" fillOpacity=".6"><rect x="212" y="300" width="96" height="152" /><path d="M200 300 L260 262 L320 300Z" /><rect x="190" y="360" width="22" height="92" /><rect x="308" y="360" width="22" height="92" /></g>
      <g {...ln}><path d="M260 276v18M251 285h18" strokeWidth="2.4" stroke="#0b6b66" />{Array.from({ length: 3 }, (_, j) => Array.from({ length: 3 }, (_, i) => <rect key={`m${i}${j}`} x={224 + i * 26} y={316 + j * 26} width="14" height="16" rx="7" strokeWidth="1.2" />))}
        <path d="M248 452v-30a12 12 0 0 1 24 0v30" /></g>
      {/* right: clinic */}
      <g {...ln} fill="#fff" fillOpacity=".55"><rect x="358" y="372" width="114" height="80" /><path d="M350 372h130" /></g>
      <g {...ln} strokeWidth="1.2"><rect x="372" y="386" width="16" height="18" rx="8" /><rect x="400" y="386" width="16" height="18" rx="8" /><rect x="428" y="386" width="16" height="18" rx="8" /><path d="M404 452v-22h24v22" /><path d="M456 330v16M448 338h16" stroke="#0b6b66" strokeWidth="2.4" /></g>
      <path d="M12 452H508" stroke="var(--fg)" strokeOpacity=".55" strokeWidth="1.5" />
      <g stroke="var(--fg)" strokeOpacity=".25" strokeWidth="1"><path d="M12 462H508M12 472H508" strokeDasharray="2 7" /></g>
    </svg>
  )
}

/* Fine pattern for navy page headers: concentric arcs and one pulse line. */
export function PatternBand({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 520 260" className={className} aria-hidden="true" focusable="false" preserveAspectRatio="xMaxYMid slice">
      <g fill="none" stroke="#fff" strokeOpacity=".08" strokeWidth="1.2"><circle cx="420" cy="130" r="50" /><circle cx="420" cy="130" r="100" /><circle cx="420" cy="130" r="150" /><circle cx="420" cy="130" r="200" /></g>
      <path d="M300 150h46l10-22 16 52 12-38 8 8h52" fill="none" stroke="#7fd8cc" strokeOpacity=".45" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/* Globe with one route, for the international care section. */
export function GlobeArt({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 320" className={className} aria-hidden="true" focusable="false">
      <g fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.2"><circle cx="160" cy="160" r="128" /><ellipse cx="160" cy="160" rx="56" ry="128" /><ellipse cx="160" cy="160" rx="100" ry="128" /><path d="M32 160h256M44 104h232M44 216h232" /></g>
      <path d="M92 190 C130 80 220 70 250 120" fill="none" stroke="#e2a33a" strokeWidth="1.8" strokeDasharray="2 7" strokeLinecap="round" />
      <circle cx="92" cy="190" r="6" fill="#7fd8cc" /><circle cx="250" cy="120" r="6" fill="#e2a33a" />
    </svg>
  )
}
