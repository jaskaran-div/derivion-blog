import Link from 'next/link';
import NewsletterSignup from '@/components/NewsletterSignup';
import { ArrowUpRight, BtnLabel } from '@/components/DsIcons';
import BackToTop from '@/components/BackToTop';

const departments = [
  { name: 'The Hedge Front', href: '/blogs' },
  { name: 'Regulatory Intelligence', href: '/blogs/why-forex-dreams-need-a-legal-reality-check' },
  { name: 'Exchange Infrastructure', href: '/blogs/how-to-resurrect-a-stock-exchange-the-kolkata-way' },
  { name: 'Risk & Clearing Desks', href: '/blogs/why-the-calcutta-stock-exchange-died-so-gift-city-could-fly' },
  { name: 'Quantitative Education', href: '/blogs/the-great-employability-reset-bridging-the-experience-paradox-in-financial-education' },
];

const quickLinks = [
  { name: 'Creator Blogs', href: '/blogs' },
  { name: 'News & Insights', href: '/news' },
  { name: 'Articles', href: '/articles' },
];

export default function Footer() {
  return (
    <footer className="ds ds-footer">
      <div className="ds-container">
        <section id="newsletter" className="ds-newsletter" aria-labelledby="ds-newsletter-title">
          <div>
            <p className="ds-eyebrow">The Hedge Front / Weekly briefing</p>
            <h2 id="ds-newsletter-title" className="ds-serif ds-newsletter__title">
              Market intelligence, <em>delivered.</em>
            </h2>
            <p className="ds-newsletter__sub">Get our latest analysis in your inbox every Friday.</p>
          </div>
          <NewsletterSignup />
        </section>

        <div className="ds-footer__panel">
          <div className="ds-footer__top">
            <span className="ds-footer__badge">
              <span className="ds-dot" aria-hidden="true" />
              The Hedge Front · Powered by ISFT
            </span>
            <BackToTop />
          </div>

          <Link href="/" className="ds-serif ds-footer__wordmark" aria-label="DerivionAcademy home">
            DerivionAcademy
          </Link>

          <p className="ds-serif ds-footer__tagline">
            Market briefings, regulatory explainers and trading education <em>from the ISFT research desk.</em>
          </p>

          <div className="ds-footer__cols">
            <div className="ds-footer__col">
              <h3 className="ds-footer__heading">Active desks</h3>
              <ul className="ds-footer__list">
                {departments.map((d) => (
                  <li key={d.name}><Link href={d.href}>{d.name}</Link></li>
                ))}
              </ul>
            </div>

            <div className="ds-footer__col">
              <h3 className="ds-footer__heading">Chronicle verticals</h3>
              <ul className="ds-footer__list">
                {quickLinks.map((q) => (
                  <li key={q.name}><Link href={q.href}>{q.name}</Link></li>
                ))}
              </ul>
            </div>

            <div className="ds-footer__col">
              <h3 className="ds-footer__heading">Contact</h3>
              <ul className="ds-footer__list">
                <li className="ds-footer__text">ISFT research desk</li>
                <li>
                  <a href="mailto:info@derivion.in" className="ds-footer__mail">
                    info@derivion.in <ArrowUpRight size={10} />
                  </a>
                </li>
              </ul>
            </div>

            <div className="ds-footer__col">
              <h3 className="ds-footer__heading">Weekly briefing</h3>
              <p className="ds-footer__text" style={{ marginBottom: 14 }}>
                Get our latest analysis in your inbox every Friday.
              </p>
              <a href="#newsletter" className="ds-btn">
                <BtnLabel>Subscribe</BtnLabel>
              </a>
            </div>
          </div>

          <div className="ds-footer__bottom">
            <p>
              Commentary and education only, not investment advice. Neither DerivionAcademy nor ISFT is a
              SEBI-registered Investment Adviser or Research Analyst.
            </p>
            <p>© {new Date().getFullYear()} DERIVIONACADEMY.IN. All rights reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
