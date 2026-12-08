import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, Clock } from 'lucide-react';
import { articles, getArticle } from '../content/articles';

function setMeta(name: string, content: string, attr: 'name' | 'property' = 'name') {
  let tag = document.querySelector(`meta[${attr}="${name}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, name);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function sessionId() {
  const key = 'oxblood_session_id';
  let value = localStorage.getItem(key);
  if (!value) {
    value = crypto.randomUUID();
    localStorage.setItem(key, value);
  }
  return value;
}

function inline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) =>
    p.startsWith('**') && p.endsWith('**') ? (
      <strong key={i} className="font-semibold text-[#F8F2E7]">{p.slice(2, -2)}</strong>
    ) : (
      <React.Fragment key={i}>{p}</React.Fragment>
    )
  );
}

function Prose({ body }: { body: string }) {
  const blocks = body.split('\n\n');
  const out: React.ReactNode[] = [];

  blocks.forEach((block, i) => {
    const lines = block.split('\n');

    if (block.startsWith('## ')) {
      out.push(
        <h2 key={i} className="font-headline mt-14 mb-5 text-3xl leading-tight text-[#F8F2E7] sm:text-4xl">
          {block.slice(3)}
        </h2>
      );
      return;
    }

    if (block.startsWith('### ')) {
      out.push(
        <h3 key={i} className="font-display mt-10 mb-3 text-sm uppercase tracking-[.2em] text-[#C6A15B]">
          {block.slice(4)}
        </h3>
      );
      return;
    }

    if (block.startsWith('> ')) {
      out.push(
        <blockquote key={i} className="my-10 border-l-2 border-[#6E1423] bg-[rgba(237,228,208,.03)] py-5 pl-6 pr-4">
          <p className="font-headline text-xl italic leading-relaxed text-[#EDE4D0] sm:text-2xl">
            {inline(block.slice(2))}
          </p>
        </blockquote>
      );
      return;
    }

    if (block.startsWith('|')) {
      const rows = lines.filter((l) => !/^\|[\s:-]+\|$/.test(l.replace(/-/g, '-')));
      const cells = rows.map((r) => r.split('|').slice(1, -1).map((c) => c.trim()));
      const [head, ...rest] = cells.filter((r) => !r.every((c) => /^:?-+:?$/.test(c)));
      out.push(
        <div key={i} className="my-10 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr>
                {head.map((h) => (
                  <th key={h} className="border-b border-[rgba(198,161,91,.35)] px-3 py-3 text-[11px] uppercase tracking-[.16em] text-[#C6A15B]">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rest.map((r, ri) => (
                <tr key={ri}>
                  {r.map((c, ci) => (
                    <td key={ci} className="border-b border-[rgba(198,161,91,.14)] px-3 py-3 align-top text-[#C9BDA7]">
                      {inline(c)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      return;
    }

    if (lines.every((l) => l.startsWith('- '))) {
      out.push(
        <ul key={i} className="my-7 space-y-3">
          {lines.map((l, li) => (
            <li key={li} className="flex gap-3 text-[15px] leading-8 text-[#C9BDA7]">
              <span className="mt-[14px] h-px w-4 shrink-0 bg-[#C6A15B]" />
              <span>{inline(l.slice(2))}</span>
            </li>
          ))}
        </ul>
      );
      return;
    }

    if (lines.every((l) => /^\d+\.\s/.test(l))) {
      out.push(
        <ol key={i} className="my-7 space-y-3">
          {lines.map((l, li) => (
            <li key={li} className="flex gap-4 text-[15px] leading-8 text-[#C9BDA7]">
              <span className="font-display mt-1 text-sm text-[#C6A15B]">{String(li + 1).padStart(2, '0')}</span>
              <span>{inline(l.replace(/^\d+\.\s/, ''))}</span>
            </li>
          ))}
        </ol>
      );
      return;
    }

    out.push(
      <p key={i} className="my-6 text-[16px] leading-9 text-[#C9BDA7] sm:text-[17px]">
        {inline(block)}
      </p>
    );
  });

  return <>{out}</>;
}

function ArticleForm({ slug }: { slug: string }) {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes('@')) { setState('error'); setError('Enter a valid email address.'); return; }
    if (!consent) { setState('error'); setError('Tick the consent box first.'); return; }
    try {
      setState('sending');
      const r = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          market: 'US',
          source: `article_${slug}`,
          consent: true,
          sessionId: sessionId()
        })
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || 'Failed.');
      setState('done');
    } catch (err) {
      setState('error');
      setError(err instanceof Error ? err.message : 'Something failed.');
    }
  }

  if (state === 'done') {
    return (
      <div className="card p-6 text-center">
        <Check className="mx-auto mb-3 text-[#C6A15B]" />
        <div className="font-display text-sm uppercase tracking-[.2em] text-[#EDE4D0]">One more step</div>
        <p className="mt-3 text-sm leading-6 text-[#A99C86]">
          Check your inbox and confirm. The letters begin after that.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card space-y-3 p-6">
      <div className="font-display text-sm uppercase tracking-[.2em] text-[#C6A15B]">The Sunday Dispatch</div>
      <p className="text-sm leading-7 text-[#A99C86]">
        One letter a week on dark dressing, the pieces worth the money, and the hour The Oxblood Code opens at $27.
      </p>
      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" />
      <label className="flex items-start gap-3 text-xs leading-5 text-[#A99C86]">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#6E1423]" style={{ width: '1rem', minHeight: 0 }} />
        <span>Yes, send me The Sunday Dispatch. Unsubscribe in one click.</span>
      </label>
      {state === 'error' && <div className="text-sm text-[#C6A15B]">{error}</div>}
      <button className="btn w-full" disabled={state === 'sending'}>
        {state === 'sending' ? 'Sending...' : 'Join the dispatch'}
      </button>
    </form>
  );
}

export default function ArticlePage({ slug }: { slug: string }) {
  const article = getArticle(slug);

  useEffect(() => {
    if (!article) return;
    document.title = article.metaTitle;
    setMeta('description', article.metaDescription);
    setMeta('og:title', article.title, 'property');
    setMeta('og:description', article.metaDescription, 'property');
    setMeta('og:image', article.hero, 'property');
    setMeta('og:type', 'article', 'property');

    const link = (document.querySelector('link[rel="canonical"]') as HTMLLinkElement) || document.createElement('link');
    link.rel = 'canonical';
    link.href = `${location.origin}/journal/${article.slug}`;
    document.head.appendChild(link);

    const ld = document.createElement('script');
    ld.type = 'application/ld+json';
    ld.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: article.title,
      description: article.metaDescription,
      image: article.hero,
      datePublished: article.published,
      author: { '@type': 'Organization', name: 'The Oxblood Edit' },
      publisher: { '@type': 'Organization', name: 'The Oxblood Edit' }
    });
    document.head.appendChild(ld);

    try {
      navigator.sendBeacon?.(
        '/api/event',
        new Blob([JSON.stringify({ type: 'article_view', sessionId: sessionId(), path: location.pathname, meta: { slug } })], { type: 'application/json' })
      );
    } catch {}

    window.scrollTo(0, 0);
    return () => { ld.remove(); };
  }, [article, slug]);

  if (!article) {
    return (
      <div className="grain min-h-screen px-6 pt-40 text-center">
        <h1 className="font-headline text-4xl text-[#F8F2E7]">This page is not in the archive.</h1>
        <a href="/" className="btn mt-8 inline-flex">Return to the desk</a>
      </div>
    );
  }

  const others = articles.filter((a) => a.slug !== article.slug);

  return (
    <div className="grain min-h-screen">
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-[rgba(198,161,91,.16)] bg-[rgba(11,10,8,.86)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <a href="/" className="text-left">
            <div className="font-display text-sm tracking-[.28em] text-[#EDE4D0]">THE OXBLOOD EDIT</div>
            <div className="text-[10px] uppercase tracking-[.25em] text-[#C6A15B]">True elegance does not shout</div>
          </a>
          <a href="/#dispatch" className="btn !min-h-0 !w-auto !px-4 !py-3">Join</a>
        </div>
      </header>

      <section className="article-hero">
        <img src={article.hero} alt={article.heroAlt} className="article-hero-img" />
        <div className="article-hero-wash" />
        <div className="article-hero-inner">
          <div className="mb-6 flex flex-wrap items-center justify-center gap-4 text-[10px] uppercase tracking-[.3em] text-[#C6A15B]">
            <span>{article.section}</span>
            <span className="h-px w-10 bg-[rgba(198,161,91,.5)]" />
            <span>{article.tag}</span>
            <span className="inline-flex items-center gap-1 text-[#A99C86]"><Clock size={12} /> {article.readMinutes} min</span>
          </div>
          <h1 className="font-headline mx-auto max-w-4xl text-[2.6rem] leading-[1.02] tracking-[-.025em] text-[#F8F2E7] sm:text-6xl lg:text-7xl">
            {article.title}
          </h1>
          <p className="mx-auto mt-7 max-w-2xl font-headline text-lg italic leading-relaxed text-[#D8CCB7] sm:text-2xl">
            {article.dek}
          </p>
          <div className="mt-9 inline-flex items-center gap-3 border border-[rgba(198,161,91,.35)] bg-[rgba(11,10,8,.5)] px-5 py-3 text-[10px] uppercase tracking-[.26em] text-[#C6A15B] backdrop-blur-sm">
            {article.kicker}
          </div>
        </div>
        <div className="article-hero-cue" aria-hidden="true"><span /></div>
      </section>

      <main className="mx-auto max-w-[44rem] px-5 pb-24 pt-16 sm:px-6 sm:pt-20">
        <a href="/#journal" className="mb-8 inline-flex items-center gap-2 text-[11px] uppercase tracking-[.22em] text-[#A99C86] transition hover:text-[#EDE4D0]">
          <ArrowLeft size={14} /> The Journal
        </a>

        <article className="prose-oxblood"><Prose body={article.body} /></article>


        <div className="premium-rule my-14" />

        <ArticleForm slug={article.slug} />

        <div className="mt-16">
          <div className="mb-6 font-display text-xs uppercase tracking-[.24em] text-[#C6A15B]">Read next</div>
          <div className="grid gap-5 sm:grid-cols-2">
            {others.map((a) => (
              <a key={a.slug} href={`/journal/${a.slug}`} className="card group block overflow-hidden">
                <div className="relative h-56 overflow-hidden">
                  <img src={a.heroPortrait} alt={a.heroAlt} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.06]" style={{ filter: 'grayscale(.35) contrast(1.08) brightness(.82)' }} />
                  <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(110,20,35,.18), rgba(11,10,8,.85))' }} />
                </div>
                <div className="p-5">
                  <div className="mb-2 text-[10px] uppercase tracking-[.22em] text-[#C6A15B]">{a.section}</div>
                  <h3 className="font-headline text-xl leading-tight text-[#EDE4D0]">{a.title}</h3>
                </div>
              </a>
            ))}
          </div>
        </div>
      </main>

      <footer className="border-t border-[rgba(198,161,91,.16)] py-10 text-center text-xs text-[#A99C86]">
        The Oxblood Edit · True elegance does not shout.
      </footer>
    </div>
  );
}
