import Link from 'next/link';
import type { CSSProperties, MouseEventHandler, ReactNode } from 'react';

export type RectangleButtonVariant = 'launch-button';
export type RectangleButtonMode = 'dark' | 'light';
export type RectangleButtonSize = 'xs' | 'sm' | 'md' | 'lg';
export type RectangleButtonTone = 'gold' | 'navy';

export interface RectangleButtonsProps {
  variant?: RectangleButtonVariant;
  mode?: RectangleButtonMode;
  tone?: RectangleButtonTone;
  hue?: number;
  saturation?: number;
  brightness?: number;
  size?: RectangleButtonSize;
  fullWidth?: boolean;
  showIcon?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  children?: ReactNode;
  href?: string;
  external?: boolean;
  target?: string;
  rel?: string;
  as?: 'button' | 'label';
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  onClick?: MouseEventHandler<HTMLButtonElement | HTMLAnchorElement>;
  className?: string;
  surfaceClassName?: string;
  style?: CSSProperties;
  title?: string;
  'aria-label'?: string;
}

const SIZE_CLASSES: Record<
  RectangleButtonSize,
  { surface: string; text: string; icon: string }
> = {
  xs: {
    surface: 'px-3.5 py-1.5 gap-1.5',
    text: 'text-xs font-semibold tracking-tight',
    icon: 'w-3.5 h-3.5',
  },
  sm: {
    surface: 'px-4 py-2 gap-2',
    text: 'text-xs font-semibold tracking-tight',
    icon: 'w-3.5 h-3.5',
  },
  md: {
    surface: 'px-6 py-3 gap-2.5',
    text: 'text-sm font-semibold tracking-tight',
    icon: 'w-4 h-4',
  },
  lg: {
    surface: 'px-8 py-4 gap-3',
    text: 'text-base sm:text-lg font-medium tracking-tight',
    icon: 'w-5 h-5',
  },
};

const TONE_CLASSES: Record<
  RectangleButtonTone,
  { ring: string; aura: string; cap: string }
> = {
  gold: {
    ring: 'focus-visible:ring-amber-300',
    aura: '-inset-1 group-hover/btn:opacity-75 transition duration-500 bg-amber-500/40 opacity-40 rounded-full absolute blur pointer-events-none',
    cap: 'bg-gradient-to-b from-amber-200 via-amber-300 to-amber-500 text-amber-950 shadow-[0_0_0_1px_rgba(251,191,36,0.5),0_4px_0_#b45309,0_10px_15px_-3px_rgba(0,0,0,0.5)] active:translate-y-[2px] group-active/btn:translate-y-[2px] active:shadow-[0_0_0_1px_rgba(251,191,36,0.5),0_2px_0_#b45309] group-active/btn:shadow-[0_0_0_1px_rgba(251,191,36,0.5),0_2px_0_#b45309]',
  },
  navy: {
    ring: 'focus-visible:ring-navy-300',
    aura: '-inset-1 group-hover/btn:opacity-75 transition duration-500 bg-[#2A4A70]/50 opacity-40 rounded-full absolute blur pointer-events-none',
    cap: 'bg-gradient-to-b from-[#234C78] via-[#12345A] to-[#0B223C] text-white shadow-[0_0_0_1px_rgba(95,124,166,0.5),0_4px_0_#061220,0_10px_15px_-3px_rgba(0,0,0,0.5)] active:translate-y-[2px] group-active/btn:translate-y-[2px] active:shadow-[0_0_0_1px_rgba(95,124,166,0.5),0_2px_0_#061220] group-active/btn:shadow-[0_0_0_1px_rgba(95,124,166,0.5),0_2px_0_#061220]',
  },
};

/**
 * ThreeUI `<RectangleButtons variant="launch-button" />`
 * Canonical source: `components/effects/rectangle-buttons/sources/launch-button.html`
 * SHA-256: `db8303b70c0322d0c7877b32e8230ce906111ee746fa5460f8aeedf59915a900`
 */
export function RectangleButtons({
  variant = 'launch-button',
  mode = 'dark',
  tone = 'gold',
  hue = 0,
  saturation = 1,
  brightness = 1,
  size = 'md',
  fullWidth = false,
  leadingIcon,
  trailingIcon,
  children = 'Initialize Launch',
  href,
  external,
  target,
  rel,
  as = 'button',
  type = 'button',
  disabled = false,
  onClick,
  className = '',
  surfaceClassName = '',
  style,
  title,
  'aria-label': ariaLabel,
}: RectangleButtonsProps) {
  const sizing = SIZE_CLASSES[size];
  const palette = TONE_CLASSES[tone];

  const hasColorFilter = hue !== 0 || saturation !== 1 || brightness !== 1;
  const filterParts: string[] = [];
  if (hue !== 0) filterParts.push(`hue-rotate(${hue}deg)`);
  if (saturation !== 1) filterParts.push(`saturate(${saturation})`);
  if (brightness !== 1) filterParts.push(`brightness(${brightness})`);

  const mergedStyle: CSSProperties | undefined = hasColorFilter
    ? {
        ...style,
        filter: [style?.filter, ...filterParts].filter(Boolean).join(' '),
      }
    : style;

  const wrapperClass = [
    'penta-launch-btn group/btn relative inline-flex cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900 rounded-full',
    palette.ring,
    fullWidth ? 'w-full' : '',
    disabled ? 'pointer-events-none opacity-60' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const capClass = [
    'relative rounded-full flex items-center justify-center transition-all duration-150',
    palette.cap,
    fullWidth ? 'w-full' : '',
    sizing.surface,
    surfaceClassName,
  ]
    .filter(Boolean)
    .join(' ');

  const innerContent = (
    <>
      <span aria-hidden="true" className={palette.aura} />
      <span className={capClass}>
        {leadingIcon}
        <span className={`inline-flex items-center gap-2 ${sizing.text}`}>{children}</span>
        {trailingIcon}
      </span>
    </>
  );

  const dataAttrs = {
    'data-threeui-component': 'RectangleButtons',
    'data-threeui-variant': variant,
    'data-threeui-mode': mode,
    'data-threeui-tone': tone,
  };

  if (href) {
    const isExternalLink =
      external ??
      (href.startsWith('http://') ||
        href.startsWith('https://') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:'));

    if (isExternalLink) {
      return (
        <a
          href={href}
          target={target ?? '_blank'}
          rel={rel ?? 'noopener noreferrer'}
          onClick={onClick as MouseEventHandler<HTMLAnchorElement> | undefined}
          className={wrapperClass}
          style={mergedStyle}
          title={title}
          aria-label={ariaLabel}
          {...dataAttrs}
        >
          {innerContent}
        </a>
      );
    }

    return (
      <Link
        href={href}
        onClick={onClick as MouseEventHandler<HTMLAnchorElement> | undefined}
        className={wrapperClass}
        style={mergedStyle}
        title={title}
        aria-label={ariaLabel}
        {...dataAttrs}
      >
        {innerContent}
      </Link>
    );
  }

  if (as === 'label') {
    return (
      <label
        className={wrapperClass}
        style={mergedStyle}
        title={title}
        aria-label={ariaLabel}
        {...dataAttrs}
      >
        {innerContent}
      </label>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick as MouseEventHandler<HTMLButtonElement> | undefined}
      className={wrapperClass}
      style={mergedStyle}
      title={title}
      aria-label={ariaLabel}
      {...dataAttrs}
    >
      {innerContent}
    </button>
  );
}

export const LaunchButton = RectangleButtons;
export default RectangleButtons;
