import Link from 'next/link';
import NewsFeed from '@/components/NewsFeed';
import MarketChartsSection from '@/components/MarketChartsSection';
import { PageTitle, RankedList, SectionRule, SubscribeBox, blogStory } from '@/components/NpCards';
import { blogs, type NewsItem } from '@/lib/data';
import { fetchMarketSnapshot } from '@/lib/marketSnapshot';
import { NEWS_PAGE_SIZE } from '@/lib/site';

/** The News & Insights listing shared by /news and /news/page/[page]. */
export default async function NewsListing({ items, page }: { items: NewsItem[]; page: number }) {
  const totalPages = Math.max(1, Math.ceil(items.length / NEWS_PAGE_SIZE));
  const marketSnapshot = await fetchMarketSnapshot();
  return (
    <div className="ds ds-page np-page">
      <div className="ds-container">
        <PageTitle
          crumbs={
            <nav aria-label="Breadcrumb" className="ds-crumbs">
              <Link href="/">Home</Link>
              <span aria-hidden="true">/</span>
              {page > 1 ? (
                <>
                  <Link href="/news">News &amp; Insights</Link>
                  <span aria-hidden="true">/</span>
                  <span aria-current="page">Page {page}</span>
                </>
              ) : (
                <span aria-current="page">News &amp; Insights</span>
              )}
            </nav>
          }
          title="News & Insights"
          description="Regulatory developments, central bank communications and market commentary from the ISFT research desk."
          aside={page > 1 ? <span>Page {page} of {totalPages}</span> : <span>{items.length} dispatches</span>}
        />

        <div className="np-layout">
          <div className="np-layout__main">
            <NewsFeed items={items} page={page} />
          </div>
          <aside className="np-layout__side" aria-label="Markets and blogs">
            <MarketChartsSection snapshot={marketSnapshot} />
            <SubscribeBox />
            {blogs.length > 0 && (
              <section aria-labelledby="news-blogs-title">
                <SectionRule id="news-blogs-title" title="From the blogs" href="/blogs" linkLabel="All" />
                <RankedList stories={blogs.slice(0, 5).map((blog) => blogStory(blog))} />
              </section>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
