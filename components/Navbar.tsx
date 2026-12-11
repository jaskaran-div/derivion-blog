'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { BrandLogo, HedgeFrontMark } from '@/components/BrandLogo';

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'News & Insights', href: '/news' },
  { label: 'Creator Blogs', href: '/blogs' },
  { label: 'Articles', href: '/articles' },
];

const today = () =>
  new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="ds np-head">
      <div className="np-topbar">
        <div className="ds-container np-topbar__inner">
          {/* Rendered on the server and again in the browser; the two only differ across midnight. */}
          <span suppressHydrationWarning>{today()}</span>
          <span className="np-topbar__mid">Market briefings · Regulatory explainers · Trading education</span>
          <a href="mailto:info@derivion.in" className="np-topbar__link">info@derivion.in</a>
        </div>
      </div>

      <div className="ds-container np-mast">
        <div className="np-mast__side">
          <button
            type="button"
            className="ds-nav__burger"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            aria-controls="ds-mobile-menu"
            onClick={() => setMobileOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>
          <a href="#newsletter" className="np-btn-dark np-mast__sub" onClick={() => setMobileOpen(false)}>
            Newsletter
          </a>
        </div>

        <Link href="/" className="np-mast__brand" aria-label="DerivionAcademy home">
          <BrandLogo />
        </Link>

        <div className="np-mast__side np-mast__side--end">
          <HedgeFrontMark className="np-mast__hf" />
        </div>
      </div>

      <nav className="np-navrow" aria-label="Main navigation">
        <div className="ds-container np-navrow__inner">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="np-navrow__link"
              aria-current={isActive(item.href) ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
          <a href="#newsletter" className="np-navrow__cta">Subscribe</a>
        </div>
      </nav>

      <nav id="ds-mobile-menu" className="ds-nav__mobile" data-open={mobileOpen} aria-label="Mobile navigation">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="ds-nav__mlink"
            aria-current={isActive(item.href) ? 'page' : undefined}
            onClick={() => setMobileOpen(false)}
          >
            {item.label}
            <span aria-hidden="true">&rarr;</span>
          </Link>
        ))}
        <a href="#newsletter" className="ds-nav__mlink" onClick={() => setMobileOpen(false)}>
          Subscribe to the newsletter
          <span aria-hidden="true">&rarr;</span>
        </a>
        <div className="ds-nav__mobile-foot">
          <HedgeFrontMark />
        </div>
      </nav>
    </header>
  );
}
