import { notFound } from 'next/navigation';
import { getNewsCategories } from '@/lib/newsCategories';
import Image from 'next/image';
import Link from 'next/link';
import { newsItems, type NewsItem } from '@/lib/data';
import { findNewsItem, getAllNewsItems, type AutomatedNewsItem } from '@/lib/autoNews';
import { BtnLabel } from '@/components/DsIcons';
import { AuthorAvatar } from '@/components/BrandLogo';
import { DEFAULT_OG_IMAGE, PUBLISHER_NAME, absoluteUrl, firstBodyImage, isoDate, jsonLd, seoTitle } from '@/lib/site';
import { SIDEBAR_MARKET_IDS, fetchMarketSnapshot, formatSnapshotTime, sourceSummary, toMarketLevels } from '@/lib/marketSnapshot';
import type { Metadata } from 'next';

// Cache the page snapshot for 12 hours; the market snapshot fetch (5 minutes) shortens
// this so the sidebar follows the backend's scheduled updates.
export const revalidate = 43200;
// Curated slugs are prerendered; automated (database) slugs render on first request.
export const dynamicParams = true;

interface Params { slug: string; }

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const item = await findNewsItem(slug);
  if (!item) return { title: 'Not Found', robots: { index: false } };
  const path = `/news/${item.slug}`;
  const image = newsImage(item);
  const published = 'publishedAt' in item ? item.publishedAt : isoDate(item.date);
  return {
    title: seoTitle(item.title),
    description: item.excerpt.substring(0, 160),
    alternates: { canonical: path },
    openGraph: {
      type: 'article',
      url: path,
      title: item.title,
      description: item.excerpt,
      images: [image],
      publishedTime: published,
      authors: [item.author.name],
      section: 'News & Insights',
      tags: item.tags,
    },
    twitter: { card: 'summary_large_image', title: item.title, description: item.excerpt, images: [image] },
  };
}

function newsImage(item: NewsItem | AutomatedNewsItem): string {
  const html = 'bodyHtml' in item ? item.bodyHtml ?? '' : '';
  return item.coverImage ?? firstBodyImage(item.body) ?? firstBodyImage(html) ?? DEFAULT_OG_IMAGE;
}

function newsArticleSchema(item: NewsItem | AutomatedNewsItem) {
  const url = absoluteUrl(`/news/${item.slug}`);
  const published = 'publishedAt' in item ? item.publishedAt : isoDate(item.date);
  return {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: item.title.slice(0, 110),
    description: item.excerpt,
    image: [absoluteUrl(newsImage(item))],
    datePublished: published,
    dateModified: published,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    url,
    author: { '@type': 'Organization', name: item.author.name },
    publisher: { '@type': 'Organization', name: PUBLISHER_NAME, logo: { '@type': 'ImageObject', url: absoluteUrl('/icon.png') } },
    keywords: item.tags.join(', '),
  };
}

export async function generateStaticParams() {
  return newsItems.map(n => ({ slug: n.slug }));
}

// ── Simple markdown-to-JSX renderer ──────────────────────────
function renderMarkdown(md: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const lines = md.split('\n');
  let i = 0;
  let tableBuffer: string[] = [];
  let inTable = false;

  function flushTable() {
    if (!tableBuffer.length) return;
    const [headerLine, , ...dataLines] = tableBuffer;
    const headers = headerLine.split('|').map(s => s.trim()).filter(Boolean);
    const rows = dataLines.map(r => r.split('|').map(s => s.trim()).filter(Boolean));
    nodes.push(
      <div key={`tbl-${nodes.length}`} style={{ overflowX: 'auto', marginBottom: '24px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
              {headers.map((h, hi) => (
                <th key={hi} style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 700, fontSize: '10px', letterSpacing: '0.06em', textTransform: 'uppercase', color: '#64748b', whiteSpace: 'nowrap' }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, ri) => (
              <tr key={ri} style={{ borderBottom: '1px solid #f1f5f9' }}>
                {row.map((cell, ci) => (
                  <td key={ci} style={{ padding: '10px 14px', color: '#0f172a', lineHeight: 1.5 }}>
                    <span dangerouslySetInnerHTML={{ __html: cell.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" style="color:#2563eb;font-weight:600;" target="_blank" rel="noopener">$1</a>') }} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
    tableBuffer = [];
    inTable = false;
  }

  while (i < lines.length) {
    const line = lines[i];
    const imageMatch = line.trim().match(/^!\[(.*?)\]\((\/images\/[^)]+|https?:\/\/[^)]+)\)$/i);
    const htmlImageMatch = line.trim().match(/^<img\s+[^>]*src=["']([^"']+)["'][^>]*>(?:\s*)$/i);

    // Skip HTML comments (image placeholders)
    if (line.trim().startsWith('<!--')) { i++; continue; }

    // Render standalone images
    if (imageMatch) {
      const src = imageMatch[2];
      const alt = imageMatch[1] || 'Article image';
      const isPortraitScreenshot = src.endsWith('/12th-news-1.png') || /^\/images\/news\/25th-[12]\.(png|jpe?g)$/i.test(src);
      const preserveImageRatio = isPortraitScreenshot || src.endsWith('/15th%20Oct.png') || src.endsWith('/16th-news.png') || /^\/images\/news\/14th-[123]\.png$/.test(src);
      nodes.push(
        <figure
          key={i}
          style={{
            margin: '22px auto',
            padding: '0',
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '16px',
            overflow: 'hidden',
            display: 'flex',
            justifyContent: 'center',
            maxWidth: isPortraitScreenshot ? 'fit-content' : '100%',
          }}
        >
          <a href={src} target="_blank" rel="noopener noreferrer" title="Click to view full size" style={{ display: 'block', cursor: 'zoom-in' }}>
            <img
              src={src}
              alt={alt}
              style={{
                display: 'block',
                width: preserveImageRatio ? 'auto' : '100%',
                maxWidth: isPortraitScreenshot ? 'min(300px, 100%)' : '100%',
                height: 'auto',
                maxHeight: isPortraitScreenshot ? '460px' : preserveImageRatio ? 'none' : '420px',
                objectFit: preserveImageRatio ? 'contain' : 'cover',
                background: '#f8fafc',
              }}
            />
          </a>
        </figure>
      );
      i++;
      continue;
    }

    if (htmlImageMatch) {
      const src = htmlImageMatch[1];
      nodes.push(
        <figure key={i} style={{ margin: '22px 0', padding: '0', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '16px', overflow: 'hidden' }}>
          <img src={src} alt="Article image" style={{ display: 'block', width: '100%', maxHeight: '420px', objectFit: 'cover', background: '#f8fafc' }} />
        </figure>
      );
      i++;
      continue;
    }

    // Table detection
    if (line.startsWith('|')) {
      inTable = true;
      tableBuffer.push(line);
      i++;
      continue;
    } else if (inTable) {
      flushTable();
    }

    // H1
    if (line.startsWith('# ')) {
      nodes.push(<h1 key={i} style={{ fontSize: 'clamp(22px,2.8vw,30px)', fontWeight: 800, color: '#0f172a', lineHeight: 1.2, marginBottom: '14px', marginTop: '28px' }}>{line.slice(2)}</h1>);
    }
    // H2
    else if (line.startsWith('## ')) {
      nodes.push(<h2 key={i} style={{ fontSize: 'clamp(16px,2vw,22px)', fontWeight: 800, color: '#0f172a', lineHeight: 1.25, marginBottom: '10px', marginTop: '32px', borderBottom: '2px solid #e2e8f0', paddingBottom: '8px' }}>{line.slice(3)}</h2>);
    }
    // H3
    else if (line.startsWith('### ')) {
      nodes.push(<h3 key={i} style={{ fontSize: 'clamp(14px,1.6vw,18px)', fontWeight: 700, color: '#0f172a', lineHeight: 1.3, marginBottom: '10px', marginTop: '26px' }}>{line.slice(4)}</h3>);
    }
    // H4
    else if (line.startsWith('#### ')) {
      nodes.push(<h4 key={i} style={{ fontSize: '13px', fontWeight: 700, color: '#1d4ed8', lineHeight: 1.3, marginBottom: '8px', marginTop: '20px', letterSpacing: '0.02em' }}>{line.slice(5)}</h4>);
    }
    // Blockquote
    else if (line.startsWith('> ')) {
      const content = line.slice(2);
      nodes.push(
        <blockquote key={i} style={{ borderLeft: '3px solid #2563eb', background: '#eff6ff', padding: '14px 18px', borderRadius: '0 8px 8px 0', margin: '20px 0', color: '#1e40af', fontSize: '13.5px', lineHeight: 1.65 }}>
          <span dangerouslySetInnerHTML={{ __html: content.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>') }} />
        </blockquote>
      );
    }
    // Horizontal rule
    else if (line.trim() === '---') {
      nodes.push(<hr key={i} style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: '28px 0' }} />);
    }
    // Bullet list item
    else if (line.startsWith('- ')) {
      const listItems: string[] = [];
      while (i < lines.length && lines[i].startsWith('- ')) {
        listItems.push(lines[i].slice(2));
        i++;
      }
      nodes.push(
        <ul key={`ul-${nodes.length}`} style={{ marginBottom: '16px', paddingLeft: '0', listStyle: 'none' }}>
          {listItems.map((li, idx) => (
            <li key={idx} style={{ display: 'flex', gap: '10px', marginBottom: '6px', fontSize: '13.5px', color: '#334155', lineHeight: 1.6 }}>
              <span style={{ color: '#2563eb', flexShrink: 0, marginTop: '2px' }}>▸</span>
              <span dangerouslySetInnerHTML={{ __html: li.replace(/\*\*([^*]+)\*\*/g, '<strong style="color:#0f172a">$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>') }} />
            </li>
          ))}
        </ul>
      );
      continue;
    }
    // Numbered list
    else if (/^\d+\.\s/.test(line)) {
      const listItems: string[] = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i])) {
        listItems.push(lines[i].replace(/^\d+\.\s/, ''));
        i++;
      }
      nodes.push(
        <ol key={`ol-${nodes.length}`} style={{ marginBottom: '16px', paddingLeft: '20px' }}>
          {listItems.map((li, idx) => (
            <li key={idx} style={{ marginBottom: '6px', fontSize: '13.5px', color: '#334155', lineHeight: 1.6 }}>
              <span dangerouslySetInnerHTML={{ __html: li.replace(/\*\*([^*]+)\*\*/g, '<strong style="color:#0f172a">$1</strong>').replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" style="color:#2563eb;font-weight:600;" target="_blank" rel="noopener">$1</a>') }} />
            </li>
          ))}
        </ol>
      );
      continue;
    }
    // Paragraph
    else if (line.trim().length > 0) {
      const html = line
        .replace(/\*\*([^*]+)\*\*/g, '<strong style="color:#0f172a">$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>')
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" style="color:#2563eb;font-weight:600;text-decoration:underline;text-underline-offset:2px;" target="_blank" rel="noopener">$1</a>');
      nodes.push(
        <p key={i} style={{ fontSize: '13.5px', color: '#334155', lineHeight: 1.75, marginBottom: '14px' }}>
          <span dangerouslySetInnerHTML={{ __html: html }} />
        </p>
      );
    }
    i++;
  }

  if (inTable) flushTable();
  return nodes;
}


export default async function NewsDetailPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const item = await findNewsItem(slug);
  if (!item) notFound();
  // Automated posts carry HTML the backend already sanitized; it is rendered as-is, not as Markdown.
  const bodyHtml = 'bodyHtml' in item ? item.bodyHtml : undefined;
  const [marketSnapshot, allNews] = await Promise.all([fetchMarketSnapshot(), getAllNewsItems()]);
  const marketLevels = toMarketLevels(marketSnapshot, SIDEBAR_MARKET_IDS);
  const marketStatus = marketSnapshot?.status ?? 'unavailable';
  const marketUpdatedAt = formatSnapshotTime(marketSnapshot?.snapshotUpdatedAt ?? null);
  const moreNews = allNews.filter((n) => n.slug !== item.slug).slice(0, 4);

  return (
    <div className="ds ds-page news-detail">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(newsArticleSchema(item)) }} />
      <div className="ds-container">
        <nav aria-label="Breadcrumb" className="ds-crumbs">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/news">News &amp; Insights</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{item.category}</span>
        </nav>

        <header className="ds-detail-head">
          <div className="ds-tags-row">
            {getNewsCategories(item).map(category => (
              <span key={category} className="ds-tag">{category}</span>
            ))}
            {item.dataTag && <span className="ds-tag ds-tag--line">{item.dataTag}</span>}
          </div>
          <h1 className="ds-serif ds-detail-title">{item.title}</h1>
          <p className="ds-detail-dek">{item.excerpt}</p>
          <div className="ds-detail-byline">
            <span className="ds-byline">
              <AuthorAvatar author={item.author} />
              <span>
                <span className="ds-detail-byline__name" style={{ display: 'block' }}>{item.author.name}</span>
                <span className="ds-detail-byline__role">{item.author.role} · {item.author.bureau}</span>
              </span>
            </span>
            <span className="ds-detail-byline__role">{item.date}</span>
          </div>
        </header>

        <div className="news-detail-grid">
          <article className="ds-card news-detail-article">
            {item.coverImage && !bodyHtml && !item.body.includes(item.coverImage) && (
              <div className="news-detail-cover">
                <Image
                  src={item.coverImage}
                  alt={`${item.title} cover image`}
                  width={1536}
                  height={1024}
                  priority
                  style={{ display: 'block', width: '100%', height: 'clamp(220px, 40vw, 440px)', objectFit: 'cover' }}
                />
              </div>
            )}

            {item.tags.length > 0 && (
              <div className="ds-tags-row news-detail-tags">
                {item.tags.map(tag => <span key={tag} className="ds-tag ds-tag--line">{tag}</span>)}
              </div>
            )}

            <div className="news-detail-body">
              {bodyHtml !== undefined
                ? <div className="auto-news-body" dangerouslySetInnerHTML={{ __html: bodyHtml }} />
                : renderMarkdown(item.body)}
              <p role="note" className="news-detail-disclaimer">
                <strong>Disclaimer:</strong> This briefing is market commentary for education and information only. It is not investment, trading or financial advice, and it is not a recommendation to buy or sell any security or derivative. Neither DerivionAcademy nor ISFT is registered with SEBI as an Investment Adviser or Research Analyst. Trading derivatives carries a high risk of loss.
              </p>
            </div>

            <div className="news-detail-foot">
              <span>Published by <strong>{item.author.name}</strong> on {item.date}</span>
              <Link href="/news" className="ds-link-underline">All dispatches</Link>
            </div>
          </article>

          <aside className="news-detail-aside">
            {/* Key market levels: every figure comes from the backend's stored snapshot. */}
            <section className="ds-card news-side-card" aria-labelledby="side-market-title">
              <p className="ds-market__eyebrow">Daily reference rates</p>
              <h2 id="side-market-title" className="ds-serif news-side-title">Key market levels</h2>
              {marketStatus !== 'ok' && (
                <p className="ds-market__note">
                  {marketStatus === 'unavailable'
                    ? 'Market data is currently unavailable.'
                    : marketStatus === 'stale'
                      ? 'Stale: the scheduled update has not succeeded recently.'
                      : 'Some values are unavailable or could not be refreshed.'}
                </p>
              )}
              <ul className="ds-quotes">
                {marketLevels.map((m) => {
                  const available = m.numericValue !== null;
                  const tone = m.up === true ? 'ds-up' : m.up === false ? 'ds-down' : 'ds-flat';
                  return (
                    <li key={m.id} className="news-side-quote">
                      <div style={{ minWidth: 0 }}>
                        <div className="ds-quote__name">
                          {m.label}
                          {m.stale && <span className="ds-stale">STALE</span>}
                        </div>
                        {m.dataDate && (
                          <div className="ds-quote__sub">
                            Data date: {m.dataDate}{m.sourceStatus === 'provisional' ? ' · provisional' : ''}
                          </div>
                        )}
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div className={`ds-quote__value${available ? '' : ' ds-quote__value--na'}`} style={{ fontSize: available ? 15 : 11 }}>
                          {available ? m.value : 'Unavailable'}
                        </div>
                        {available && (
                          <div className={`ds-quote__change ${tone}`}>
                            {m.up === true ? '▲ ' : m.up === false ? '▼ ' : ''}{m.change.replace(' vs previous close', '')}
                          </div>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
              <p className="ds-market__disclaimer">
                Source:{' '}
                <a href="https://snapdata.dev/docs/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--ds-blue)' }}>SnapData</a>
                {sourceSummary(marketSnapshot, SIDEBAR_MARKET_IDS)}
                {' · '}Daily closing and benchmark values, not live quotes.
                {marketUpdatedAt && <> Snapshot updated {marketUpdatedAt}.</>}
              </p>
            </section>

            {moreNews.length > 0 && (
              <section className="ds-card news-side-card" aria-labelledby="side-more-title">
                <p className="ds-market__eyebrow">Updated daily</p>
                <h2 id="side-more-title" className="ds-serif news-side-title">Latest dispatches</h2>
                <ul className="news-side-list">
                  {moreNews.map((n) => (
                    <li key={n.id}>
                      <Link href={`/news/${n.slug}`}>
                        <span className="news-side-list__date">{n.date}</span>
                        <span className="news-side-list__title">{n.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href="/news" className="ds-link-underline" style={{ alignSelf: 'flex-start' }}>All news</Link>
              </section>
            )}

            <section className="news-side-cta">
              <p className="ds-eyebrow">The Hedge Front</p>
              <p className="ds-serif news-side-cta__title">Deep-dive dispatches on derivatives, forex regulation &amp; <em>market structure.</em></p>
              <Link href="/blogs" className="ds-btn">
                <BtnLabel>Read the columns</BtnLabel>
              </Link>
            </section>
          </aside>
        </div>
      </div>

      <style>{`
        .news-detail-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 320px;
          gap: 24px;
          align-items: start;
        }
        .news-detail-article { overflow: hidden; }
        .news-detail-cover { padding: 12px 12px 0; }
        .news-detail-cover img { border-radius: 16px; }
        .news-detail-tags { padding: 18px clamp(20px, 4vw, 40px) 0; }
        .news-detail-body { padding: clamp(20px, 4vw, 40px); }
        .news-detail-disclaimer {
          margin-top: 28px;
          padding-top: 16px;
          border-top: 1px solid var(--ds-line);
          color: var(--ds-muted);
          font-size: 11.5px;
          line-height: 1.6;
        }
        .news-detail-foot {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          padding: 18px clamp(20px, 4vw, 40px);
          border-top: 1px solid var(--ds-line);
          background: var(--ds-panel-2);
          color: var(--ds-muted);
          font-size: 11px;
        }
        .news-detail-foot strong { color: var(--ds-ink); }
        .news-detail-aside {
          position: sticky;
          top: 96px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .news-side-card { display: flex; flex-direction: column; padding: 22px; }
        .news-side-title { margin: 8px 0 6px; font-size: 21px; line-height: 1.15; }
        .news-side-quote {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 12px 0;
          border-bottom: 1px solid var(--ds-line);
        }
        .news-side-quote:last-child { border-bottom: 0; }
        .news-side-list { list-style: none; margin: 6px 0 16px; padding: 0; }
        .news-side-list li { border-bottom: 1px solid var(--ds-line); }
        .news-side-list a { display: block; padding: 12px 0; }
        .news-side-list__date { display: block; color: var(--ds-muted); font-size: 10px; margin-bottom: 4px; }
        .news-side-list__title { display: block; color: var(--ds-ink); font-size: 12.5px; font-weight: 600; line-height: 1.35; }
        .news-side-list a:hover .news-side-list__title { color: var(--ds-blue-deep); }
        .news-side-cta {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 4px;
          padding: 24px 22px;
          border-radius: var(--ds-radius);
          background: var(--ds-panel);
        }
        .news-side-cta__title { margin-bottom: 16px; font-size: 18px; line-height: 1.3; color: var(--ds-ink); }
        @media (max-width: 960px) {
          .news-detail-grid { grid-template-columns: minmax(0, 1fr); }
          .news-detail-aside { position: static; }
        }
        /* Imported email HTML: match the article typography and keep fixed-width email layouts inside the column. */
        .auto-news-body {
          font-size: 14px;
          color: #334155;
          line-height: 1.75;
          overflow-wrap: anywhere;
          overflow-x: auto;
        }
        .auto-news-body p { margin-bottom: 14px; }
        .auto-news-body h1, .auto-news-body h2, .auto-news-body h3, .auto-news-body h4 {
          color: #0f172a;
          font-weight: 700;
          line-height: 1.25;
          margin: 26px 0 10px;
        }
        .auto-news-body ul, .auto-news-body ol { margin: 0 0 16px 20px; }
        .auto-news-body ul { list-style: disc; }
        .auto-news-body ol { list-style: decimal; }
        .auto-news-body a { color: var(--ds-blue); font-weight: 600; text-decoration: underline; text-underline-offset: 2px; }
        .auto-news-body img { max-width: 100% !important; height: auto !important; border-radius: 12px; }
        .auto-news-body table { max-width: 100% !important; border-collapse: collapse; }
        .auto-news-body blockquote {
          border-left: 3px solid var(--ds-blue);
          background: var(--ds-blue-soft);
          padding: 14px 18px;
          border-radius: 0 12px 12px 0;
          margin: 20px 0;
        }
      `}</style>
    </div>
  );
}
