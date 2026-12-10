'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { BtnLabel } from '@/components/DsIcons';
import { BrandLogo, HedgeFrontMark } from '@/components/BrandLogo';

const navItems = [
  { label: 'Creator Blogs', href: '/blogs' },
  { label: 'News & Insights', href: '/news' },
  { label: 'Articles', href: '/articles' },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="ds ds-nav">
      <div className="ds-container ds-nav__inner">
        <Link href="/" className="ds-nav__brand" aria-label="DerivionAcademy home">
          <BrandLogo />
        </Link>

        <nav className="ds-nav__links" aria-label="Main navigation">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="ds-nav__link"
              aria-current={isActive(item.href) ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ds-nav__actions">
          <HedgeFrontMark className="ds-nav__desk" />
          <a href="#newsletter" className="ds-btn" aria-label="Subscribe to the weekly briefing" onClick={() => setMobileOpen(false)}>
            <BtnLabel>Subscribe</BtnLabel>
          </a>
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
        </div>
      </div>

      <nav id="ds-mobile-menu" className="ds-nav__mobile" data-open={mobileOpen} aria-label="Mobile navigation">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="ds-serif ds-nav__mlink"
            aria-current={isActive(item.href) ? 'page' : undefined}
            onClick={() => setMobileOpen(false)}
          >
            {item.label}
            <span aria-hidden="true">&rarr;</span>
          </Link>
        ))}
        <div className="ds-nav__mobile-foot">
          <HedgeFrontMark />
        </div>
      </nav>
    </header>
  );
}
