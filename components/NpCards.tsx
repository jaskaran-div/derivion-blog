import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Article, BlogColumn, NewsItem } from '@/lib/data';
import { getNewsCategories } from '@/lib/newsCategories';
import { AuthorAvatar, HedgeFrontMark } from '@/components/BrandLogo';

/* Newspaper-style building blocks shared by the home page and the listings. */

export interface Story {
  href: string;
  title: string;
  kicker: string;
  date: string;
  excerpt?: string;
  image?: string;
  author?: { name: string; initials: string };
  readTime?: string;
}

export function newsStory(item: NewsItem, fallbackImage?: string): Story {
  return {
    href: `/news/${item.slug}`,
    title: item.title,
    kicker: getNewsCategories(item).join(' · '),
    date: item.date,
    excerpt: item.excerpt,
    image: item.coverImage ?? fallbackImage,
    author: item.author,
  };
}

export function blogStory(blog: BlogColumn, image?: string): Story {
  return {
    href: `/blogs/${blog.slug}`,
    title: blog.title,
    kicker: blog.tags[0] ?? blog.columnName,
    date: blog.date,
    excerpt: blog.excerpt,
    image,
    author: blog.author,
    readTime: blog.readTime,
  };
}

export function articleStory(article: Article): Story {
  return {
    href: `/articles/${article.slug}`,
    title: article.title,
    kicker: article.category,
    date: article.date,
    excerpt: article.excerpt,
    image: article.coverImage,
    author: article.author,
    readTime: article.readTime,
  };
}

/** Section label with a heavy rule, as in a printed paper: "NEWS & INSIGHTS ———— View all". */
export function SectionRule({
  id,
  title,
  href,
  linkLabel = 'View all',
  as: Tag = 'h2',
}: {
  id?: string;
  title: ReactNode;
  href?: string;
  linkLabel?: string;
  as?: 'h1' | 'h2' | 'h3';
}) {
  return (
    <div className="np-rule">
      <Tag id={id} className="np-rule__title">{title}</Tag>
      {href && (
        <Link href={href} className="np-rule__link">
          {linkLabel}
          {/* Names the section so each "View all" link reads differently to screen readers. */}
          {typeof title === 'string' && <span className="sr-only"> {title}</span>}{' '}
          <span aria-hidden="true">&rarr;</span>
        </Link>
      )}
    </div>
  );
}

function StoryImage({ src, sizes, priority }: { src: string; sizes: string; priority?: boolean }) {
  return (
    <div className="np-media">
      <Image
        src={src}
        alt=""
        fill
        sizes={sizes}
        priority={priority}
        unoptimized={src.endsWith('.svg')}
      />
    </div>
  );
}

type StorySize = 'lead' | 'md' | 'sm' | 'side';

/**
 * One story. `lead` is the front-page splash, `md` an image card, `sm` a text-only card,
 * `side` a thumbnail-left row for sidebars and stacked lists.
 */
export function StoryCard({
  story,
  size = 'md',
  headingLevel = 3,
  priority,
  showExcerpt = size !== 'side',
  showByline = size === 'lead',
}: {
  story: Story;
  size?: StorySize;
  headingLevel?: 2 | 3 | 4;
  priority?: boolean;
  showExcerpt?: boolean;
  showByline?: boolean;
}) {
  const Heading = `h${headingLevel}` as 'h2' | 'h3' | 'h4';
  const sizes =
    size === 'lead' ? '(max-width: 960px) 100vw, 640px' : size === 'side' ? '110px' : '(max-width: 600px) 100vw, 360px';
  const image = size === 'sm' ? undefined : story.image;
  // Image grids stay aligned: a story without a cover gets a branded placeholder panel.
  const placeholder = !image && (size === 'md' || size === 'lead');

  return (
    <article className={`np-story np-story--${size}${image || placeholder ? '' : ' np-story--text'}`}>
      {image && <StoryImage src={image} sizes={sizes} priority={priority} />}
      {placeholder && (
        <div className="np-media np-media--placeholder" aria-hidden="true">
          <HedgeFrontMark decorative />
        </div>
      )}
      <div className="np-story__body">
        <p className="np-kicker">{story.kicker}</p>
        <Heading className="np-story__title">
          <Link href={story.href} className="ds-stretch">{story.title}</Link>
        </Heading>
        {showExcerpt && story.excerpt && (
          <p className={`np-story__excerpt ${size === 'lead' ? 'ds-clamp-3' : 'ds-clamp-2'}`}>{story.excerpt}</p>
        )}
        {showByline && story.author ? (
          <div className="np-byline">
            <AuthorAvatar author={story.author} />
            <span>
              <span className="np-byline__name">{story.author.name}</span>
              <span className="np-meta">{story.date}{story.readTime ? ` · ${story.readTime}` : ''}</span>
            </span>
          </div>
        ) : (
          <p className="np-meta">
            {story.author && size !== 'side' ? `${story.author.name} · ` : ''}
            {story.date}
          </p>
        )}
      </div>
    </article>
  );
}

/** Numbered headline list ("Latest", "Most recent"). */
export function RankedList({ stories, start = 1 }: { stories: Story[]; start?: number }) {
  return (
    <ol className="np-ranked">
      {stories.map((story, index) => (
        <li key={story.href} className="np-ranked__item">
          <span className="np-ranked__num" aria-hidden="true">{String(index + start).padStart(2, '0')}</span>
          <div>
            <p className="np-kicker">{story.kicker}</p>
            <h3 className="np-ranked__title">
              <Link href={story.href} className="ds-stretch">{story.title}</Link>
            </h3>
            <p className="np-meta">{story.date}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Black box in the sidebar pointing to the newsletter form in the footer. */
export function SubscribeBox() {
  return (
    <div className="np-subscribe">
      <p className="np-subscribe__eyebrow">The Hedge Front · Weekly briefing</p>
      <p className="np-subscribe__title">Market intelligence, <em>delivered.</em></p>
      <p className="np-subscribe__text">Our latest analysis in your inbox every Friday.</p>
      <a href="#newsletter" className="np-subscribe__btn">Subscribe free</a>
    </div>
  );
}

/** Page title block used by the listing pages. */
export function PageTitle({
  title,
  description,
  crumbs,
  aside,
}: {
  title: ReactNode;
  description?: string;
  crumbs?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <header className="np-pagetitle">
      {crumbs}
      <div className="np-pagetitle__row">
        <h1 className="np-pagetitle__title">{title}</h1>
        {aside && <div className="np-pagetitle__aside">{aside}</div>}
      </div>
      {description && <p className="np-pagetitle__desc">{description}</p>}
    </header>
  );
}
