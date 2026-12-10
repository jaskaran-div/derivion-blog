/**
 * DerivionAcademy logo: a rising market curve (navy), the tangent that touches it (blue)
 * and the point where they meet (the decision). Plus the "Derivion*Academy*" wordmark.
 */
export function LogoMark({ className, mono = false }: { className?: string; mono?: boolean }) {
  const navy = mono ? 'currentColor' : '#0F172A';
  const blue = mono ? 'currentColor' : '#1D4ED8';
  return (
    <svg className={className} viewBox="0 0 100 100" fill="none" aria-hidden="true" focusable="false">
      {/* The curve: the market */}
      <path
        d="M9 80 C 28 79.5, 41 76, 51 68.5 C 64 58.5, 74 38, 79.5 9"
        stroke={navy}
        strokeWidth="8.5"
        strokeLinecap="round"
      />
      {/* The tangent: the derivative */}
      <path d="M22 92 L 90 52.5" stroke={blue} strokeWidth="4.5" strokeLinecap="round" />
      {/* The point: the decision (white ring separates it from the curve) */}
      <circle cx="49.5" cy="69.5" r="7.5" fill={blue} stroke="#ffffff" strokeWidth="3.5" />
    </svg>
  );
}

export function BrandLogo({ className = '' }: { className?: string }) {
  return (
    <span className={`ds-logo ${className}`}>
      <LogoMark className="ds-logo__mark" />
      <span className="ds-logo__type">
        Derivion<em>Academy</em>
      </span>
    </span>
  );
}

/** The Hedge Front blog mark (same lockup as the blog pages), shown as a badge, not a link. */
export function HedgeFrontMark({ className = '', decorative = false }: { className?: string; decorative?: boolean }) {
  return (
    <span
      className={`ds-hf ${className}`}
      {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': 'The Hedge Front, blog by ISFT' })}
    >
      <span className="ds-hf__the" aria-hidden="true">THE</span>
      <span className="ds-hf__main" aria-hidden="true">Hedge</span>
      <span className="ds-hf__foot" aria-hidden="true">
        <span className="ds-hf__front">FRONT</span>
        <span className="ds-hf__by">BLOG BY ISFT</span>
      </span>
    </span>
  );
}

/** Byline avatar: The Hedge Front's posts show its logo; other authors show their initials. */
export function AuthorAvatar({ author }: { author: { name: string; initials: string } }) {
  if (author.initials === 'HF' || /hedge front/i.test(author.name)) {
    // The author's name sits right beside it, so the mark is decorative here.
    return <HedgeFrontMark className="ds-hf--avatar" decorative />;
  }
  return <span className="ds-avatar" aria-hidden="true">{author.initials}</span>;
}
