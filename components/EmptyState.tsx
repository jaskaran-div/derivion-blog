import Link from 'next/link';
import { BtnLabel } from '@/components/DsIcons';

interface EmptyStateProps {
  title?: string;
  description?: string;
  categoryName?: string;
  sectionName?: string;
  actionText?: string;
  actionHref?: string;
}

export default function EmptyState({
  title = 'We are gathering interesting and latest info for you',
  description = 'Our research fellows, economists, and market analysts are actively curating and validating comprehensive treatises, dispatches, and quantitative models for this vertical. Check back shortly or explore our live publications.',
  categoryName,
  sectionName,
  actionText = 'Explore latest blogs',
  actionHref = '/blogs',
}: EmptyStateProps) {
  return (
    <div
      className="ds-card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 14,
        margin: '8px 0 24px',
        padding: 'clamp(36px, 6vw, 72px) clamp(20px, 4vw, 48px)',
        textAlign: 'center',
        background: 'var(--ds-panel-2)',
        boxShadow: 'none',
      }}
    >
      <span className="ds-tag">
        {sectionName ? `${sectionName} · ` : ''}Editorial desk in progress
      </span>

      <h2 className="ds-serif" style={{ maxWidth: 640, fontSize: 'clamp(24px, 3vw, 32px)', lineHeight: 1.15, color: 'var(--ds-ink)' }}>
        {categoryName ? <>Gathering dispatches for <em>{categoryName}</em></> : title}
      </h2>

      <p style={{ maxWidth: 560, color: 'var(--ds-ink-2)', fontSize: 13, lineHeight: 1.65 }}>
        {description}
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: 10 }}>
        <Link href={actionHref} className="ds-btn">
          <BtnLabel>{actionText.replace(/\s*→\s*$/, '')}</BtnLabel>
        </Link>
        <Link href="/" className="ds-btn ds-btn--plain ds-btn--ghost">
          Return to home
        </Link>
      </div>
    </div>
  );
}
