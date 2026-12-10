import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { articles, type Article } from '@/lib/data';
import { PUBLISHER_NAME, absoluteUrl, isoDate, jsonLd, seoTitle } from '@/lib/site';
import ArticleToc from '@/components/ArticleToc';
import { AuthorAvatar } from '@/components/BrandLogo';
import { getHeadings, renderMarkdownBody } from '@/components/MarkdownBody';

interface Params {
  slug: string;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const item = articles.find((a) => a.slug === slug);
  if (!item) return { title: 'Not Found', robots: { index: false } };
  const path = `/articles/${item.slug}`;
  return {
    title: seoTitle(item.title),
    description: item.excerpt.substring(0, 160),
    alternates: { canonical: path },
    openGraph: {
      type: 'article',
      url: path,
      title: item.title,
      description: item.excerpt,
      publishedTime: isoDate(item.date),
      authors: [item.author.name],
      section: item.category,
      tags: item.tags,
    },
    twitter: { card: 'summary_large_image', title: item.title, description: item.excerpt },
  };
}

export async function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

function articleSchema(item: Article) {
  const url = absoluteUrl(`/articles/${item.slug}`);
  const published = isoDate(item.date);
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: item.title.slice(0, 110),
    description: item.excerpt,
    datePublished: published,
    dateModified: published,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    url,
    author: { '@type': 'Organization', name: item.author.name },
    publisher: { '@type': 'Organization', name: PUBLISHER_NAME, logo: { '@type': 'ImageObject', url: absoluteUrl('/icon.png') } },
    keywords: item.tags.join(', '),
  };
}

export default async function ArticleDetailPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const item = articles.find((a) => a.slug === slug);
  if (!item) notFound();

  const headings = getHeadings(item.body);
  const related = articles.filter((a) => a.slug !== slug).slice(0, 3);

  return (
    <div className="art ds ds-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(articleSchema(item)) }} />

      {/* Hero */}
      <header className="art-hero">
        <div className="ds-container art-hero__inner">
          <nav aria-label="Breadcrumb" className="art-crumbs">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/articles">Articles</Link>
            <span aria-hidden="true">/</span>
            <span>{item.category}</span>
          </nav>
          <span className="ds-tag">{item.category}</span>
          <h1 className="ds-serif art-title">{item.title}</h1>
          {item.subtitle && <p className="art-dek">{item.subtitle}</p>}
          <div className="art-byline">
            <AuthorAvatar author={item.author} />
            <div>
              <div className="art-byline__name">{item.author.name}</div>
              <div className="art-byline__meta">
                <time dateTime={isoDate(item.date)}>{item.date}</time>
                {item.readTime && <> · {item.readTime}</>}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Body */}
      <div className="ds-container art-layout">
        {headings.length > 1 && (
          <ArticleToc headings={headings} />
        )}

        <article className="art-body">
          <div className="art-summary">
            <div className="art-summary__label">Summary</div>
            <p>{item.excerpt}</p>
          </div>

          {item.coverImage && (
            <figure className="art-figure">
              <Image src={item.coverImage} alt={item.coverAlt ?? item.title} width={1200} height={720} unoptimized={item.coverImage.endsWith('.svg')} />
              {item.coverAlt && <figcaption>{item.coverAlt.replace(/^Chart:\s*/, '')}</figcaption>}
            </figure>
          )}

          {renderMarkdownBody(item.body)}

          <div className="art-tags">
            {item.tags.map((tag) => (
              <span key={tag} className="art-tag">{tag}</span>
            ))}
          </div>

          <p className="art-disclaimer">
            Published by the {item.author.bureau || 'ISFT'} research desk. For education and commentary only; not investment advice.
          </p>

          <Link href="/articles" className="ds-link-underline">All articles</Link>
        </article>
      </div>

      {related.length > 0 && (
        <section className="ds-container art-related">
          <h2 className="ds-serif art-related__heading">More <em>articles</em></h2>
          <div className="art-related__grid">
            {related.map((a) => (
              <Link key={a.id} href={`/articles/${a.slug}`} className="art-related__card">
                <span className="ds-tag">{a.category}</span>
                <h3 className="ds-serif">{a.title}</h3>
                <span className="art-related__meta">{a.date} · {a.readTime}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <style>{`
        .art { padding-bottom: 24px; }

        .art-hero { padding: 0 0 clamp(28px, 4vw, 44px); border-bottom: 1px solid var(--ds-line-strong); }
        .art-hero__inner { max-width: 1240px; }
        .art-hero__inner > *:not(.art-crumbs) { max-width: 900px; }
        .art-crumbs { display: flex; flex-wrap: wrap; gap: 8px; padding-top: 24px; font-size: 11.5px; color: var(--ds-muted); margin-bottom: clamp(24px, 4vw, 40px); }
        .art-crumbs a:hover { color: var(--ds-blue); }
        .art-title { font-size: clamp(28px, 3.8vw, 48px); line-height: 1.1; letter-spacing: -0.02em; margin: 18px 0 18px; color: var(--ds-ink); }
        .art-dek { font-size: clamp(15px, 1.5vw, 18px); line-height: 1.6; color: var(--ds-ink-2); margin: 0 0 26px; max-width: 720px; }
        .art-byline { display: flex; align-items: center; gap: 12px; padding-top: 18px; border-top: 1px solid var(--ds-line); }
        .art-avatar {
          width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center;
          background: var(--ds-blue-soft); color: var(--ds-blue); font-weight: 600; font-size: 12px;
        }
        .art-byline__name { font-weight: 600; font-size: 13px; color: var(--ds-ink); }
        .art-byline__meta { font-size: 11.5px; color: var(--ds-muted); }

        .art-layout {
          display: grid; grid-template-columns: 240px minmax(0, 720px); gap: 56px;
          justify-content: center; padding-top: 48px;
        }
        .art-toc { position: sticky; top: 88px; align-self: start; max-height: calc(100vh - 110px); overflow-y: auto; }
        .art-toc__label { font-size: 11px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-muted); margin-bottom: 12px; }
        .art-toc ol { list-style: none; margin: 0; padding: 0; border-left: 2px solid var(--border-light); counter-reset: toc; }
        .art-toc li { counter-increment: toc; }
        .art-toc a {
          display: block; padding: 7px 0 7px 14px; margin-left: -2px; border-left: 2px solid transparent;
          font-size: 13px; line-height: 1.4; color: var(--ink-secondary);
        }
        .art-toc a { transition: color .15s, border-color .15s, background .15s; }
        .art-toc a:hover { color: var(--ds-blue-deep); }
        .art-toc a.is-active { color: var(--ds-blue-deep); font-weight: 700; border-left-color: var(--ds-blue); background: var(--ds-blue-soft); border-radius: 0 var(--radius-xs) var(--radius-xs) 0; }

        .art-summary {
          background: var(--ds-panel); border: 0; border-radius: var(--ds-radius);
          padding: 20px 22px; margin-bottom: 32px;
        }
        .art-summary__label { font-size: 11px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: var(--ds-blue-deep); margin-bottom: 6px; }
        .art-summary p { margin: 0; font-size: 15px; line-height: 1.65; color: var(--ink-charcoal); }

        .art-body { font-size: 17px; line-height: 1.8; color: var(--ink-charcoal); }
        .art-body .hf-paragraph { margin: 0 0 20px; }
        .art-body .hf-paragraph a, .art-body li a { color: var(--ds-blue-deep); text-decoration: underline; }
        .art-body .hf-heading-2 {
          font-weight: 700;
          font-size: clamp(22px, 2.4vw, 28px); line-height: 1.2; color: var(--ds-ink); letter-spacing: -0.015em;
          margin: 48px 0 16px; padding-top: 20px; border-top: 1px solid var(--border-light); scroll-margin-top: 96px;
        }
        .art-body .hf-heading-3 { font-size: 20px; font-weight: 700; color: var(--ink-black); margin: 32px 0 12px; }
        .art-body .hf-heading-4 { font-size: 17px; font-weight: 700; color: var(--ink-black); margin: 24px 0 10px; }
        .art-body .hf-unordered-list, .art-body .hf-ordered-list { margin: 0 0 24px; padding-left: 22px; }
        .art-body .hf-unordered-list li, .art-body .hf-ordered-list li { margin-bottom: 12px; padding-left: 4px; }
        .art-body .hf-unordered-list li::marker { color: var(--ds-blue); }
        .art-body strong { color: var(--ink-black); }
        .art-body .hf-table-container {
          overflow-x: auto; margin: 8px 0 28px; border: 1px solid var(--border-light);
          border-radius: var(--radius-md); background: var(--bg-card); box-shadow: var(--shadow-card);
        }
        .art-body .hf-table { width: 100%; border-collapse: collapse; font-size: 14px; line-height: 1.55; }
        .art-body .hf-table th {
          text-align: left; background: var(--ds-blue-soft); color: var(--ds-blue-deep); border-bottom: 1px solid #cfdcfb; font-weight: 700;
          font-size: 12px; letter-spacing: .04em; text-transform: uppercase; padding: 12px 16px;
        }
        .art-body .hf-table td { padding: 12px 16px; border-top: 1px solid var(--border-faint); vertical-align: top; }
        .art-body .hf-table tbody tr:nth-child(even) td { background: var(--bg-subtle); }
        .art-body .hf-table td:first-child { font-weight: 700; color: var(--ink-black); }
        .art-body .hf-update-note {
          margin: 0 0 24px; padding: 14px 18px; border-left: 4px solid var(--ds-blue); background: var(--bg-quote);
          border-radius: 0 var(--radius-sm) var(--radius-sm) 0; font-size: 15px;
        }
        .art-body .hf-divider { border: 0; border-top: 1px solid var(--border-light); margin: 32px 0; }
        .art-body .hf-disclaimer-paragraph { font-size: 13px; color: var(--ink-muted); }

        .art-figure { margin: 0 0 32px; }
        .art-figure img { display: block; width: 100%; height: auto; border-radius: var(--ds-radius); border: 1px solid var(--ds-line); }
        .art-figure figcaption { margin-top: 10px; font-size: 12px; line-height: 1.5; color: var(--ds-muted); }

        .art-tags { display: flex; flex-wrap: wrap; gap: 8px; margin: 40px 0 20px; padding-top: 24px; border-top: 1px solid var(--border-light); }
        .art-tag {
          font-size: 11px; padding: 6px 12px; border-radius: 999px;
          background: #fff; border: 1px solid var(--ds-line); color: var(--ds-ink-2);
        }
        .art-disclaimer { font-size: 13px; color: var(--ink-muted); margin: 0 0 24px; }
        .art-back { font-size: 14px; font-weight: 700; color: var(--ds-blue-deep); }
        .art-back:hover { text-decoration: underline; }

        .art-related { padding-top: clamp(64px, 9vw, 104px); }
        .art-related__heading { font-size: clamp(26px, 3vw, 36px); line-height: 1.1; color: var(--ink-black); margin: 0 0 20px; }
        .art-related__grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); gap: 16px; }
        .art-related__card {
          display: flex; flex-direction: column; gap: 12px; padding: 22px; background: #fff;
          border: 1px solid var(--ds-line); border-radius: var(--ds-radius); box-shadow: var(--ds-shadow);
          transition: box-shadow .2s, transform .2s;
        }
        .art-related__card:hover { box-shadow: var(--shadow-hover); transform: translateY(-2px); }
        .art-related__card .ds-tag { align-self: flex-start; }
        .art-related__card h3 { font-size: 19px; line-height: 1.25; margin: 0; color: var(--ink-black); }
        .art-related__meta { font-size: 12px; color: var(--ink-muted); }

        @media (max-width: 960px) {
          .art-layout { grid-template-columns: minmax(0, 1fr); gap: 0; padding-top: 32px; }
          .art-toc { position: static; margin-bottom: 32px; padding: 16px 18px; background: var(--bg-card); border: 1px solid var(--border-light); border-radius: var(--radius-md); }
          .art-body { font-size: 16px; }
        }
      `}</style>
    </div>
  );
}
