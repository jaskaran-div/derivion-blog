import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { articles, type Article } from '@/lib/data';
import { PUBLISHER_NAME, absoluteUrl, isoDate, jsonLd, seoTitle } from '@/lib/site';
import ArticleToc from '@/components/ArticleToc';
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
    <div className="art">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(articleSchema(item)) }} />

      {/* Hero */}
      <header className="art-hero">
        <div className="container art-hero__inner">
          <nav aria-label="Breadcrumb" className="art-crumbs">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/articles">Articles</Link>
            <span aria-hidden="true">/</span>
            <span>{item.category}</span>
          </nav>
          <span className="art-kicker">{item.category}</span>
          <h1 className="art-title">{item.title}</h1>
          {item.subtitle && <p className="art-dek">{item.subtitle}</p>}
          <div className="art-byline">
            <span className="art-avatar" aria-hidden="true">{item.author.initials}</span>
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
      <div className="container art-layout">
        {headings.length > 1 && (
          <ArticleToc headings={headings} />
        )}

        <article className="art-body">
          <div className="art-summary">
            <div className="art-summary__label">Summary</div>
            <p>{item.excerpt}</p>
          </div>

          {renderMarkdownBody(item.body)}

          <div className="art-tags">
            {item.tags.map((tag) => (
              <span key={tag} className="art-tag">{tag}</span>
            ))}
          </div>

          <p className="art-disclaimer">
            Published by the {item.author.bureau || 'ISFT'} research desk. For education and commentary only; not investment advice.
          </p>

          <Link href="/articles" className="art-back">← All articles</Link>
        </article>
      </div>

      {related.length > 0 && (
        <section className="container art-related">
          <h2 className="art-related__heading">More articles</h2>
          <div className="art-related__grid">
            {related.map((a) => (
              <Link key={a.id} href={`/articles/${a.slug}`} className="art-related__card">
                <span className="art-kicker art-kicker--dark">{a.category}</span>
                <h3>{a.title}</h3>
                <span className="art-related__meta">{a.date} · {a.readTime}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <style>{`
        .art { background: var(--bg-page); padding-bottom: 80px; }

        .art-hero {
          background: linear-gradient(180deg, var(--ochre-bg) 0%, var(--bg-page) 100%);
          color: var(--ink-black);
          padding: 32px 0 40px;
          border-bottom: 1px solid var(--border-light);
        }
        .art-hero__inner { max-width: 860px; }
        .art-crumbs { display: flex; flex-wrap: wrap; gap: 8px; font-size: 12px; color: var(--ink-muted); margin-bottom: 24px; }
        .art-crumbs a { color: var(--ink-muted); }
        .art-crumbs a:hover { color: var(--ochre-dark); }
        .art-kicker {
          display: inline-block; font-size: 11px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase;
          color: var(--ochre-dark); padding: 3px 10px; background: var(--bg-card); border: 1px solid var(--ochre-border); border-radius: var(--radius-full);
        }
        .art-kicker--dark { background: var(--ochre-bg); }
        .art-title { font-size: clamp(26px, 3.4vw, 40px); line-height: 1.18; font-weight: 800; letter-spacing: -0.02em; margin: 16px 0 14px; color: var(--ink-black); }
        .art-dek { font-size: clamp(16px, 1.6vw, 19px); line-height: 1.6; color: var(--ink-secondary); margin: 0 0 24px; max-width: 720px; }
        .art-byline { display: flex; align-items: center; gap: 12px; }
        .art-avatar {
          width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center;
          background: var(--ochre); color: #fff; font-weight: 700; font-size: 14px;
        }
        .art-byline__name { font-weight: 700; font-size: 14px; }
        .art-byline__meta { font-size: 13px; color: var(--ink-muted); }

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
        .art-toc a:hover { color: var(--ochre-dark); }
        .art-toc a.is-active { color: var(--ochre-dark); font-weight: 700; border-left-color: var(--ochre); background: var(--ochre-bg); border-radius: 0 var(--radius-xs) var(--radius-xs) 0; }

        .art-summary {
          background: var(--ochre-bg); border: 1px solid var(--ochre-border); border-radius: var(--radius-md);
          padding: 20px 22px; margin-bottom: 32px;
        }
        .art-summary__label { font-size: 11px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: var(--ochre-dark); margin-bottom: 6px; }
        .art-summary p { margin: 0; font-size: 15px; line-height: 1.65; color: var(--ink-charcoal); }

        .art-body { font-size: 17px; line-height: 1.8; color: var(--ink-charcoal); }
        .art-body .hf-paragraph { margin: 0 0 20px; }
        .art-body .hf-paragraph a, .art-body li a { color: var(--ochre-dark); text-decoration: underline; }
        .art-body .hf-heading-2 {
          font-size: 26px; line-height: 1.25; font-weight: 800; color: var(--ink-black); letter-spacing: -0.01em;
          margin: 48px 0 16px; padding-top: 20px; border-top: 1px solid var(--border-light); scroll-margin-top: 96px;
        }
        .art-body .hf-heading-3 { font-size: 20px; font-weight: 700; color: var(--ink-black); margin: 32px 0 12px; }
        .art-body .hf-heading-4 { font-size: 17px; font-weight: 700; color: var(--ink-black); margin: 24px 0 10px; }
        .art-body .hf-unordered-list, .art-body .hf-ordered-list { margin: 0 0 24px; padding-left: 22px; }
        .art-body .hf-unordered-list li, .art-body .hf-ordered-list li { margin-bottom: 12px; padding-left: 4px; }
        .art-body .hf-unordered-list li::marker { color: var(--ochre); }
        .art-body strong { color: var(--ink-black); }
        .art-body .hf-table-container {
          overflow-x: auto; margin: 8px 0 28px; border: 1px solid var(--border-light);
          border-radius: var(--radius-md); background: var(--bg-card); box-shadow: var(--shadow-card);
        }
        .art-body .hf-table { width: 100%; border-collapse: collapse; font-size: 14px; line-height: 1.55; }
        .art-body .hf-table th {
          text-align: left; background: var(--ochre-bg); color: var(--ochre-dark); border-bottom: 1px solid var(--ochre-border); font-weight: 700;
          font-size: 12px; letter-spacing: .04em; text-transform: uppercase; padding: 12px 16px;
        }
        .art-body .hf-table td { padding: 12px 16px; border-top: 1px solid var(--border-faint); vertical-align: top; }
        .art-body .hf-table tbody tr:nth-child(even) td { background: var(--bg-subtle); }
        .art-body .hf-table td:first-child { font-weight: 700; color: var(--ink-black); }
        .art-body .hf-update-note {
          margin: 0 0 24px; padding: 14px 18px; border-left: 4px solid var(--ochre); background: var(--bg-quote);
          border-radius: 0 var(--radius-sm) var(--radius-sm) 0; font-size: 15px;
        }
        .art-body .hf-divider { border: 0; border-top: 1px solid var(--border-light); margin: 32px 0; }
        .art-body .hf-disclaimer-paragraph { font-size: 13px; color: var(--ink-muted); }

        .art-tags { display: flex; flex-wrap: wrap; gap: 8px; margin: 40px 0 20px; padding-top: 24px; border-top: 1px solid var(--border-light); }
        .art-tag {
          font-size: 12px; padding: 5px 12px; border-radius: var(--radius-full);
          background: var(--bg-subtle); border: 1px solid var(--border-light); color: var(--ink-secondary);
        }
        .art-disclaimer { font-size: 13px; color: var(--ink-muted); margin: 0 0 24px; }
        .art-back { font-size: 14px; font-weight: 700; color: var(--ochre-dark); }
        .art-back:hover { text-decoration: underline; }

        .art-related { padding-top: 64px; max-width: 1016px; }
        .art-related__heading { font-size: 20px; font-weight: 800; color: var(--ink-black); margin: 0 0 20px; }
        .art-related__grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
        .art-related__card {
          display: flex; flex-direction: column; gap: 10px; padding: 20px; background: var(--bg-card);
          border: 1px solid var(--border-card); border-radius: var(--radius-md); box-shadow: var(--shadow-card);
          transition: box-shadow .2s, transform .2s;
        }
        .art-related__card:hover { box-shadow: var(--shadow-hover); transform: translateY(-2px); }
        .art-related__card .art-kicker { align-self: flex-start; }
        .art-related__card h3 { font-size: 17px; line-height: 1.35; margin: 0; color: var(--ink-black); }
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
