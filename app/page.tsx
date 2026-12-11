import type { Metadata } from 'next';
import { articles, blogs } from '@/lib/data';
import { getAllNewsItems } from '@/lib/autoNews';
import MarketChartsSection from '@/components/MarketChartsSection';
import {
  RankedList,
  SectionRule,
  StoryCard,
  SubscribeBox,
  articleStory,
  blogStory,
  newsStory,
} from '@/components/NpCards';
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
  const stories = newsItems.map((item) => newsStory(item));
  const [lead, ...rest] = stories;
  const secondary = rest.slice(0, 2);
  const latest = rest.slice(2, 7);
  const moreNews = rest.slice(7, 13);
  const blogStories = blogs.map((blog, index) =>
    blogStory(blog, index < blogImages.length ? blogImages[index] : undefined),
  );
  const [leadArticle] = articles;

  return (
    <div className="ds ds-page np-page">
      <div className="ds-container">
        <h1 className="sr-only">DerivionAcademy: market briefings and trading education</h1>

        {/* Front page: splash story, two supporting stories, latest headlines. */}
        <section className="np-front" aria-label="Top stories">
          <div className="np-front__lead">
            {lead ? (
              <StoryCard
                story={{ ...lead, image: lead.image ?? '/images/news/2nd-oct.png' }}
                size="lead"
                headingLevel={2}
                priority
              />
            ) : (
              <div className="ds-card ds-empty">
                <h2>Briefings are on the way</h2>
                <p>The next market briefing will appear here shortly.</p>
              </div>
            )}
          </div>

          {secondary.length > 0 && (
            <div className="np-front__mid">
              {secondary.map((story) => (
                <StoryCard key={story.href} story={story} size="md" />
              ))}
            </div>
          )}

          {latest.length > 0 && (
            <aside className="np-front__latest" aria-labelledby="home-latest-title">
              <SectionRule id="home-latest-title" title="Latest" href="/news" linkLabel="All" />
              <RankedList stories={latest} />
            </aside>
          )}
        </section>

        <div className="np-layout">
          <div className="np-layout__main">
            {moreNews.length > 0 && (
              <section aria-labelledby="home-news-title" className="np-section">
                <SectionRule id="home-news-title" title="News & Insights" href="/news" />
                <div className="np-grid-3">
                  {moreNews.map((story) => (
                    <StoryCard key={story.href} story={story} size="md" />
                  ))}
                </div>
              </section>
            )}

            {blogStories.length > 0 && (
              <section aria-labelledby="home-blogs-title" className="np-section">
                <SectionRule id="home-blogs-title" title="Creator Blogs" href="/blogs" />
                <div className="np-grid-3">
                  {blogStories.slice(0, 3).map((story) => (
                    <StoryCard key={story.href} story={story} size="md" />
                  ))}
                </div>
                {blogStories.length > 3 && (
                  <div className="np-grid-3 np-grid-3--ruled">
                    {blogStories.slice(3, 6).map((story) => (
                      <StoryCard key={story.href} story={story} size="sm" />
                    ))}
                  </div>
                )}
              </section>
            )}

            {leadArticle && (
              <section aria-labelledby="home-articles-title" className="np-section">
                <SectionRule id="home-articles-title" title="Articles" href="/articles" />
                <div className="np-wide">
                  <StoryCard story={articleStory(leadArticle)} size="lead" showByline />
                </div>
              </section>
            )}
          </div>

          <aside className="np-layout__side" aria-label="Markets and more">
            <MarketChartsSection snapshot={marketSnapshot} />
            <SubscribeBox />
            {blogStories.length > 6 && (
              <section aria-labelledby="home-more-blogs-title">
                <SectionRule id="home-more-blogs-title" title="More from the blogs" as="h2" />
                <RankedList stories={blogStories.slice(6, 11)} />
              </section>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
