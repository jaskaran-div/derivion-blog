'use client';

import { useState } from 'react';
import type { MarketLevel, MarketSnapshot } from '@/lib/marketSnapshot';
import { formatSnapshotTime, toMarketLevels } from '@/lib/marketSnapshot';

// Every figure on this card comes from the backend's stored snapshot (fetched on the server).
// Instruments without a verified, redistributable source are deliberately not shown.

type MarketCategory = 'rates' | 'commodities' | 'currencies';

const CATEGORIES: Array<{ key: MarketCategory; label: string; ids: string[] }> = [
  { key: 'rates', label: 'US Treasury Yields', ids: ['UST2Y', 'UST10Y'] },
  { key: 'commodities', label: 'Crude Oil', ids: ['BRENT', 'WTI'] },
  { key: 'currencies', label: 'Forex & Currencies', ids: ['USDINR', 'EURUSD', 'GBPUSD', 'USDJPY'] },
];

const BADGES: Record<string, string> = {
  UST2Y: '%',
  UST10Y: '%',
  BRENT: '$',
  WTI: '$',
  USDINR: '₹',
  EURUSD: '€',
  GBPUSD: '£',
  USDJPY: '¥',
};

function QuoteRow({ item }: { item: MarketLevel }) {
  const available = item.numericValue !== null;
  const tone = item.up === true ? 'ds-up' : item.up === false ? 'ds-down' : 'ds-flat';
  const shortChange = item.change.replace(' vs previous close', '');
  const sub = available
    ? [item.previousValue ? `Prev ${item.previousValue}` : null, item.dataDate].filter(Boolean).join(' · ')
    : 'Awaiting data';

  return (
    <li className="ds-quote">
      <span className="ds-quote__badge" aria-hidden="true">{BADGES[item.id] ?? '•'}</span>
      <div style={{ minWidth: 0 }}>
        <div className="ds-quote__name">
          {item.label}
          {item.stale && <span className="ds-stale">STALE</span>}
        </div>
        <div className="ds-quote__sub">
          {sub}
          {available && item.sourceStatus === 'provisional' && <span title="Provisional value from the source"> · prov.</span>}
        </div>
      </div>
      <div style={{ textAlign: 'right' }}>
        <div className={`ds-quote__value${available ? '' : ' ds-quote__value--na'}`}>
          {available ? item.value : 'Unavailable'}
        </div>
        {available && (
          <div className={`ds-quote__change ${tone}`}>
            {item.up === true ? '▲ ' : item.up === false ? '▼ ' : ''}
            {shortChange}
          </div>
        )}
      </div>
    </li>
  );
}

export default function MarketChartsSection({ snapshot }: { snapshot: MarketSnapshot | null }) {
  const [activeCategory, setActiveCategory] = useState<MarketCategory>('currencies');
  const category = CATEGORIES.find((candidate) => candidate.key === activeCategory) ?? CATEGORIES[0];
  const rows = toMarketLevels(snapshot, category.ids);
  const updatedAt = formatSnapshotTime(snapshot?.snapshotUpdatedAt ?? null);
  const status = snapshot?.status ?? 'unavailable';
  // One source line for the visible rows (deduplicated), instead of a link on every row.
  const sources = [...new Map(
    rows.filter((r) => r.sourceName).map((r) => [r.sourceName as string, { name: r.sourceName as string, url: r.sourceUrl }]),
  ).values()];

  return (
    <section aria-labelledby="mkt-section-title" className="ds-card ds-market">
      <p className="ds-market__eyebrow">Derivion Academy desk wire · Daily reference rates</p>
      <h2 id="mkt-section-title" className="ds-serif ds-market__title">Market data</h2>

      <div className="ds-tabs" role="group" aria-label="Filter market asset classes">
        {CATEGORIES.map((btn) => (
          <button
            key={btn.key}
            type="button"
            className="ds-tab"
            aria-pressed={activeCategory === btn.key}
            onClick={() => setActiveCategory(btn.key)}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {updatedAt && <p className="ds-market__updated">Snapshot updated {updatedAt}</p>}

      {status === 'unavailable' && (
        <p className="ds-market__note">Market data is currently unavailable. No figures are shown until the next successful update.</p>
      )}
      {status === 'stale' && (
        <p className="ds-market__note">Stale: the scheduled update has not succeeded recently. Values below are from the last successful snapshot.</p>
      )}

      <ul className="ds-quotes" aria-live="polite">
        {rows.map((item) => <QuoteRow key={item.id} item={item} />)}
      </ul>

      {sources.length > 0 && (
        <p className="ds-market__sources">
          Sources:{' '}
          {sources.map((src, i) => (
            <span key={src.name}>
              {i > 0 && ', '}
              {src.url ? <a href={src.url} target="_blank" rel="noopener noreferrer">{src.name}</a> : src.name}
            </span>
          ))}
        </p>
      )}

      <p className="ds-market__disclaimer">
        Daily reference values, not live quotes: US Treasury par yields, EIA physical spot crude (published several
        days late, so it can differ from Brent/WTI futures), and ECB euro reference rates cross-rated to USD pairs.
        Collected via SnapData. Not financial advice.
      </p>
    </section>
  );
}
