import Link from 'next/link';
import type { Metadata } from 'next';
import { articles } from '@/lib/data';
import { seoTitle } from '@/lib/site';
import EmptyState from '@/components/EmptyState';
import { ArticleLead } from '@/components/DsCards';

export const metadata: Metadata = {
  title: seoTitle('Articles'),
  description: 'In-depth, research-backed articles on monetary policy, markets and trading strategy from the ISFT research desk.',
  alternates: { canonical: '/articles' },
};

export default function ArticlesPage() {
  const [lead, ...rest] = articles;
  const categories = Array.from(new Set(articles.map((a) => a.category)));

  return (
    <div className="ds ds-page">
      <div className="ds-container">
        <nav aria-label="Breadcrumb" className="ds-crumbs">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Articles</span>
        </nav>

        <header className="ds-page-head" style={{ paddingTop: 20 }}>
          <div>
            <p className="ds-eyebrow">In-depth research</p>
            <h1 className="ds-serif ds-display"><em>Articles</em></h1>
          </div>
          <div className="ds-page-head__aside">
            <p className="ds-page-head__note">
              Deep dives into monetary policy and markets, and what they mean for your money and your trading strategy.
            </p>
            {articles.length > 0 && (
              <p className="ds-page-head__date">
                {articles.length} {articles.length === 1 ? 'article' : 'articles'} · {categories.length} {categories.length === 1 ? 'topic' : 'topics'}
              </p>
            )}
          </div>
        </header>

        <div style={{ marginTop: 'clamp(20px, 3vw, 32px)' }}>
          {!lead ? (
            <EmptyState
              sectionName="Articles"
              title="We are gathering interesting and latest info for you"
              description="Our research desk is writing new articles. Meanwhile, explore our latest published blogs."
              actionText="Read The Hedge Front blogs"
              actionHref="/blogs"
            />
          ) : (
            <>
              <ArticleLead article={lead} headingLevel={2} />

              {rest.length > 0 && (
                <section aria-labelledby="arts-more" className="ds-section">
                  <div className="ds-section-head">
                    <div>
                      <p className="ds-eyebrow">Archive</p>
                      <h2 id="arts-more" className="ds-serif ds-h2">All <em>articles</em></h2>
                    </div>
                  </div>
                  <ol className="ds-rows">
                    {rest.map((a) => (
                      <li key={a.id}>
                        <Link href={`/articles/${a.slug}`} className="ds-row">
                          <time className="ds-row__date">{a.date}</time>
                          <div>
                            <span className="ds-tag">{a.category}</span>
                            <h3 className="ds-serif">{a.title}</h3>
                            <p className="ds-excerpt">{a.excerpt}</p>
                          </div>
                          <span className="ds-row__time">{a.readTime}</span>
                        </Link>
                      </li>
                    ))}
                  </ol>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
