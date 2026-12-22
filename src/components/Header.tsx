import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { CalendarCheck, Menu, Search, X } from 'lucide-react'
import { NAV, SITE } from '@/config/site'
import ThemeToggle from './ThemeToggle'

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className={`flex items-center gap-2 font-display text-2xl ${light ? 'text-white' : 'text-fg'}`} aria-label={`${SITE.name} home`}>
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="6" fill="#0b2545" /><path d="M16 7v18M7 16h18" stroke="#2dd4bf" strokeWidth="3.2" strokeLinecap="round" /></svg>
      <span>{SITE.name}</span>
    </Link>
  )
}

export default function Header() {
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  useEffect(() => setOpen(false), [loc.pathname])
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : '' }, [open])
  const link = ({ isActive }: { isActive: boolean }) => `px-2.5 py-2 text-[0.9rem] font-medium whitespace-nowrap rounded-sm hover:text-brand ${isActive ? 'text-brand' : 'text-fg'}`
  return (
    <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur border-b border-line">
      <div className="container-x flex items-center justify-between h-16 gap-3">
        <Logo />
        <nav aria-label="Primary" className="hidden 2xl:flex items-center">
          {NAV.slice(1).map((n) => <NavLink key={n.to} to={n.to} className={link} end={n.to === '/'}>{n.label}</NavLink>)}
        </nav>
        <div className="hidden lg:flex items-center gap-2 2xl:hidden">
          {NAV.slice(1, 6).map((n) => <NavLink key={n.to} to={n.to} className={link}>{n.label}</NavLink>)}
        </div>
        <div className="flex items-center gap-1.5 text-fg">
          <Link to="/doctors/" className="btn btn-outline hidden sm:inline-flex !py-2"><Search size={16} aria-hidden="true" />Find a Doctor</Link>
          <Link to="/appointment/" className="btn btn-primary hidden md:inline-flex !py-2"><CalendarCheck size={16} aria-hidden="true" />Request Appointment</Link>
          <ThemeToggle />
          <button className="p-2 2xl:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? 'Close menu' : 'Open menu'}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="2xl:hidden fixed inset-x-0 top-16 bottom-0 bg-surface overflow-y-auto border-t border-line">
          <ul className="container-x py-4">
            {NAV.map((n) => (
              <li key={n.to} className="border-b border-line"><NavLink to={n.to} end={n.to === '/'} className={({ isActive }) => `block py-3.5 font-medium ${isActive ? 'text-brand' : ''}`}>{n.label}</NavLink></li>
            ))}
            <li className="pt-5 grid gap-3">
              <Link to="/doctors/" className="btn btn-outline"><Search size={16} />Find a Doctor</Link>
              <Link to="/appointment/" className="btn btn-primary"><CalendarCheck size={16} />Request Appointment</Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  )
}
