import Link from 'next/link';
import type { Metadata } from 'next';
import { articles } from '@/lib/data';
import { seoTitle } from '@/lib/site';
import EmptyState from '@/components/EmptyState';

export const metadata: Metadata = {
  title: seoTitle('Articles'),
  description: 'In-depth, research-backed articles on monetary policy, markets and trading strategy from the ISFT research desk.',
  alternates: { canonical: '/articles' },
};

export default function ArticlesPage() {
  const [lead, ...rest] = articles;
  const categories = Array.from(new Set(articles.map((a) => a.category)));

  return (
    <div className="arts">
      <header className="arts-head">
        <div className="container">
          <nav aria-label="Breadcrumb" className="arts-crumbs">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span>Articles</span>
          </nav>
          <div className="arts-head__row">
            <div>
              <p className="arts-eyebrow">In-depth research</p>
              <h1 className="arts-title">Articles</h1>
              <p className="arts-sub">
                Deep dives into monetary policy and markets, and what they mean for your money and your trading strategy.
              </p>
            </div>
            {articles.length > 0 && (
              <dl className="arts-stats">
                <div><dt>Articles</dt><dd>{articles.length}</dd></div>
                <div><dt>Topics</dt><dd>{categories.length}</dd></div>
              </dl>
            )}
          </div>
        </div>
      </header>

      <div className="container arts-main">
        {!lead ? (
          <EmptyState
            sectionName="Articles"
            title="We are gathering interesting and latest info for you"
            description="Our research desk is writing new articles. Meanwhile, explore our latest published blogs."
            actionText="Read The Hedge Front Blogs →"
            actionHref="/blogs"
          />
        ) : (
          <>
            <Link href={`/articles/${lead.slug}`} className="arts-lead">
              <div className="arts-lead__label">Latest article</div>
              <span className="arts-kicker">{lead.category}</span>
              <h2>{lead.title}</h2>
              <p>{lead.subtitle ?? lead.excerpt}</p>
              <div className="arts-lead__foot">
                <span className="arts-meta">
                  {lead.author.name} · {lead.date}{lead.readTime ? ` · ${lead.readTime}` : ''}
                </span>
                <span className="arts-cta">Read article <span aria-hidden="true">→</span></span>
              </div>
              {lead.tags.length > 0 && (
                <ul className="arts-lead__tags" aria-label="Topics">
                  {lead.tags.slice(0, 5).map((t) => <li key={t}>{t}</li>)}
                </ul>
              )}
            </Link>

            {rest.length > 0 && (
              <section aria-labelledby="arts-more" className="arts-more">
                <h2 id="arts-more" className="arts-section-title">All articles</h2>
                <ol className="arts-list">
                  {rest.map((a) => (
                    <li key={a.id}>
                      <Link href={`/articles/${a.slug}`} className="arts-row">
                        <time className="arts-row__date">{a.date}</time>
                        <div>
                          <span className="arts-row__cat">{a.category}</span>
                          <h3>{a.title}</h3>
                          <p>{a.excerpt}</p>
                        </div>
                        <span className="arts-row__time">{a.readTime}</span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </>
        )}
      </div>

      <style>{`
        .arts { background: var(--bg-page); min-height: 100vh; padding-bottom: 80px; }
        .arts-head { background: var(--bg-card); border-bottom: 1px solid var(--border-light); padding: 32px 0 40px; }
        .arts-crumbs { display: flex; gap: 8px; font-size: 12px; color: var(--ink-muted); margin-bottom: 24px; }
        .arts-crumbs a:hover { color: var(--ochre-dark); }
        .arts-head__row { display: flex; justify-content: space-between; align-items: flex-end; gap: 32px; flex-wrap: wrap; }
        .arts-eyebrow { font-size: 11px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: var(--ochre); margin: 0 0 8px; }
        .arts-title { font-size: clamp(34px, 5vw, 56px); font-weight: 800; letter-spacing: -0.03em; line-height: 1; margin: 0 0 14px; color: var(--ink-black); }
        .arts-sub { font-size: 16px; line-height: 1.6; color: var(--ink-secondary); margin: 0; max-width: 600px; }
        .arts-stats { display: flex; gap: 32px; margin: 0; }
        .arts-stats div { border-left: 2px solid var(--ochre); padding-left: 14px; }
        .arts-stats dt { font-size: 11px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-muted); }
        .arts-stats dd { margin: 2px 0 0; font-size: 28px; font-weight: 800; color: var(--ink-black); }

        .arts-main { padding-top: 40px; }
        .arts-lead {
          position: relative; display: flex; flex-direction: column; gap: 12px;
          padding: 28px 32px; max-width: 920px;
          background: linear-gradient(135deg, var(--ochre-bg) 0%, var(--bg-card) 65%);
          border: 1px solid var(--ochre-border); border-left: 4px solid var(--ochre);
          border-radius: var(--radius-md); color: var(--ink-black); overflow: hidden;
          transition: transform .2s, box-shadow .2s;
        }
        .arts-lead::after {
          content: ''; position: absolute; right: -120px; top: -120px; width: 360px; height: 360px; border-radius: 50%;
          background: radial-gradient(circle, rgba(37,99,235,.08), transparent 70%); pointer-events: none;
        }
        .arts-lead:hover { transform: translateY(-2px); box-shadow: var(--shadow-hover); }
        .arts-lead:focus-visible { outline: 3px solid var(--ochre-light); outline-offset: 3px; }
        .arts-lead__label { font-size: 11px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-muted); }
        .arts-kicker {
          align-self: flex-start; font-size: 11px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase;
          color: var(--ochre-dark); padding: 3px 10px; background: var(--bg-card); border: 1px solid var(--ochre-border); border-radius: var(--radius-full);
        }
        .arts-lead h2 { font-size: clamp(20px, 2.4vw, 28px); line-height: 1.25; font-weight: 800; letter-spacing: -0.01em; margin: 0; }
        .arts-lead p { font-size: 15px; line-height: 1.6; color: var(--ink-secondary); margin: 0; max-width: 760px; }
        .arts-lead__foot { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; margin-top: 8px; }
        .arts-meta { font-size: 13px; color: var(--ink-muted); }
        .arts-cta { font-size: 14px; font-weight: 700; background: var(--ochre); color: #fff; padding: 8px 16px; border-radius: var(--radius-full); }
        .arts-lead__tags { list-style: none; display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0 0; padding: 16px 0 0; border-top: 1px solid var(--ochre-border); }
        .arts-lead__tags li { font-size: 12px; color: var(--ink-secondary); background: var(--bg-card); border: 1px solid var(--border-light); padding: 4px 10px; border-radius: var(--radius-full); }

        .arts-more { margin-top: 56px; }
        .arts-section-title { font-size: 13px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-muted); margin: 0 0 8px; }
        .arts-list { list-style: none; margin: 0; padding: 0; }
        .arts-row {
          display: grid; grid-template-columns: 140px minmax(0, 1fr) auto; gap: 24px; align-items: baseline;
          padding: 24px 0; border-bottom: 1px solid var(--border-light);
        }
        .arts-row:hover h3 { color: var(--ochre-dark); }
        .arts-row__date, .arts-row__time { font-size: 13px; color: var(--ink-muted); }
        .arts-row__cat { font-size: 11px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: var(--ochre); }
        .arts-row h3 { font-size: 20px; line-height: 1.3; margin: 6px 0 8px; color: var(--ink-black); transition: color .2s; }
        .arts-row p { font-size: 14px; line-height: 1.6; color: var(--ink-secondary); margin: 0; }
        @media (max-width: 720px) {
          .arts-row { grid-template-columns: minmax(0, 1fr); gap: 6px; }
          .arts-row__time { display: none; }
        }
      `}</style>
    </div>
  );
}
