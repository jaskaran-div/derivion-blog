import Link from 'next/link';
import NewsFeed from '@/components/NewsFeed';
import type { NewsItem } from '@/lib/data';
import { NEWS_PAGE_SIZE } from '@/lib/site';

/** The News & Insights listing shared by /news and /news/page/[page]. */
export default function NewsListing({ items, page }: { items: NewsItem[]; page: number }) {
  const totalPages = Math.max(1, Math.ceil(items.length / NEWS_PAGE_SIZE));
  return (
    <div className="ds ds-page">
      <div className="ds-container">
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

        <header className="ds-page-head" style={{ paddingTop: 20 }}>
          <div>
            <p className="ds-eyebrow">Daily market briefings</p>
            <h1 className="ds-serif ds-display">
              News &amp; <em>insights</em>
            </h1>
          </div>
          <div className="ds-page-head__aside">
            <p className="ds-page-head__note">
              Regulatory developments, central bank communications and market commentary from the ISFT research desk.
            </p>
            {page > 1 && <p className="ds-page-head__date">Page {page} of {totalPages}</p>}
          </div>
        </header>

        <NewsFeed items={items} page={page} />
      </div>
    </div>
  );
}
