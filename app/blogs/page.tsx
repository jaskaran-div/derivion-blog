'use client';
import { useState, useMemo } from 'react';
import Link from 'next/link';
import { blogs } from '@/lib/data';
import EmptyState from '@/components/EmptyState';
import Pagination from '@/components/Pagination';
import { SearchIcon } from '@/components/DsIcons';
import { PageTitle, StoryCard, blogStory } from '@/components/NpCards';

const ITEMS_PER_PAGE = 8;

// Same cover the home page uses for the newest column.
const LEAD_IMAGE = '/images/blogs/blog-image.png';

const categoryMap: Record<string, string[]> = {
  'All Blogs': [],
  'Forex & Regulations': ['Forex', 'RBI Regulations', 'FEMA', 'Currency Derivatives', 'SEBI Regulations'],
  'Exchange Architecture': ['Calcutta Stock Exchange', 'SEBI', 'Regional Exchanges', 'GIFT City', 'Capital Markets'],
  'Financial Education': ['Financial Education', 'Trading Desks', 'NAAC Benchmarks', 'NIRF Optimization'],
  'F&O Derivatives': ['F&O Trading', 'Career Development', 'Risk Psychology', 'Prop Desks', 'Nifty Spreads', 'Closing Auction Session'],
  'Trading Psychology': ['Trading Psychology', 'Drawdown Recovery', 'Risk Management', 'Anti-Fragility', 'Discipline'],
};

export default function CreatorBlogsPage() {
  const [activeCategory, setActiveCategory] = useState('All Blogs');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredBlogs = useMemo(() => {
    return blogs.filter((blog) => {
      if (activeCategory !== 'All Blogs') {
        const requiredTags = categoryMap[activeCategory] || [];
        if (!requiredTags.some((tag) => blog.tags.includes(tag))) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          blog.title.toLowerCase().includes(q) ||
          blog.excerpt.toLowerCase().includes(q) ||
          blog.body.toLowerCase().includes(q) ||
          blog.tags.some((t) => t.toLowerCase().includes(q)) ||
          blog.author.name.toLowerCase().includes(q);
        if (!matches) return false;
      }

      return true;
    });
  }, [activeCategory, searchQuery]);

  const pageBlogs = filteredBlogs.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
  const showFeaturedBlog = currentPage === 1 && activeCategory === 'All Blogs' && !searchQuery.trim();
  const featuredBlog = showFeaturedBlog ? pageBlogs[0] : undefined;
  const secondaryBlogs = showFeaturedBlog ? pageBlogs.slice(1) : pageBlogs;

  return (
    <div className="ds ds-page np-page">
      <div className="ds-container">
        <PageTitle
          crumbs={
            <nav aria-label="Breadcrumb" className="ds-crumbs">
              <Link href="/">Home</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Creator Blogs</span>
            </nav>
          }
          title="Creator Blogs"
          description="First-person research essays, regulatory investigations and market structure dispatches curated by the ISFT Editorial Desk."
          aside={<span>{blogs.length} dispatches</span>}
        />

        <div className="ds-toolbar">
          <div className="ds-tabs" role="group" aria-label="Filter blogs by topic">
            {Object.keys(categoryMap).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  setCurrentPage(1);
                }}
                className="ds-tab"
                aria-pressed={activeCategory === cat}
              >
                {cat}
              </button>
            ))}
          </div>

          <label className="ds-search">
            <SearchIcon />
            <span className="sr-only">
              Search blogs
            </span>
            <input
              type="search"
              placeholder="Search blogs, topics, regulations…"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setSearchQuery('');
                  setCurrentPage(1);
                }}
              >
                ✕
              </button>
            )}
          </label>
        </div>

        <p id="blogs-results" className="ds-results" aria-live="polite">
          Showing {pageBlogs.length} of {filteredBlogs.length} matching dispatches ({blogs.length} total)
        </p>

        {filteredBlogs.length === 0 ? (
          <EmptyState
            sectionName="Creator Blogs"
            categoryName={activeCategory !== 'All Blogs' ? activeCategory : undefined}
            title="We are gathering interesting and latest info for you"
            description={`No publications found matching "${searchQuery || activeCategory}". Our editorial desk is compiling fresh research on this topic. Check back shortly!`}
            actionText="Clear search & view all blogs"
            actionHref="/blogs"
          />
        ) : (
          <>
            {featuredBlog && (
              <section aria-label="Lead dispatch" className="np-wide np-wide--page">
                <StoryCard story={blogStory(featuredBlog, LEAD_IMAGE)} size="lead" headingLevel={2} priority />
              </section>
            )}

            {secondaryBlogs.length > 0 && (
              <section aria-label={showFeaturedBlog ? 'More dispatches' : 'Matching dispatches'}>
                <div className="np-grid-3 np-grid-3--ruled">
                  {secondaryBlogs.map((b) => <StoryCard key={b.id} story={blogStory(b)} size="sm" headingLevel={2} />)}
                </div>
              </section>
            )}
          </>
        )}

        {filteredBlogs.length > 0 && (
          <Pagination
            totalItems={filteredBlogs.length}
            currentPage={currentPage}
            pageSize={ITEMS_PER_PAGE}
            onPageChange={setCurrentPage}
            scrollTargetId="blogs-results"
          />
        )}
      </div>
    </div>
  );
}
