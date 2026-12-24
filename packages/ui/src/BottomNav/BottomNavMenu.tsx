'use client';

import { forwardRef, useId, type AnchorHTMLAttributes, type ElementType, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { IconArrowRight } from '@ladom/icons';
import { Badge } from '../Badge/Badge';
import styles from './BottomNavMenu.module.css';

// Not drawn in Figma yet: built from the existing parts. The page behind the last item ("More") of
// a BottomNav: the pages that do not fit in the bar, as rows in one card per section, each under its
// section title.

export type BottomNavMenuProps = HTMLAttributes<HTMLElement>;

/** The menu page of a BottomNav: BottomNavMenuSections of BottomNavMenuItems. Name it with aria-label. */
export const BottomNavMenu = forwardRef<HTMLElement, BottomNavMenuProps>(function BottomNavMenu({ className, ...rest }, ref) {
  return <nav ref={ref} className={[styles.menu, className].filter(Boolean).join(' ')} {...rest} />;
});

export type BottomNavMenuSectionProps = Omit<HTMLAttributes<HTMLElement>, 'title'> & {
  /** The heading above the card; the same as in the side menu. */
  title?: ReactNode;
  /** The heading's level (the HTML tag). */
  headingLevel?: 2 | 3 | 4;
};

/** A titled card of rows. */
export const BottomNavMenuSection = forwardRef<HTMLElement, BottomNavMenuSectionProps>(function BottomNavMenuSection(
  { title, headingLevel = 2, className, children, ...rest },
  ref,
) {
  const id = useId();
  const Heading = `h${headingLevel}` as const;
  return (
    <section ref={ref} className={[styles.section, className].filter(Boolean).join(' ')} aria-labelledby={title != null ? id : undefined} {...rest}>
      {title != null && (
        <Heading id={id} className={styles.title}>
          {title}
        </Heading>
      )}
      <ul className={styles.card}>{children}</ul>
    </section>
  );
});

export type BottomNavMenuItemProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  /** The element, e.g. a router's Link, or "button" for a row that opens something; an <a> by default. */
  as?: ElementType;
  type?: string;
  /** An icon element, 20px. */
  icon?: ReactNode;
  /** A line under the label. */
  subtitle?: ReactNode;
  /** A count or a short note, drawn as a Tiny Badge. */
  badge?: ReactNode;
  disabled?: boolean;
};

/** A row of the menu: a link with an arrow at its end. */
export const BottomNavMenuItem = forwardRef<HTMLAnchorElement, BottomNavMenuItemProps>(function BottomNavMenuItem(
  { as: Tag = 'a', icon, subtitle, badge, disabled = false, href, className, children, onClick, ...rest },
  ref,
) {
  // A router's Link needs an href, so a disabled row is always a plain link without one.
  const Element = disabled && Tag !== 'button' ? 'a' : Tag;
  return (
    <li className={styles.cell}>
      <Element
        ref={ref}
        className={[styles.row, styles.link, className].filter(Boolean).join(' ')}
        href={disabled ? undefined : href}
        role={disabled && Element === 'a' ? 'link' : undefined}
        aria-disabled={disabled || undefined}
        onClick={disabled ? (e: MouseEvent<HTMLAnchorElement>) => e.preventDefault() : onClick}
        {...rest}
      >
        {icon != null && (
          <span className={styles.icon} aria-hidden="true">
            {icon}
          </span>
        )}
        <span className={styles.texts}>
          <span className={styles.label}>{children}</span>
          {subtitle != null && <span className={styles.subtitle}>{subtitle}</span>}
        </span>
        {badge != null && (typeof badge === 'string' || typeof badge === 'number' ? <Badge size="tiny" tone="secondary">{badge}</Badge> : badge)}
        {href != null && !disabled && (
          <span className={styles.arrow} aria-hidden="true">
            <IconArrowRight />
          </span>
        )}
      </Element>
    </li>
  );
});
