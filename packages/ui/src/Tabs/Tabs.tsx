'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { IconArrowBottom, IconArrowTop, IconInfo } from '@ladom/icons';
import { Badge, type BadgeTone } from '../Badge/Badge';
import { Cell } from '../Cell/Cell';
import { Dropdown } from '../Dropdown/Dropdown';
import { useUnclipped } from '../Floating/useUnclipped';
import styles from './Tabs.module.css';

// Figma: Components / Tab (node 99:14457) with Tab Item (99:14488). variant = Tab Item Type
// (Primary underline, Secondary pills, Button), align = Align, border = Border Bottom,
// badge / info = Badge / Info; badgeTone = the nested Badge's 💅 Style. Follows the WAI-ARIA tabs pattern: arrow keys, Home and End move
// and select. Give items content to render the active tab panel. When the tabs do not fit, the
// ones at the end move into a "More" menu (Dropdown with Cells) after the row; More looks active
// while the active tab is in it. The menu is not drawn in Figma.
// Tabs in tabs: give an item its own items and, while it is active, a second row of tabs opens
// under the first (Primary -> Secondary -> Button by default, subVariant changes it). Values are
// unique across both rows; value / onChange carry the inner tab's value, and a parent tab reopens
// on the inner tab that was picked last. Not drawn in Figma as one part: both rows are Tab types.
export type TabsItem = {
  value: string;
  label: ReactNode;
  /** Count in a Micro badge after the label. */
  badge?: ReactNode;
  /** Tone of the badge, e.g. `warning` for counts that need attention. */
  badgeTone?: BadgeTone;
  /** Shows the info icon after the label. */
  info?: boolean;
  disabled?: boolean;
  /** Panel content of the tab. */
  content?: ReactNode;
  /** Inner tabs: a second row under this tab while it is active. */
  items?: TabsItem[];
};

export type TabsProps = Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> & {
  items: TabsItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  variant?: 'primary' | 'secondary' | 'button';
  align?: 'start' | 'center' | 'end';
  /** Draws the surface/level-3 line under the tabs. */
  border?: boolean;
  /** Type of the inner row of tabs; one step quieter than variant by default. */
  subVariant?: 'primary' | 'secondary' | 'button';
  /** Label of the menu that holds the tabs that do not fit. */
  moreLabel?: ReactNode;
};

const QUIETER = { primary: 'secondary', secondary: 'button', button: 'button' } as const;

const contains = (item: TabsItem, v: string | undefined): boolean => item.value === v || !!item.items?.some((c) => contains(c, v));

// The tab a parent opens on: the inner tab picked last (memo), else the first enabled one.
const leafOf = (item: TabsItem, memo?: string): string => {
  if (!item.items?.length) return item.value;
  const next = (memo ? item.items.find((c) => contains(c, memo) && !c.disabled) : undefined) ?? item.items.find((c) => !c.disabled) ?? item.items[0]!;
  return leafOf(next, memo);
};

const resolve = (items: TabsItem[], v: string | undefined): string | undefined => {
  const top = items.find((i) => contains(i, v));
  if (!top) return v;
  return top.value === v ? leafOf(top) : v;
};

// Layout effects do not run on the server; this keeps React quiet there.
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export function Tabs({
  items,
  value,
  defaultValue,
  onChange,
  variant = 'primary',
  subVariant,
  align = 'start',
  border = false,
  moreLabel = 'More',
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  ...rest
}: TabsProps) {
  const uid = useId();
  const [inner, setInner] = useState(() => resolve(items, defaultValue ?? items.find((i) => !i.disabled)?.value));
  // The selected tab, always an inner one when the active tab has inner tabs.
  const current = resolve(items, value ?? inner);
  const list = useRef<HTMLDivElement>(null);
  const active = items.find((i) => contains(i, current));
  const memo = useRef<Record<string, string>>({});
  if (active?.items?.length && current) memo.current[active.value] = current;

  // How many tabs fit in the row, and the width they all need. The tabs that do not fit stay in the
  // DOM, hidden, so their widths can be measured again whenever the row or a tab changes size.
  const bar = useRef<HTMLDivElement>(null);
  const more = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<{ count: number; total: number } | null>(null);
  const keys = items.map((i) => i.value).join('\n');
  useIsomorphicLayoutEffect(() => {
    const row = bar.current;
    const tabs = list.current;
    const menuBox = more.current;
    if (!row || !tabs || !menuBox) return;
    const measure = () => {
      // Undoes a transform on a parent (e.g. a scaled preview).
      const scale = menuBox.getBoundingClientRect().width / menuBox.offsetWidth || 1;
      const width = (el: Element) => el.getBoundingClientRect().width / scale;
      const widths = Array.from(tabs.children, width);
      const total = widths.reduce((sum, w) => sum + w, 0);
      if (!total) return; // not displayed
      const room = width(row) + 0.5;
      let count = widths.length;
      if (total > room) {
        let used = width(menuBox);
        count = 0;
        while (count < widths.length && used + widths[count]! <= room) used += widths[count++]!;
      }
      setFit((f) => (f?.count === count && f.total === total ? f : { count, total }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    [row, menuBox, ...tabs.children].forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [keys]);
  const count = fit ? Math.min(fit.count, items.length) : items.length;
  const hidden = items.slice(count);
  const activeInMenu = !!active && hidden.includes(active);

  const [menuOpen, setMenuOpen] = useState(false);
  const open = menuOpen && hidden.length > 0;
  const toggle = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  // The menu lines up with the end of More, or with its start when there is no room on that side.
  useIsomorphicLayoutEffect(() => {
    const el = menu.current;
    if (!open || !el) return;
    el.removeAttribute('data-side');
    const box = el.getBoundingClientRect();
    if (box.left < 0 || box.right > document.documentElement.clientWidth) el.setAttribute('data-side', 'start');
  }, [open]);
  useUnclipped(menu, open, { flip: true });

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!more.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    // Focus starts on the active tab, else on the first one.
    const el = menu.current;
    (el?.querySelector<HTMLElement>('[aria-checked="true"]') ?? el?.querySelector<HTMLElement>('[role="menuitemradio"]:not([aria-disabled])'))?.focus({ preventScroll: true });
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  const closeMenu = () => {
    setMenuOpen(false);
    toggle.current?.focus();
  };

  const onMenuKey = (e: KeyboardEvent) => {
    const cells = Array.from(menu.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]:not([aria-disabled])') ?? []);
    const at = cells.indexOf(document.activeElement as HTMLElement);
    const target = { ArrowDown: at + 1, ArrowUp: at < 0 ? -1 : at - 1, Home: 0, End: cells.length - 1 }[e.key];
    if (target != null) {
      e.preventDefault();
      cells[(target + cells.length) % cells.length]?.focus();
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      cells[at]?.click();
    } else if (e.key === 'Escape') {
      // Only the menu closes, not a dialog around it.
      e.preventDefault();
      e.stopPropagation();
      closeMenu();
    } else if (e.key === 'Tab') {
      setMenuOpen(false);
    }
  };

  const select = (v: string) => {
    if (value === undefined) setInner(v);
    onChange?.(v);
  };

  const pick = (item: TabsItem) => select(leafOf(item, memo.current[item.value]));

  const onKeyDown = (e: KeyboardEvent) => {
    const enabled = items.slice(0, count).filter((i) => !i.disabled);
    if (!enabled.length) return;
    // From the focused tab: the active one may be in the menu.
    const focused = (e.target as HTMLElement).closest<HTMLElement>('[role="tab"]')?.dataset.value;
    const at = enabled.findIndex((i) => i.value === focused);
    const target = {
      ArrowRight: at + 1,
      ArrowLeft: at - 1,
      Home: 0,
      End: enabled.length - 1,
    }[e.key];
    if (target == null) return;
    e.preventDefault();
    const next = enabled[(target + enabled.length) % enabled.length]!;
    pick(next);
    list.current?.querySelector<HTMLElement>(`[data-value="${CSS.escape(next.value)}"]`)?.focus();
  };

  // The tab that Tab reaches in the row: the active one, else the first that can be picked.
  const stop = activeInMenu ? items.slice(0, count).find((i) => !i.disabled) : active;
  const MoreArrow = open ? IconArrowTop : IconArrowBottom;

  return (
    <div className={className} {...rest}>
      <div ref={bar} className={styles.bar} data-variant={variant} data-align={align} data-border={border || undefined} data-measured={fit ? '' : undefined}>
        <div ref={list} role="tablist" aria-label={ariaLabel} aria-labelledby={ariaLabelledby} className={styles.tabs} onKeyDown={onKeyDown}>
          {items.map((item, i) => {
            const selected = item === active;
            const nested = !!item.items?.length;
            return (
              <button
                key={item.value}
                type="button"
                role="tab"
                id={`${uid}-tab-${item.value}`}
                data-value={item.value}
                aria-selected={selected}
                aria-controls={nested ? (selected ? `${uid}-sub` : undefined) : item.content != null ? `${uid}-panel` : undefined}
                data-selected={selected || undefined}
                data-away={i >= count || undefined}
                tabIndex={item === stop ? 0 : -1}
                disabled={item.disabled}
                className={styles.tab}
                onClick={() => pick(item)}
              >
                <span className={styles.inner}>
                  {item.label}
                  {item.info && <IconInfo className={styles.info} aria-hidden="true" />}
                  {item.badge != null && (
                    <Badge size="micro" tone={item.badgeTone ?? 'primary'} disabled={item.disabled}>
                      {item.badge}
                    </Badge>
                  )}
                </span>
              </button>
            );
          })}
        </div>
        <div ref={more} className={styles.more} data-away={!hidden.length || undefined}>
          <button
            ref={toggle}
            type="button"
            className={styles.tab}
            data-selected={activeInMenu || undefined}
            aria-haspopup="menu"
            aria-expanded={open}
            aria-controls={open ? `${uid}-more` : undefined}
            onClick={() => setMenuOpen(!open)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown' && !open) {
                e.preventDefault();
                setMenuOpen(true);
              }
            }}
          >
            <span className={styles.inner}>
              {moreLabel}
              <MoreArrow className={styles.info} aria-hidden="true" />
            </span>
          </button>
          {open && (
            <Dropdown ref={menu} id={`${uid}-more`} role="menu" aria-label={typeof moreLabel === 'string' ? moreLabel : undefined} className={styles.menu} onKeyDown={onMenuKey}>
              {hidden.map((item) => (
                <Cell
                  key={item.value}
                  role="menuitemradio"
                  size={variant === 'button' ? 'small' : 'medium'}
                  selected={item === active}
                  aria-checked={item === active}
                  aria-disabled={item.disabled || undefined}
                  tabIndex={-1}
                  className={styles.option}
                  inlineBadge={item.info ? <IconInfo className={styles.info} aria-hidden="true" /> : undefined}
                  badgeRight={
                    item.badge != null ? (
                      <Badge size="micro" tone={item.badgeTone ?? 'primary'} disabled={item.disabled}>
                        {item.badge}
                      </Badge>
                    ) : undefined
                  }
                  onClick={() => {
                    if (item.disabled) return;
                    pick(item);
                    closeMenu();
                  }}
                >
                  {item.label}
                </Cell>
              ))}
            </Dropdown>
          )}
        </div>
      </div>
      {/* Keeps the width all the tabs need as the natural width of the component, so a parent that
          fits its content does not shrink to the tabs that are left in the row. */}
      {fit && <div className={styles.sizer} style={{ gridTemplateColumns: `minmax(0, ${fit.total}px)` }} aria-hidden="true" />}
      {active?.items?.length ? (
        <Tabs
          id={`${uid}-sub`}
          aria-labelledby={`${uid}-tab-${active.value}`}
          className={styles.sub}
          items={active.items}
          value={current}
          onChange={select}
          variant={subVariant ?? QUIETER[variant]}
          align={align}
          moreLabel={moreLabel}
        />
      ) : active?.content != null && (
        <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-tab-${active.value}`} tabIndex={0} className={styles.panel}>
          {active.content}
        </div>
      )}
    </div>
  );
}
