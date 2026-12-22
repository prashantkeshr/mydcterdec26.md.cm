import { Suspense, useEffect } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { GitCompareArrows, X } from 'lucide-react'
import Header from './Header'
import Footer from './Footer'
import { ErrorState, Loading } from './ui'
import { useApp } from '@/context/AppContext'
import { SITE } from '@/config/site'

export default function Layout() {
  const { tax, taxError, compare, clearCompare } = useApp()
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return (
    <div className="min-h-screen flex flex-col">
      <a href="#main" className="skip-link">Skip to content</a>
      <div className="bg-warn-bg text-warn-fg text-sm"><p className="container-x py-1.5">{SITE.demoNotice}</p></div>
      <Header />
      <main id="main" className="flex-1" tabIndex={-1}>
        {taxError ? <ErrorState message={taxError} action={<button className="btn btn-primary" onClick={() => location.reload()}>Reload</button>} />
          : !tax ? <Loading label="Loading directory" />
          : <Suspense fallback={<Loading />}><Outlet /></Suspense>}
      </main>
      {compare.length > 0 && pathname !== '/compare/' && (
        <div className="fixed bottom-4 inset-x-4 z-30 sm:left-auto sm:right-6 sm:w-96">
          <div className="card p-3 flex items-center gap-3 border-brand shadow-lg" role="region" aria-label="Doctor comparison">
            <GitCompareArrows size={20} className="text-brand shrink-0" aria-hidden="true" />
            <p className="text-sm flex-1">{compare.length} of {SITE.compareMax} doctors selected</p>
            <Link to="/compare/" className="btn btn-primary !py-1.5 !px-3 text-sm">Compare</Link>
            <button onClick={clearCompare} className="p-1.5 text-muted hover:text-fg" aria-label="Clear comparison"><X size={16} /></button>
          </div>
        </div>
      )}
      <Footer />
    </div>
  )
}
