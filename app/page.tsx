import type { Metadata } from 'next';
import Link from 'next/link';
import { articles, blogs } from '@/lib/data';
import { getAllNewsItems } from '@/lib/autoNews';
import MarketChartsSection from '@/components/MarketChartsSection';
import { ArticleLead, ColumnCard, DispatchCard, NewsFeature } from '@/components/DsCards';
import { fetchMarketSnapshot } from '@/lib/marketSnapshot';

// Picks up automated News & Insights posts within five minutes, without a rebuild.
export const revalidate = 300;

export const metadata: Metadata = {
  title: { absolute: 'DerivionAcademy – Market Briefings & Trading Education' },
  description: 'Daily market briefings, regulatory explainers and trading education from the ISFT research desk.',
  alternates: { canonical: '/' },
};

const blogImages = [
  '/images/blogs/blog-image.png',
  '/images/blogs/onshore-vs-offshore.png',
  '/images/news/28th-blog-1.png',
];

export default async function HomePage() {
  const [newsItems, marketSnapshot] = await Promise.all([getAllNewsItems(), fetchMarketSnapshot()]);
  const featuredNews = newsItems[0];
  const secondaryNews = newsItems.slice(1, 4);
  const latestBlogs = blogs.slice(0, 3);
  const [leadArticle] = articles;

  return (
    <div className="ds ds-page">
      <div className="ds-container">
        <header className="ds-page-head">
          <div>
            <p className="ds-eyebrow">The Hedge Front / Global markets</p>
            <h1 className="ds-serif ds-display">Latest <em>news</em></h1>
          </div>
          <div className="ds-page-head__aside">
            <p className="ds-page-head__note">
              Daily market briefings and recurring perspectives from the Derivion research desk.
            </p>
            {featuredNews && <p className="ds-page-head__date">{featuredNews.date}</p>}
          </div>
        </header>

        <div className="ds-hero-grid">
          {featuredNews ? (
            <NewsFeature item={featuredNews} fallbackImage="/images/news/2nd-oct.png" />
          ) : (
            <div className="ds-card ds-empty">
              <h2 className="ds-serif">Briefings are on the way</h2>
              <p>The next market briefing will appear here shortly.</p>
            </div>
          )}
          <MarketChartsSection snapshot={marketSnapshot} />
        </div>

        {secondaryNews.length > 0 && (
          <section aria-labelledby="home-dispatches-title" className="ds-section">
            <div className="ds-section-head">
              <div>
                <p className="ds-eyebrow">Updated daily</p>
                <h2 id="home-dispatches-title" className="ds-serif ds-h2">The latest <em>dispatches</em></h2>
              </div>
              <Link href="/news" className="ds-link-underline">All news</Link>
            </div>
            <div className="ds-grid-3">
              {secondaryNews.map((item) => <DispatchCard key={item.id} item={item} />)}
            </div>
          </section>
        )}

        {latestBlogs.length > 0 && (
          <section aria-labelledby="home-columns-title" className="ds-section">
            <div className="ds-section-head">
              <div>
                <p className="ds-eyebrow">Recurring desk notes</p>
                <h2 id="home-columns-title" className="ds-serif ds-h2">Columns &amp; <em>analysis</em></h2>
              </div>
              <Link href="/blogs" className="ds-link-underline">All columns</Link>
            </div>
            <div className="ds-grid-3">
              {latestBlogs.map((blog, index) => (
                <ColumnCard key={blog.id} blog={blog} image={blogImages[index % blogImages.length]} />
              ))}
            </div>
          </section>
        )}

        {leadArticle && (
          <section aria-labelledby="home-articles-title" className="ds-section">
            <div className="ds-section-head">
              <div>
                <p className="ds-eyebrow">In-depth research</p>
                <h2 id="home-articles-title" className="ds-serif ds-h2"><em>Articles</em></h2>
              </div>
              <Link href="/articles" className="ds-link-underline">All articles</Link>
            </div>
            <ArticleLead article={leadArticle} />
          </section>
        )}
      </div>
    </div>
  );
}
