'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/public/icon';

interface InteractiveIconBadgeProps {
  name: string;
  badgeClassName?: string;
  iconClassName?: string;
}

/**
 * Standalone icon badge that pops up smoothly on desktop hover
 * and shakes when tapped on mobile/touch devices.
 */
export function InteractiveIconBadge({
  name,
  badgeClassName = 'inline-flex h-11 w-11 items-center justify-center rounded-lg bg-navy-50 text-gold-600',
  iconClassName = 'h-5 w-5',
}: InteractiveIconBadgeProps) {
  const [shaking, setShaking] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function triggerTouchShake() {
    if (timerRef.current) clearTimeout(timerRef.current);
    setShaking(false);
    requestAnimationFrame(() => {
      setShaking(true);
      timerRef.current = setTimeout(() => setShaking(false), 500);
    });
  }

  return (
    <span
      onTouchStart={triggerTouchShake}
      onPointerDown={(e) => {
        if (e.pointerType === 'touch') triggerTouchShake();
      }}
      className={`penta-icon-badge ${badgeClassName} ${shaking ? 'animate-icon-shake' : ''}`}
    >
      <Icon name={name} className={iconClassName} />
    </span>
  );
}

interface InteractiveWhyCardProps {
  icon: string;
  title: string;
  description: string;
}

/**
 * Feature card for "Why Choose PENTA?":
 * - Desktop hover over the card or icon pops the icon badge upward smoothly.
 * - Mobile tap anywhere on the card or icon triggers a crisp shake animation on the icon.
 */
export function InteractiveWhyCard({
  icon,
  title,
  description,
}: InteractiveWhyCardProps) {
  const [shaking, setShaking] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function triggerTouchShake() {
    if (timerRef.current) clearTimeout(timerRef.current);
    setShaking(false);
    requestAnimationFrame(() => {
      setShaking(true);
      timerRef.current = setTimeout(() => setShaking(false), 500);
    });
  }

  return (
    <div
      onTouchStart={triggerTouchShake}
      onPointerDown={(e) => {
        if (e.pointerType === 'touch') triggerTouchShake();
      }}
      className="group rounded-xl border border-navy-100 bg-white p-6 text-charcoal shadow-sm transition hover:border-gold-300 hover:shadow-md"
    >
      <span
        className={`penta-icon-badge inline-flex h-11 w-11 items-center justify-center rounded-lg bg-navy-50 text-gold-600 ${
          shaking ? 'animate-icon-shake' : ''
        }`}
      >
        <Icon name={icon || 'compass'} className="h-5 w-5" />
      </span>
      <h3 className="mt-4 text-base font-semibold text-navy-700">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
    </div>
  );
}

interface InteractiveLinkCardProps {
  href: string;
  icon: string;
  badgeClassName: string;
  iconClassName?: string;
  cardClassName: string;
  children: React.ReactNode;
}

/**
 * Link card (used for Our Services, Popular Courses, AI Student Corner):
 * - Desktop hover over the card or icon pops the icon upward smoothly.
 * - Mobile tap anywhere on the card or icon immediately shakes the icon.
 */
export function InteractiveLinkCard({
  href,
  icon,
  badgeClassName,
  iconClassName = 'h-5 w-5',
  cardClassName,
  children,
}: InteractiveLinkCardProps) {
  const [shaking, setShaking] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function triggerTouchShake() {
    if (timerRef.current) clearTimeout(timerRef.current);
    setShaking(false);
    requestAnimationFrame(() => {
      setShaking(true);
      timerRef.current = setTimeout(() => setShaking(false), 500);
    });
  }

  return (
    <Link
      href={href}
      onTouchStart={triggerTouchShake}
      onPointerDown={(e) => {
        if (e.pointerType === 'touch') triggerTouchShake();
      }}
      className={`group ${cardClassName}`}
    >
      <span
        className={`penta-icon-badge ${badgeClassName} ${shaking ? 'animate-icon-shake' : ''}`}
      >
        <Icon name={icon} className={iconClassName} />
      </span>
      {children}
    </Link>
  );
}

interface InteractiveDestinationCardProps {
  href: string;
  className: string;
  children: React.ReactNode;
}

/**
 * Destination card wrapper:
 * - Desktop hover pops the card smoothly upward with elevation & subtle scale.
 * - Mobile tap triggers a crisp shake animation on the card.
 */
export function InteractiveDestinationCard({
  href,
  className,
  children,
}: InteractiveDestinationCardProps) {
  const [shaking, setShaking] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function triggerTouchShake() {
    if (timerRef.current) clearTimeout(timerRef.current);
    setShaking(false);
    requestAnimationFrame(() => {
      setShaking(true);
      timerRef.current = setTimeout(() => setShaking(false), 500);
    });
  }

  return (
    <Link
      href={href}
      onTouchStart={triggerTouchShake}
      onPointerDown={(e) => {
        if (e.pointerType === 'touch') triggerTouchShake();
      }}
      className={`group penta-dest-card ${className} ${shaking ? 'animate-icon-shake' : ''}`}
    >
      {children}
    </Link>
  );
}

interface InteractiveTouchIconCardProps {
  icon: string;
  badgeClassName: string;
  iconClassName?: string;
  cardClassName: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Non-link card with interactive icon badge (used in Courses Directory where
 * cards contain multiple inner links/CTAs):
 * - Desktop hover anywhere on the card pops the icon upward smoothly.
 * - Mobile tap anywhere on the card immediately shakes the icon.
 */
export function InteractiveTouchIconCard({
  icon,
  badgeClassName,
  iconClassName = 'h-6 w-6',
  cardClassName,
  headerRight,
  children,
}: InteractiveTouchIconCardProps) {
  const [shaking, setShaking] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function triggerTouchShake() {
    if (timerRef.current) clearTimeout(timerRef.current);
    setShaking(false);
    requestAnimationFrame(() => {
      setShaking(true);
      timerRef.current = setTimeout(() => setShaking(false), 500);
    });
  }

  return (
    <div
      onTouchStart={triggerTouchShake}
      onPointerDown={(e) => {
        if (e.pointerType === 'touch') triggerTouchShake();
      }}
      className={`group ${cardClassName}`}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={`penta-icon-badge ${badgeClassName} ${shaking ? 'animate-icon-shake' : ''}`}
        >
          <Icon name={icon} className={iconClassName} />
        </span>
        {headerRight}
      </div>
      {children}
    </div>
  );
}
