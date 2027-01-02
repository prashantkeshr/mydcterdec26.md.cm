// Original artwork drawn for mydoctar. No stock photos and no real people: every figure is a generic illustration.
import { useId, type ReactNode } from 'react'
import { initials } from '@/lib/format'

export function hash(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 }
const pick = <T,>(a: T[], h: number, shift = 0) => a[(h >>> shift) % a.length]

/* A monogram plate. It is honest (we hold no photograph) and reads as a printed directory. */
const PLATE: [string, string][] = [['#dcebfa', '#0b4f8a'], ['#dcf3ef', '#0d6f62'], ['#efe7da', '#6a4a22'], ['#e7e3ee', '#4a3a6b'], ['#e2eadf', '#35552f'], ['#f6e0e2', '#8a2f43']]
export function Monogram({ name, size = 64, className = '' }: { name: string; size?: number; className?: string }) {
  const [bg, fg] = pick(PLATE, hash(name))
  return (
    <div className={`shrink-0 grid place-items-center font-display select-none ${className}`} aria-hidden="true"
      style={{ width: size, height: size, borderRadius: size * 0.3, background: bg, color: fg, fontSize: size * 0.38, letterSpacing: '0.02em', boxShadow: `inset 0 0 0 1px ${fg}26` }}>
      {initials(name)}
    </div>
  )
}

/* ------------------------------------------------------------------------------------------------
   Figure: a flat, full-length illustrated person. Origin is the centre of the feet; the figure is about 300 units tall.
------------------------------------------------------------------------------------------------- */
type Pose = 'hang' | 'pocket' | 'wave' | 'clipboard' | 'headset'
type FigureProps = { skin: string; hair: string; hairStyle: 'short' | 'crop' | 'bun' | 'long'; top: string; pants: string; coat?: boolean; pose?: Pose; glasses?: boolean; steth?: boolean }
const arm = (pts: [number, number][], coat: string, edge: string) => {
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ')
  return <g><path d={d} fill="none" stroke={edge} strokeWidth="19" strokeLinecap="round" strokeLinejoin="round" /><path d={d} fill="none" stroke={coat} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" /></g>
}
export function Figure({ skin, hair, hairStyle, top, pants, coat = true, pose = 'hang', glasses = false, steth = false }: FigureProps) {
  const body = coat ? '#ffffff' : top, edge = coat ? '#cfdbe7' : '#00000022'
  const hand = (x: number, y: number) => <circle cx={x} cy={y} r="8.5" fill={skin} />
  const L: [number, number][] = pose === 'clipboard' ? [[-40, -226], [-52, -180], [-12, -176]] : [[-40, -226], [-55, -178], [-53, -138]]
  const R: [number, number][] = pose === 'wave' ? [[40, -226], [62, -204], [64, -250]] : pose === 'pocket' ? [[40, -226], [60, -180], [42, -150]] : [[40, -226], [55, -178], [53, -138]]
  const lh = L[2], rh = R[2]
  return (
    <g>
      {hairStyle === 'long' && <path d="M-27 -280 C-37 -250 -33 -222 -24 -212 L24 -212 C33 -222 37 -250 27 -280Z" fill={hair} />}
      <rect x="-20" y="-128" width="18" height="118" rx="7" fill={pants} /><rect x="2" y="-128" width="18" height="118" rx="7" fill={pants} />
      <path d="M-26 -10h22a4 4 0 0 1 4 7v5h-28v-5a4 4 0 0 1 2-7z M4 -10h22a4 4 0 0 1 4 7v5h-28v-5a4 4 0 0 1 2-7z" fill="#1c2a3a" />
      <rect x="-7.5" y="-256" width="15" height="20" rx="6" fill={skin} /><rect x="-7.5" y="-246" width="15" height="9" fill="#000" opacity=".08" />
      {/* arms behind the torso edge */}
      {arm(L, body, edge)}{arm(R, body, edge)}
      <path d="M-30 -242 C-41 -242 -45 -233 -45 -220 L-48 -108 Q0 -98 48 -108 L45 -220 C45 -233 41 -242 30 -242 Z" fill={body} stroke={edge} strokeWidth="1.5" />
      {coat
        ? <><path d="M-15 -242 L0 -206 L15 -242 Z" fill={top} /><path d="M0 -206 V-108" stroke="#cfdbe7" strokeWidth="1.5" /><path d="M-15 -242 L-5 -230 L-22 -224Z M15 -242 L5 -230 L22 -224Z" fill="#eef3f8" stroke="#cfdbe7" strokeWidth="1" /></>
        : <path d="M-15 -242 L0 -218 L15 -242 Z" fill={skin} />}
      {steth && <g><path d="M-14 -240 C-18 -206 -9 -194 0 -194 C9 -194 18 -206 14 -240" fill="none" stroke="#2b3a4d" strokeWidth="3.4" strokeLinecap="round" /><circle cx="0" cy="-191" r="6" fill="#9fb2c4" stroke="#2b3a4d" strokeWidth="2" /></g>}
      {coat && <rect x="17" y="-206" width="15" height="9" rx="2" fill="#dcebfa" stroke="#9fb7cf" strokeWidth=".8" />}
      {pose === 'clipboard' && <g transform="rotate(-8 -22 -184)"><rect x="-38" y="-212" width="34" height="46" rx="4" fill="#fff" stroke="#9fb7cf" strokeWidth="1.5" /><rect x="-28" y="-216" width="14" height="8" rx="2" fill="#0f9d8a" /><path d="M-32 -198h22M-32 -190h22M-32 -182h14" stroke="#b9c9d9" strokeWidth="2.4" strokeLinecap="round" /></g>}
      {hand(lh[0], lh[1])}{hand(rh[0], rh[1])}
      <ellipse cx="-22" cy="-274" rx="3.4" ry="5" fill={skin} /><ellipse cx="22" cy="-274" rx="3.4" ry="5" fill={skin} />
      <ellipse cx="0" cy="-274" rx="21" ry="25" fill={skin} />
      {hairStyle === 'short' && <path d="M-22 -277 C-24 -303 -6 -304 2 -304 C18 -304 25 -294 22 -275 C19 -289 10 -293 0 -293 C-11 -293 -19 -288 -22 -277Z" fill={hair} />}
      {hairStyle === 'crop' && <path d="M-22 -279 C-22 -299 -8 -303 2 -303 C16 -303 24 -295 22 -277 C17 -287 6 -291 -4 -290 C-13 -289 -19 -285 -22 -279Z" fill={hair} />}
      {hairStyle === 'bun' && <g><circle cx="0" cy="-312" r="11" fill={hair} /><path d="M-23 -274 C-26 -303 -6 -306 2 -306 C19 -306 27 -294 23 -273 C19 -290 10 -295 0 -295 C-12 -295 -20 -289 -23 -274Z" fill={hair} /></g>}
      {hairStyle === 'long' && <path d="M-23 -272 C-27 -303 -6 -306 3 -306 C20 -306 28 -294 24 -262 C22 -282 12 -294 -2 -294 C-14 -294 -20 -286 -23 -272Z" fill={hair} />}
      <circle cx="-8" cy="-274" r="2.1" fill="#1c2430" /><circle cx="8" cy="-274" r="2.1" fill="#1c2430" />
      {glasses && <g fill="none" stroke="#1c2430" strokeWidth="1.6"><circle cx="-8" cy="-274" r="7.6" /><circle cx="8" cy="-274" r="7.6" /><path d="M-0.4 -274h.8" /></g>}
      <path d="M-6.500 -261 Q0 -255 6.500 -261" fill="none" stroke="#7a3b2e" strokeWidth="1.8" strokeLinecap="round" />
      {pose === 'headset' && <g fill="none" stroke="#2b3a4d" strokeWidth="3.400" strokeLinecap="round"><path d="M-23 -278 C-25 -312 25 -312 23 -278" /><rect x="-28" y="-282" width="8" height="16" rx="3" fill="#2b3a4d" /><path d="M-22 -262 C-18 -248 -10 -250 -6 -252" /></g>}
    </g>
  )
}
const Shadow = ({ x, y, w = 70 }: { x: number; y: number; w?: number }) => <ellipse cx={x} cy={y + 2} rx={w} ry="7" fill="#0a2a4f" opacity=".14" />
const Leaf = ({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}><path d="M0 0C-6-30-22-50-40-60 -30-28-20-10 0 0Z" fill="#4aa87d" /><path d="M0 0C4-36 18-62 40-76 34-40 20-14 0 0Z" fill="#2f8a64" /><path d="M0 0C-2-24-8-44-8-64 6-46 8-22 0 0Z" fill="#6cc79a" /></g>
)

/* Home hero: a care team in front of a hospital. */
export function HeroArt({ className = '' }: { className?: string }) {
  const id = useId()
  return (
    <svg viewBox="0 0 640 520" className={className} role="img" aria-label="Illustration of two doctors and a nurse standing in front of a hospital building">
      <defs><linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dcebfa" /><stop offset="1" stopColor="#c5dcf2" /></linearGradient></defs>
      <circle cx="330" cy="268" r="240" fill="var(--brand-soft)" />
      <circle cx="548" cy="118" r="54" fill="var(--accent-soft)" /><circle cx="96" cy="330" r="34" fill="var(--accent-soft)" />
      {/* hospital */}
      <g>
        <rect x="150" y="178" width="340" height="292" rx="6" fill={`url(#${id}w)`} /><rect x="250" y="70" width="140" height="400" rx="6" fill="#a9c8e6" />
        <rect x="284" y="84" width="72" height="44" rx="8" fill="#0f4380" /><path d="M320 92v28M306 106h28" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
        {Array.from({ length: 5 }, (_, j) => Array.from({ length: 4 }, (_, i) => <rect key={`l${i}${j}`} x={164 + i * 22} y={200 + j * 50} width="14" height="26" rx="3" fill="#f5faff" opacity=".9" />))}
        {Array.from({ length: 5 }, (_, j) => Array.from({ length: 4 }, (_, i) => <rect key={`r${i}${j}`} x={402 + i * 22} y={200 + j * 50} width="14" height="26" rx="3" fill="#f5faff" opacity=".9" />))}
        {Array.from({ length: 8 }, (_, j) => Array.from({ length: 3 }, (_, i) => <rect key={`c${i}${j}`} x={268 + i * 38} y={146 + j * 40} width="20" height="22" rx="3" fill="#eef6fd" />))}
        <path d="M296 470v-46a24 24 0 0 1 48 0v46z" fill="#0f9d8a" opacity=".85" />
      </g>
      <rect x="40" y="468" width="560" height="14" rx="7" fill="#b9dcc8" /><rect x="40" y="476" width="560" height="6" rx="3" fill="#8fc6a6" />
      <Leaf x={70} y={470} s={1.1} /><Leaf x={84} y={470} s={.8} flip /><Leaf x={580} y={470} s={1.2} flip /><Leaf x={566} y={470} s={.8} />
      <Shadow x={205} y={470} /><Shadow x={330} y={470} w={76} /><Shadow x={458} y={470} />
      <g transform="translate(205 470)"><Figure skin="#c68b62" hair="#1d1b1f" hairStyle="bun" top="#0f9d8a" pants="#2b4a6b" pose="clipboard" steth /></g>
      <g transform="translate(458 470) scale(.97)"><Figure skin="#8a5a3b" hair="#101826" hairStyle="long" top="#4f9fe0" pants="#2f6aa8" coat={false} pose="wave" /></g>
      <g transform="translate(330 470) scale(1.07)"><Figure skin="#e2b48c" hair="#33261d" hairStyle="crop" top="#0b63ae" pants="#1f3a5c" pose="pocket" glasses steth /></g>
      {/* floating badges */}
      <g style={{ filter: 'drop-shadow(0 8px 14px rgba(10,42,79,.18))' }}><circle cx="118" cy="190" r="28" fill="#fff" /><path d="M118 176v28M104 190h28" stroke="#0f9d8a" strokeWidth="7" strokeLinecap="round" /></g>
      <g style={{ filter: 'drop-shadow(0 8px 14px rgba(10,42,79,.18))' }}><circle cx="546" cy="232" r="26" fill="#fff" /><path d="M531 234h9l5-13 7 26 5-13h9" fill="none" stroke="#0b63ae" strokeWidth="3.600" strokeLinecap="round" strokeLinejoin="round" /></g>
      <g fill="none" stroke="#0b63ae" strokeWidth="3" strokeLinecap="round" opacity=".45"><path d="M200 100v14M193 107h14" /><path d="M470 84v12M464 90h12" /></g>
      <circle cx="160" cy="120" r="5" fill="#e2a33a" /><circle cx="590" cy="330" r="4" fill="#0f9d8a" opacity=".6" />
    </svg>
  )
}

/* A coordinator with a headset and chat bubbles, for help panels. */
export function SupportArt({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 320" className={className} aria-hidden="true" focusable="false">
      <circle cx="170" cy="170" r="140" fill="#ffffff" opacity=".1" />
      <g style={{ filter: 'drop-shadow(0 8px 14px rgba(0,0,0,.18))' }}>
        <rect x="214" y="54" width="132" height="58" rx="16" fill="#fff" /><path d="M226 112l-4 16 20-16z" fill="#fff" />
        <path d="M230 76h84M230 92h56" stroke="#b7cde4" strokeWidth="6" strokeLinecap="round" />
        <rect x="14" y="116" width="120" height="50" rx="16" fill="#0f9d8a" /><path d="M118 166l4 14-18-14z" fill="#0f9d8a" />
        <path d="M30 138h70M30 152h44" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".9" />
      </g>
      <g transform="translate(176 316) scale(.92)"><Shadow x={0} y={0} w={64} /><Figure skin="#d9a47c" hair="#2a1d16" hairStyle="long" top="#4f9fe0" pants="#1f3a5c" coat={false} pose="headset" /></g>
      <g transform="translate(300 220)"><rect x="-26" y="-22" width="52" height="46" rx="10" fill="#fff" /><rect x="-26" y="-22" width="52" height="14" rx="8" fill="#e2a33a" /><path d="M-14 4h6M-3 4h6M8 4h6M-14 14h6M-3 14h6" stroke="#0a2a4f" strokeWidth="3.400" strokeLinecap="round" /></g>
    </svg>
  )
}

/* Hospital elevation for cards: bright sky, lit windows, a little greenery. */
const SKY = [['#d6e9fa', '#f2f8fe'], ['#d8f0ea', '#f2faf8'], ['#dfe8f7', '#f4f7fd'], ['#fbe9cf', '#fff6ea']]
export function HospitalBanner({ seed, className = '' }: { seed: string; className?: string }) {
  const h = hash(seed), v = h % 3, [s1, s2] = pick(SKY, h, 4), id = useId()
  const wall = '#0f4380', wall2 = '#0a2a4f', pane = '#cfe7fa'
  const win = (x: number, y: number, c: number, r: number, w = 8, g = 7) =>
    Array.from({ length: r }, (_, j) => Array.from({ length: c }, (_, i) => <rect key={`${i}-${j}`} x={x + i * (w + g)} y={y + j * (w + g + 3)} width={w} height={w + 4} rx="2" fill={pane} opacity=".95" />))
  return (
    <svg viewBox="0 0 400 130" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true" focusable="false">
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={s1} /><stop offset="1" stopColor={s2} /></linearGradient></defs>
      <rect width="400" height="130" fill={`url(#${id})`} />
      <g fill="#fff" opacity=".85"><ellipse cx="84" cy="30" rx="30" ry="8" /><ellipse cx="106" cy="24" rx="20" ry="7" /><ellipse cx="312" cy="38" rx="26" ry="7" /></g>
      <g fill="#9fbcd8" opacity=".5"><rect x="12" y="70" width="44" height="60" /><rect x="344" y="62" width="44" height="68" /><rect x="296" y="88" width="36" height="42" /></g>
      {v === 0 && <g>
        <rect x="112" y="46" width="176" height="84" fill={wall} /><rect x="166" y="16" width="68" height="114" fill={wall2} />
        <rect x="186" y="24" width="28" height="20" rx="5" fill="#0f9d8a" /><path d="M200 27v14M193 34h14" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />
        {win(120, 58, 4, 3)}{win(246, 58, 4, 3)}{win(176, 54, 3, 4, 9, 6)}
        <path d="M188 130v-24a12 12 0 0 1 24 0v24z" fill="#0f9d8a" />
      </g>}
      {v === 1 && <g>
        <rect x="86" y="62" width="112" height="68" fill={wall} /><rect x="198" y="28" width="116" height="102" fill={wall2} />
        {win(94, 72, 5, 3)}{win(208, 40, 6, 4)}
        <path d="M240 130v-22a11 11 0 0 1 22 0v22z" fill="#0f9d8a" />
        <rect x="256" y="8" width="30" height="20" rx="5" fill="#fff" /><path d="M271 12v12M265 18h12" stroke="#d64550" strokeWidth="3.4" strokeLinecap="round" />
      </g>}
      {v === 2 && <g>
        <rect x="74" y="66" width="252" height="64" fill={wall} /><rect x="64" y="60" width="272" height="9" rx="2" fill={wall2} />
        {win(88, 78, 12, 2, 9, 8)}
        <path d="M182 130v-30a18 18 0 0 1 36 0v30z" fill="#0f9d8a" />
        <circle cx="200" cy="42" r="15" fill="#fff" /><path d="M200 34v16M192 42h16" stroke="#0f9d8a" strokeWidth="3.6" strokeLinecap="round" />
      </g>}
      <g><rect x="44" y="98" width="4" height="32" fill="#6b4f3a" /><circle cx="46" cy="92" r="15" fill="#3f9b6d" /><circle cx="38" cy="98" r="9" fill="#4aa87d" /><rect x="350" y="102" width="4" height="28" fill="#6b4f3a" /><circle cx="352" cy="96" r="13" fill="#4aa87d" /></g>
      <rect y="122" width="400" height="8" fill="#b9dcc8" /><rect y="127" width="400" height="3" fill="#8fc6a6" />
    </svg>
  )
}

/* Fine pattern for blue page headers: concentric arcs and one pulse line. */
export function PatternBand({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 520 260" className={className} aria-hidden="true" focusable="false" preserveAspectRatio="xMaxYMid slice">
      <g fill="none" stroke="#fff" strokeOpacity=".1" strokeWidth="1.2"><circle cx="420" cy="130" r="50" /><circle cx="420" cy="130" r="100" /><circle cx="420" cy="130" r="150" /><circle cx="420" cy="130" r="200" /></g>
      <path d="M300 150h46l10-22 16 52 12-38 8 8h52" fill="none" stroke="#5fd3c2" strokeOpacity=".6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/* Globe with one route, for the international care section. */
export function GlobeArt({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 320" className={className} aria-hidden="true" focusable="false">
      <g fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.2"><circle cx="160" cy="160" r="128" /><ellipse cx="160" cy="160" rx="56" ry="128" /><ellipse cx="160" cy="160" rx="100" ry="128" /><path d="M32 160h256M44 104h232M44 216h232" /></g>
      <path d="M92 190 C130 80 220 70 250 120" fill="none" stroke="#e2a33a" strokeWidth="1.8" strokeDasharray="2 7" strokeLinecap="round" />
      <circle cx="92" cy="190" r="6" fill="#5fd3c2" /><circle cx="250" cy="120" r="6" fill="#e2a33a" />
    </svg>
  )
}

export const DEPT_TINT: [string, string][] = [['#e2eefa', '#0b63ae'], ['#dcf3ef', '#0d7f70'], ['#fdeadb', '#b45f17'], ['#eee6f8', '#6a49a8'], ['#fbe3e6', '#b53a4b'], ['#e0f1f7', '#18728f']]
export function DeptBadge({ id, children, size = 52 }: { id: string; children: ReactNode; size?: number }) {
  const [bg, fg] = pick(DEPT_TINT, hash(id))
  return <span className="grid place-items-center rounded-full shrink-0" style={{ width: size, height: size, background: bg, color: fg }}>{children}</span>
}
