import type React from 'react';

export function headingId(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

/** Level-2 headings of a markdown body, for a table of contents. */
export function getHeadings(body: string): { id: string; text: string }[] {
  return body
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.startsWith('## '))
    .map((line) => {
      const text = line.replace(/^##\s+/, '');
      return { id: headingId(text), text };
    });
}

// Markdown renderer helper for clean typography on parchment background
export function renderMarkdownBody(body: string) {
  const lines = body.split('\n');
  const elements: React.ReactNode[] = [];
  let inTable = false;
  let tableRows: string[][] = [];
  let inList = false;
  let listType: 'ul' | 'ol' = 'ul';
  let listItems: string[] = [];

  const flushList = (key: string) => {
    if (!inList) return;
    if (listType === 'ol') {
      elements.push(
        <ol key={key} className="hf-ordered-list">
          {listItems.map((it, idx) => (
            <li key={idx} dangerouslySetInnerHTML={{ __html: formatInline(it) }} />
          ))}
        </ol>
      );
    } else {
      elements.push(
        <ul key={key} className="hf-unordered-list">
          {listItems.map((it, idx) => (
            <li key={idx} dangerouslySetInnerHTML={{ __html: formatInline(it) }} />
          ))}
        </ul>
      );
    }
    inList = false;
    listItems = [];
  };

  const flushTable = (key: string) => {
    if (!inTable) return;
    if (tableRows.length > 0) {
      const headerRow = tableRows[0];
      const bodyRows = tableRows.slice(1).filter((r) => !r.every((c) => c.match(/^:?-+:?$/)));
      elements.push(
        <div key={key} className="hf-table-container">
          <table className="hf-table">
            <thead>
              <tr>
                {headerRow.map((col, idx) => (
                  <th key={idx} dangerouslySetInnerHTML={{ __html: formatInline(col.trim()) }} />
                ))}
              </tr>
            </thead>
            <tbody>
              {bodyRows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((col, cIdx) => (
                    <td key={cIdx} dangerouslySetInnerHTML={{ __html: formatInline(col.trim()) }} />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    inTable = false;
    tableRows = [];
  };

  const formatInline = (text: string) => {
    return text
      // [label](https://… or /path) links, used for sources. External links open in a new tab.
      .replace(/\[([^\]]+)\]\(((?:https?:\/\/|\/)[^)\s"]+)\)/g, (_match, label: string, href: string) => (
        href.startsWith('/')
          ? `<a class="hf-link" href="${href}">${label}</a>`
          : `<a class="hf-link" href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>`
      ))
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code class="hf-code">$1</code>');
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      flushList(`list-${i}`);
      flushTable(`table-${i}`);
      continue;
    }

    // Markdown Table row
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      flushList(`list-${i}`);
      inTable = true;
      const cells = trimmed
        .slice(1, -1)
        .split('|')
        .map((c) => c.trim());
      // Skip separator row like |:---|:---|
      if (!cells.every((c) => /^:?-+:?$/.test(c))) {
        tableRows.push(cells);
      }
      continue;
    } else if (inTable) {
      flushTable(`table-${i}`);
    }

    // Numbered list (e.g., 1. Item)
    const olMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
    if (olMatch) {
      if (!inList || listType !== 'ol') {
        flushList(`list-${i}`);
        inList = true;
        listType = 'ol';
      }
      listItems.push(olMatch[2]);
      continue;
    }

    // Unordered list (e.g., - Item or ● Item)
    const ulMatch = trimmed.match(/^[-*●]\s+(.*)$/);
    if (ulMatch) {
      if (!inList || listType !== 'ul') {
        flushList(`list-${i}`);
        inList = true;
        listType = 'ul';
      }
      listItems.push(ulMatch[1]);
      continue;
    }

    // Otherwise flush list if was open
    flushList(`list-${i}`);

    // Horizontal Rule
    if (trimmed === '---') {
      elements.push(<hr key={`hr-${i}`} className="hf-divider" />);
      continue;
    }

    // Blockquote, used for "Update" notes on revised posts
    if (trimmed.startsWith('> ')) {
      flushList(`list-${i}`);
      flushTable(`table-${i}`);
      elements.push(
        <blockquote
          key={`quote-${i}`}
          className="hf-update-note"
          dangerouslySetInnerHTML={{ __html: formatInline(trimmed.replace(/^>\s+/, '')) }}
        />
      );
      continue;
    }

    // Heading 4 (Disclaimers etc.)
    if (trimmed.startsWith('#### ')) {
      elements.push(
        <h4 key={`h4-${i}`} className="hf-heading-4">
          {trimmed.replace(/^####\s+/, '')}
        </h4>
      );
      continue;
    }

    // Heading 3
    if (trimmed.startsWith('### ')) {
      elements.push(
        <h3 key={`h3-${i}`} className="hf-heading-3">
          {trimmed.replace(/^###\s+/, '')}
        </h3>
      );
      continue;
    }

    // Heading 2
    if (trimmed.startsWith('## ')) {
      elements.push(
        <h2 key={`h2-${i}`} id={headingId(trimmed.replace(/^##\s+/, ''))} className="hf-heading-2">
          {trimmed.replace(/^##\s+/, '')}
        </h2>
      );
      continue;
    }

    // Regular paragraph
    // Check if it's the disclaimer section
    const isDisclaimer = trimmed.toLowerCase().includes('this article is strictly for educational') || trimmed.toLowerCase().includes('disclaimers');
    elements.push(
      <p
        key={`p-${i}`}
        className={isDisclaimer ? 'hf-disclaimer-paragraph' : 'hf-paragraph'}
        dangerouslySetInnerHTML={{ __html: formatInline(trimmed) }}
      />
    );
  }

  flushList('list-end');
  flushTable('table-end');
  return elements;
}

