interface LogoProps {
  variant?: 'color' | 'white';
  className?: string;
  logoUrl?: string;
  companyName?: string;
}

export function Logo({
  variant = 'color',
  className = '',
  logoUrl,
  companyName = 'PENTA Foreign Education',
}: LogoProps) {
  const mainColor = variant === 'white' ? '#FFFFFF' : '#12345A';
  const accentColor = '#D9A441';
  const subtitleColor = variant === 'white' ? 'rgba(255,255,255,0.75)' : '#5F7CA6';

  if (logoUrl && logoUrl.trim()) {
    return (
      <span className={`inline-flex items-center gap-2.5 ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoUrl}
          alt={companyName}
          className="h-10 w-auto max-w-[170px] object-contain"
        />
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width="40"
        height="40"
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Globe arc: longitude ellipse */}
        <circle cx="24" cy="24" r="19" stroke={mainColor} strokeWidth="2.6" />
        <ellipse
          cx="24"
          cy="24"
          rx="9"
          ry="19"
          stroke={accentColor}
          strokeWidth="2"
          opacity="0.9"
        />
        {/* Latitude lines */}
        <path
          d="M6 17h36M6 31h36"
          stroke={mainColor}
          strokeWidth="1.6"
          opacity="0.45"
        />
        {/* Compass needle pointing up-right: growth + direction */}
        <path d="M24 34V15" stroke={accentColor} strokeWidth="3" strokeLinecap="round" />
        <path d="M24 11l4.5 7h-9L24 11z" fill={accentColor} />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className="font-heading text-xl font-semibold tracking-wide"
          style={{ color: mainColor }}
        >
          PENTA
        </span>
        <span
          className="text-[10px] font-medium uppercase tracking-[0.18em]"
          style={{ color: subtitleColor }}
        >
          Foreign Education
        </span>
      </span>
    </span>
  );
}
