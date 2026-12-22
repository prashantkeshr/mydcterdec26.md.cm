import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Info } from 'lucide-react'
import { ErrorState, Loading, NotFound, PageHeader } from '@/components/ui'
import ContactSection from '@/components/ContactSection'
import { loadArticles } from '@/lib/data'
import { useAsync } from '@/lib/hooks'
import { breadcrumbLd, useSeo } from '@/lib/seo'
import { fmtDate } from '@/lib/format'
import { SITE } from '@/config/site'

export function HealthLibraryPage() {
  useSeo({ title: 'Health Knowledge Centre', description: 'Guides on choosing doctors and hospitals, specialties, international healthcare and general health information.', path: '/health-library/' })
  const a = useAsync(loadArticles, []); const [cat, setCat] = useState('')
  if (a.loading) return <Loading />
  if (a.error || !a.data) return <ErrorState message={a.error ?? ''} />
  const cats = [...new Set(a.data.map((x) => x.category))]
  const list = a.data.filter((x) => !cat || x.category === cat)
  return (
    <>
      <PageHeader title="Health Knowledge Centre" intro="Educational guides to help you choose doctors and hospitals and understand your options. They do not diagnose or recommend treatment." crumbs={[{ name: 'Home', to: '/' }, { name: 'Health Knowledge Centre' }]} />
      <div className="container-x py-10">
        <div className="flex flex-wrap gap-2 mb-8" role="group" aria-label="Category">
          {['', ...cats].map((c) => <button key={c} aria-pressed={cat === c} onClick={() => setCat(c)} className={`chip cursor-pointer ${cat === c ? '!bg-brand !text-on-brand !border-brand' : 'hover:border-brand'}`}>{c || 'All topics'}</button>)}</div>
        <ul className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">{list.map((x) => (
          <li key={x.id}><Link to={`/health-library/${x.slug}/`} className="card card-link p-6 block h-full"><p className="text-sm font-semibold text-brand">{x.category}</p><h2 className="text-xl mt-2">{x.title}</h2><p className="text-sm text-muted mt-2">{x.summary}</p><p className="text-xs text-muted mt-4">{x.readMinutes} min read</p></Link></li>))}</ul>
      </div>
      <ContactSection />
    </>
  )
}
export function ArticlePage() {
  const { slug = '' } = useParams(); const a = useAsync(loadArticles, [])
  const art = a.data?.find((x) => x.slug === slug)
  useSeo({ title: art?.title ?? 'Article', description: art?.summary ?? 'Article', path: `/health-library/${slug}/`, noindex: !art && !a.loading,
    jsonLd: art ? [{ '@context': 'https://schema.org', '@type': 'Article', headline: art.title, description: art.summary, datePublished: art.publishedAt }, breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Health Knowledge Centre', path: '/health-library/' }, { name: art.title, path: `/health-library/${slug}/` }])] : [] })
  if (a.loading) return <Loading />
  if (!art) return <NotFound what="article" />
  return (
    <>
      <PageHeader title={art.title} intro={art.summary} crumbs={[{ name: 'Home', to: '/' }, { name: 'Health Knowledge Centre', to: '/health-library/' }, { name: art.title }]} />
      <article className="container-x py-10 grid lg:grid-cols-[1fr_16rem] gap-10">
        <div className="prose-x">
          <p className="card p-4 flex gap-3 text-sm bg-warn-bg text-warn-fg !border-transparent max-w-[68ch]"><Info size={18} className="shrink-0 mt-0.5" aria-hidden="true" />{art.reviewStatus === 'clinically-reviewed' ? 'Clinically reviewed.' : 'Editorial draft: this article has not yet had a clinical review. It is general information, not medical advice.'}</p>
          {art.sections.map((s) => <section key={s.heading}><h2>{s.heading}</h2>{s.body.map((p) => <p key={p}>{p}</p>)}</section>)}
          <p className="hint max-w-[68ch] mt-8">{SITE.disclaimer}</p>
        </div>
        <aside className="text-sm text-muted self-start"><p>{art.category}</p><p>{art.readMinutes} min read</p><p>Published {fmtDate(art.publishedAt)}</p><Link to="/appointment/" className="btn btn-primary mt-5 w-full">Request appointment</Link></aside>
      </article>
      <ContactSection />
    </>
  )
}
