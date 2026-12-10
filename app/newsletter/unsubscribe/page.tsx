import type { Metadata } from 'next';
import NewsletterUnsubscribe from '@/components/NewsletterUnsubscribe';

export const metadata: Metadata = {
  title: 'Unsubscribe from the newsletter',
  robots: { index: false, follow: false },
};

export default async function NewsletterUnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  return (
    <div className="ds ds-page">
      <section className="ds-container" style={{ paddingTop: 'clamp(40px, 7vw, 88px)' }}>
        <div className="ds-newsletter" style={{ gridTemplateColumns: 'minmax(0, 1fr)', maxWidth: 760 }}>
          <div>
            <p className="ds-eyebrow">The Hedge Front / Email preferences</p>
            <h1 className="ds-serif ds-newsletter__title">Unsubscribe from the <em>newsletter</em></h1>
            <p className="ds-newsletter__sub">
              Would you like to unsubscribe and stop receiving the weekly market briefing?
            </p>
            <NewsletterUnsubscribe token={token ?? ''} />
          </div>
        </div>
      </section>
    </div>
  );
}
