import Link from 'next/link';
import type { Metadata } from 'next';
import { articles, blogs } from '@/lib/data';
import { seoTitle } from '@/lib/site';
import { getAllNewsItems } from '@/lib/autoNews';
import { fetchMarketSnapshot } from '@/lib/marketSnapshot';
import EmptyState from '@/components/EmptyState';
import MarketChartsSection from '@/components/MarketChartsSection';
import {
  PageTitle,
  RankedList,
  SectionRule,
  StoryCard,
  SubscribeBox,
  articleStory,
  blogStory,
  newsStory,
} from '@/components/NpCards';

// The sidebar shows live market data and the latest briefings.
export const revalidate = 300;

export const metadata: Metadata = {
  title: seoTitle('Articles'),
  description: 'In-depth, research-backed articles on monetary policy, markets and trading strategy from the ISFT research desk.',
  alternates: { canonical: '/articles' },
};

export default async function ArticlesPage() {
  const [newsItems, marketSnapshot] = await Promise.all([getAllNewsItems(), fetchMarketSnapshot()]);
  const [lead, ...rest] = articles;
  const categories = Array.from(new Set(articles.map((a) => a.category)));

  return (
    <div className="ds ds-page np-page">
      <div className="ds-container">
        <PageTitle
          crumbs={
            <nav aria-label="Breadcrumb" className="ds-crumbs">
              <Link href="/">Home</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Articles</span>
            </nav>
          }
          title="Articles"
          description="Deep dives into monetary policy and markets, and what they mean for your money and your trading strategy."
          aside={
            articles.length > 0 ? (
              <span>
                {articles.length} {articles.length === 1 ? 'article' : 'articles'} · {categories.length}{' '}
                {categories.length === 1 ? 'topic' : 'topics'}
              </span>
            ) : undefined
          }
        />

        <div className="np-layout">
          <div className="np-layout__main">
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
                <div className="np-wide">
                  <StoryCard story={articleStory(lead)} size="lead" headingLevel={2} priority />
                </div>

                {rest.length > 0 && (
                  <section aria-labelledby="arts-more" className="np-section">
                    <SectionRule id="arts-more" title="All articles" />
                    <div className="np-list">
                      {rest.map((a) => (
                        <StoryCard key={a.id} story={articleStory(a)} size="side" headingLevel={3} showExcerpt />
                      ))}
                    </div>
                  </section>
                )}
              </>
            )}

            {blogs.length > 0 && (
              <section aria-labelledby="arts-reading" className="np-section">
                <SectionRule id="arts-reading" title="More reading from the blogs" href="/blogs" />
                <div className="np-grid-3 np-grid-3--ruled">
                  {blogs.slice(0, 6).map((blog) => (
                    <StoryCard key={blog.id} story={blogStory(blog)} size="sm" />
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="np-layout__side" aria-label="Markets and latest news">
            <MarketChartsSection snapshot={marketSnapshot} />
            {newsItems.length > 0 && (
              <section aria-labelledby="arts-latest">
                <SectionRule id="arts-latest" title="Latest news" href="/news" linkLabel="All" />
                <RankedList stories={newsItems.slice(0, 5).map((item) => newsStory(item))} />
              </section>
            )}
            <SubscribeBox />
          </aside>
        </div>
      </div>
    </div>
  );
}
