import { Link } from 'react-router-dom'
import type { City } from '@/types/schemas'

const W = 720, H = 300
const px = (lng: number) => ((lng + 180) / 360) * W
const py = (lat: number) => ((82 - lat) / 142) * H

/** Dot-and-graticule world plot of directory cities. Pure SVG: swap for a real map library later. */
export default function CityMap({ cities, counts, decorative = false, className = '' }: { cities: City[]; counts?: Record<string, number>; decorative?: boolean; className?: string }) {
  const lng = [-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150], lat = [60, 40, 20, 0, -20, -40]
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} preserveAspectRatio="xMidYMid slice" role={decorative ? undefined : 'img'} aria-hidden={decorative || undefined} aria-label={decorative ? undefined : 'Map of cities in the directory'}>
      <g stroke="currentColor" strokeOpacity=".16" strokeWidth=".6" fill="none">
        {lng.map((l) => <path key={l} d={`M${px(l)} 0 Q${px(l) + (l > 0 ? 18 : -18) * 0} ${H / 2} ${px(l)} ${H}`} />)}
        {lat.map((l) => <path key={l} d={`M0 ${py(l)} H${W}`} />)}
      </g>
      {cities.map((c) => {
        const n = counts?.[c.id]
        const dot = <g><circle cx={px(c.lng)} cy={py(c.lat)} r={decorative ? 3 : 4.5} fill="#2dd4bf" /><circle cx={px(c.lng)} cy={py(c.lat)} r={decorative ? 8 : 10} fill="none" stroke="#2dd4bf" strokeOpacity=".4" />
          {!decorative && <text x={px(c.lng) + 12} y={py(c.lat) + 4} fontSize="11" fill="currentColor">{c.name}{n != null ? ` (${n})` : ''}</text>}</g>
        return decorative ? <g key={c.id}>{dot}</g> : <Link key={c.id} to={`/doctors/?city=${c.id}`}><title>{c.name}</title>{dot}</Link>
      })}
    </svg>
  )
}
