'use client';

import { useState } from 'react';
import { NEWS_PAGE_SIZE as ITEMS_PER_PAGE, newsPageHref } from '@/lib/site';
import type { NewsItem } from '@/lib/data';
import Pagination from '@/components/Pagination';
import { DispatchCard, NewsLeadCompact } from '@/components/DsCards';
import { newsCategories as categories, matchesCategory, type NewsCategory } from '@/lib/newsCategories';

/**
 * `page` is the server-rendered page of the unfiltered feed (/news/page/N), so crawlers get real
 * links to older posts. While a category filter is active, paging happens in the browser.
 */
export default function NewsFeed({ items, page = 1 }: { items: NewsItem[]; page?: number }) {
  const [activeCategory, setActiveCategory] = useState<NewsCategory>('All Feeds');
  const [filteredPage, setFilteredPage] = useState(1);
  const isFiltered = activeCategory !== 'All Feeds';
  const currentPage = isFiltered ? filteredPage : page;
  const filteredItems = items.filter(item => matchesCategory(item, activeCategory));
  const pageItems = filteredItems.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  // The newest briefing leads page 1 of the unfiltered feed as a compact horizontal card.
  const lead = !isFiltered && currentPage === 1 ? pageItems[0] : undefined;
  const gridItems = lead ? pageItems.slice(1) : pageItems;

  return (
    <>
      <div className="ds-toolbar">
        <div className="ds-tabs" role="group" aria-label="Filter news by category">
          {categories.map(category => {
            const count = items.filter(item => matchesCategory(item, category)).length;
            return (
              <button
                key={category}
                type="button"
                className="ds-tab"
                aria-pressed={activeCategory === category}
                onClick={() => {
                  setActiveCategory(category);
                  setFilteredPage(1);
                }}
              >
                {category}
                <span className="ds-tab__count" aria-hidden="true">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <p id="news-feed-results" className="ds-results" aria-live="polite">
        Showing {pageItems.length} of {filteredItems.length} dispatches
      </p>

      {filteredItems.length > 0 ? (
        <>
          {lead && (
            <div style={{ marginBottom: 16 }}>
              <NewsLeadCompact item={lead} fallbackImage="/images/news/2nd-oct.png" />
            </div>
          )}
          {gridItems.length > 0 && (
            <div className="ds-grid-3">
              {gridItems.map((item) => <DispatchCard key={item.id} item={item} headingLevel={2} />)}
            </div>
          )}
        </>
      ) : (
        <div className="ds-card ds-empty">
          <h2 className="ds-serif">No matching dispatches</h2>
          <p>Choose another feed to see its news.</p>
        </div>
      )}

      <Pagination
        totalItems={filteredItems.length}
        currentPage={currentPage}
        pageSize={ITEMS_PER_PAGE}
        onPageChange={setFilteredPage}
        hrefForPage={isFiltered ? undefined : newsPageHref}
        scrollTargetId="news-feed-results"
      />
    </>
  );
}
