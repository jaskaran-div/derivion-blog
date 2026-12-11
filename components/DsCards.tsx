import Image from 'next/image';
import Link from 'next/link';
import type { Article, BlogColumn, NewsItem } from '@/lib/data';
import { getNewsCategories } from '@/lib/newsCategories';
import { ArrowUpRight, BtnLabel } from '@/components/DsIcons';
import { AuthorAvatar } from '@/components/BrandLogo';

/** Text-only news card ("The latest dispatches"). */
export function DispatchCard({ item, headingLevel = 3 }: { item: NewsItem; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <article className="ds-card ds-dispatch">
      <div className="ds-meta">
        <span className="ds-tag">{getNewsCategories(item).join(' · ')}</span>
        <span>{item.date}</span>
      </div>
      <Heading className="ds-dispatch__title ds-clamp-3">
        <Link href={`/news/${item.slug}`} className="ds-stretch">{item.title}</Link>
      </Heading>
      <p className="ds-excerpt ds-clamp-4">{item.excerpt}</p>
      <div className="ds-dispatch__foot">
        <span className="ds-arrow-link">Read the briefing <ArrowUpRight size={10} /></span>
        {item.dataTag && <span className="ds-tag ds-tag--line">{item.dataTag}</span>}
      </div>
    </article>
  );
}

/** Lead news card: the full cover image (never cropped) above a clean copy block. */
export function NewsFeature({
  item,
  fallbackImage,
  label = 'Daily market briefing',
  headingLevel = 2,
}: {
  item: NewsItem;
  fallbackImage: string;
  label?: string;
  headingLevel?: 1 | 2;
}) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2';
  const href = `/news/${item.slug}`;
  return (
    <article className="ds-card ds-feature">
      <Link href={href} className="ds-feature__media" tabIndex={-1} aria-hidden="true">
        <Image
          src={item.coverImage ?? fallbackImage}
          alt=""
          fill
          priority
          sizes="(max-width: 960px) 100vw, 56vw"
        />
      </Link>
      <div className="ds-feature__body">
        <div className="ds-meta">
          <span className="ds-tag">{label}</span>
          <span>{item.date}</span>
        </div>
        <Heading className="ds-feature__title ds-clamp-2">
          <Link href={href}>{item.title}</Link>
        </Heading>
        <p className="ds-excerpt ds-clamp-2">{item.excerpt}</p>
        <div className="ds-feature__foot">
          <span className="ds-byline">
            <AuthorAvatar author={item.author} />
            <span>
              {item.author.name}
              <span className="ds-muted" style={{ display: 'block', fontSize: 10.5, fontWeight: 400 }}>
                {getNewsCategories(item).join(' · ')}
              </span>
            </span>
          </span>
          <Link href={href} className="ds-btn" aria-label={`Read the briefing: ${item.title}`}>
            <BtnLabel>Read the briefing</BtnLabel>
          </Link>
        </div>
      </div>
    </article>
  );
}

/** Image-led column card ("Columns & analysis"). */
export function ColumnCard({ blog, image }: { blog: BlogColumn; image: string }) {
  return (
    <article className="ds-column">
      <div className="ds-column__media">
        <span className="ds-tag ds-tag--white">{blog.tags[0] ?? blog.columnName}</span>
        <Image src={image} alt="" fill sizes="(max-width: 600px) 100vw, (max-width: 960px) 50vw, 33vw" />
      </div>
      <div className="ds-column__body">
        <div className="ds-meta">
          <span>{blog.frequency}</span>
          <span>{blog.date}</span>
        </div>
        <h3 className="ds-serif ds-column__title">
          <Link href={`/blogs/${blog.slug}`} className="ds-stretch">{blog.title}</Link>
        </h3>
        <p className="ds-excerpt ds-clamp-4">{blog.excerpt}</p>
        <span className="ds-column__author">By {blog.author.name}</span>
      </div>
    </article>
  );
}

/** Text column card for listings where a blog has no cover image. */
export function BlogTextCard({ blog }: { blog: BlogColumn }) {
  return (
    <article className="ds-card ds-dispatch">
      <div className="ds-meta">
        <span className="ds-tag">{blog.tags[0] ?? blog.columnName}</span>
        <span>{blog.readTime || '6 min read'}</span>
      </div>
      <h3 className="ds-serif ds-dispatch__title ds-dispatch__title--serif">
        <Link href={`/blogs/${blog.slug}`} className="ds-stretch">{blog.title}</Link>
      </h3>
      <p className="ds-excerpt ds-clamp-3">{blog.excerpt}</p>
      <div className="ds-dispatch__foot">
        <span className="ds-byline">
          <AuthorAvatar author={blog.author} />
          <span>
            {blog.author.name}
            <span className="ds-muted" style={{ display: 'block', fontSize: 10 }}>{blog.date}</span>
          </span>
        </span>
        <span className="ds-arrow-link">Read <ArrowUpRight size={10} /></span>
      </div>
    </article>
  );
}

/** Visual panel: a cover image if given, otherwise the cobalt sphere, plus an optional stat chip. */
export function LeadVisual({
  image,
  stat,
}: {
  image?: string;
  stat?: { label: string; value: string; change?: string };
}) {
  return (
    <div className="ds-visual" aria-hidden="true">
      {image ? (
        <Image
          src={image}
          alt=""
          fill
          sizes="(max-width: 960px) 100vw, 50vw"
          // SVG charts are served as-is and shown whole rather than cropped.
          unoptimized={image.endsWith('.svg')}
          style={image.endsWith('.svg') ? { objectFit: 'contain' } : undefined}
        />
      ) : (
        <span className="ds-sphere" />
      )}
      {stat && (
        <div className="ds-chip-stat">
          <div className="ds-chip-stat__label">{stat.label}</div>
          <div className="ds-serif ds-chip-stat__value">{stat.value}</div>
          {stat.change && <div className="ds-chip-stat__sub">{stat.change}</div>}
        </div>
      )}
    </div>
  );
}

/** Lead article: visual panel + copy card. */
export function ArticleLead({ article, headingLevel = 3 }: { article: Article; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  const href = `/articles/${article.slug}`;
  return (
    <div className="ds-lead">
      {/* A cover chart already shows the headline figure, so the stat chip is only used with the sphere. */}
      <LeadVisual image={article.coverImage} stat={article.coverImage ? undefined : article.keyStat} />
      <div className="ds-card ds-lead__copy">
        <span className="ds-tag">{article.category}</span>
        <Heading className="ds-serif ds-lead__title">
          <Link href={href}>{article.title}</Link>
        </Heading>
        <p className="ds-excerpt" style={{ fontSize: 13, maxWidth: 520 }}>{article.excerpt}</p>
        <div className="ds-lead__foot">
          <span className="ds-lead__meta">
            {article.author.name} · {article.date}{article.readTime ? ` · ${article.readTime}` : ''}
          </span>
          <Link href={href} className="ds-btn" aria-label={`Read the article: ${article.title}`}>
            <BtnLabel>Read the article</BtnLabel>
          </Link>
        </div>
      </div>
    </div>
  );
}

/** Compact horizontal card for the newest briefing at the top of the News listing. */
export function NewsLeadCompact({ item, fallbackImage }: { item: NewsItem; fallbackImage: string }) {
  const href = `/news/${item.slug}`;
  return (
    <article className="ds-card ds-lead-compact">
      <div className="ds-lead-compact__media">
        <Image src={item.coverImage ?? fallbackImage} alt="" fill sizes="(max-width: 720px) 100vw, 300px" />
      </div>
      <div className="ds-lead-compact__body">
        <div className="ds-meta">
          <span className="ds-tag">Latest · {getNewsCategories(item).join(' · ')}</span>
          <span>{item.date}</span>
        </div>
        <h2 className="ds-lead-compact__title ds-clamp-3">
          <Link href={href} className="ds-stretch">{item.title}</Link>
        </h2>
        <p className="ds-excerpt ds-clamp-3">{item.excerpt}</p>
        <div className="ds-dispatch__foot">
          <span className="ds-byline">
            <AuthorAvatar author={item.author} />
            {item.author.name}
          </span>
          <span className="ds-btn" aria-hidden="true">
            <BtnLabel>Read the briefing</BtnLabel>
          </span>
        </div>
      </div>
    </article>
  );
}
