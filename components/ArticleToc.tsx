'use client';

import { useEffect, useState } from 'react';

interface Heading {
  id: string;
  text: string;
}

/** Table of contents that highlights the section currently being read. */
export default function ArticleToc({ headings }: { headings: Heading[] }) {
  const [activeId, setActiveId] = useState(headings[0]?.id ?? '');

  useEffect(() => {
    const update = () => {
      // The active section is the last heading that has scrolled above this line.
      const line = 140;
      let current = headings[0]?.id ?? '';
      for (const h of headings) {
        const el = document.getElementById(h.id);
        if (el && el.getBoundingClientRect().top <= line) current = h.id;
      }
      // At the very bottom, the last section is the one being read.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = headings[headings.length - 1]?.id ?? current;
      }
      setActiveId(current);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [headings]);

  return (
    <aside className="art-toc" aria-label="In this article">
      <div className="art-toc__label">In this article</div>
      <ol>
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              className={h.id === activeId ? 'is-active' : undefined}
              aria-current={h.id === activeId ? 'location' : undefined}
              onClick={() => setActiveId(h.id)}
            >
              {h.text.replace(/^\d+\.\s*/, '')}
            </a>
          </li>
        ))}
      </ol>
    </aside>
  );
}
