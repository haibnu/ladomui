'use client';

import { useRef, useState, type HTMLAttributes, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { IconAdd, IconDots, IconDragMove, IconRemove } from '@ladom/icons';
import { Button } from '../Button/Button';
import { BottomNavMenuSection } from './BottomNavMenu';
import styles from './BottomNavMenu.module.css';

// Not drawn in Figma yet: built from the existing parts. The "Edit Tabs" page of a BottomNav: the
// person picks which pages stand in the bar and in what order. It only edits the list of keys; the
// app stores it and draws the bar from it.

export type BottomNavEditorItem = {
  key: string;
  label: string;
  /** An icon element, 20px. */
  icon?: ReactNode;
  /** The section it is listed under while it is not in the bar; the same as in the menu. */
  group?: string;
};

export type BottomNavEditorLabels = {
  /** The heading of the pages in the bar. */
  tabs: string;
  /** The heading of pages without a group. */
  others: string;
  /** The bar's last item, which cannot be moved. */
  more: string;
  moreNote: string;
  add: string;
  reset: string;
  addTab: (label: string) => string;
  removeTab: (label: string) => string;
  moveTab: (label: string) => string;
  /** Under the list; left is how many more pages fit. */
  note: (left: number) => string;
};

const LABELS: BottomNavEditorLabels = {
  tabs: 'In the Tab Bar',
  others: 'Pages',
  more: 'More',
  moreNote: 'Always last',
  add: 'Add',
  reset: 'Reset to Default',
  addTab: (label) => `Add ${label} to the tab bar`,
  removeTab: (label) => `Remove ${label} from the tab bar`,
  moveTab: (label) => `Move ${label} (drag, or press the up and down arrows)`,
  note: (left) => (left === 0 ? 'The tab bar is full. Remove a page to add another.' : `You can add ${left} more. Pages you remove stay in More.`),
};

export type BottomNavEditorProps = Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> & {
  /** Every page that can stand in the bar. */
  items: BottomNavEditorItem[];
  /** The keys in the bar, in order. */
  value: string[];
  /** Called with the new keys after each add, remove, move or reset. */
  onChange: (value: string[]) => void;
  /** The keys "Reset to Default" goes back to; without it there is no such button. */
  defaultValue?: string[];
  /** The fewest and most pages in the bar, without the More item. */
  min?: number;
  max?: number;
  /** Texts in the app's language. */
  labels?: Partial<BottomNavEditorLabels>;
};

/** Lets a person choose and order the pages of their BottomNav. */
export function BottomNavEditor({ items, value, onChange, defaultValue, min = 2, max = 4, labels, className, ...rest }: BottomNavEditorProps) {
  const t = { ...LABELS, ...labels };
  const list = useRef<HTMLUListElement>(null);
  // The order while a row is dragged; onChange runs once, on the drop.
  const [drag, setDrag] = useState<{ key: string; order: string[] } | null>(null);
  const known = value.filter((key) => items.some((item) => item.key === key));
  const order = drag?.order ?? known;
  const left = Math.max(0, max - known.length);
  const unused = items.filter((item) => !known.includes(item.key));
  const groups = [...new Set(unused.map((item) => item.group ?? t.others))];

  // The pressed button leaves with its row, so the focus moves to the grip of a row in the bar.
  const focusGrip = (key: string | undefined) =>
    requestAnimationFrame(() => [...(list.current?.children ?? [])].find((li) => (li as HTMLElement).dataset.key === key)?.querySelector('button')?.focus({ preventScroll: true }));

  const add = (key: string) => {
    onChange([...known, key]);
    focusGrip(key);
  };

  const remove = (key: string) => {
    const at = known.indexOf(key);
    const next = known.filter((k) => k !== key);
    onChange(next);
    focusGrip(next[Math.min(at, next.length - 1)]);
  };

  const start = (e: PointerEvent<HTMLButtonElement>, key: string) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ key, order: known });
  };

  const move = (e: PointerEvent<HTMLButtonElement>) => {
    if (!drag || !list.current) return;
    // The new place: how many of the other rows have their middle above the pointer.
    const others = ([...list.current.children] as HTMLElement[]).filter((li) => li.dataset.key !== drag.key);
    const to = others.filter((li) => li.getBoundingClientRect().top + li.offsetHeight / 2 < e.clientY).length;
    if (to === drag.order.indexOf(drag.key)) return;
    const next = drag.order.filter((k) => k !== drag.key);
    next.splice(to, 0, drag.key);
    setDrag({ key: drag.key, order: next });
  };

  const drop = () => {
    if (!drag) return;
    setDrag(null);
    if (drag.order.join() !== known.join()) onChange(drag.order);
  };

  const press = (e: KeyboardEvent<HTMLButtonElement>, key: string) => {
    const step = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
    if (!step) return;
    e.preventDefault();
    const from = known.indexOf(key);
    if (from + step < 0 || from + step >= known.length) return;
    const next = known.filter((k) => k !== key);
    next.splice(from + step, 0, key);
    onChange(next);
    focusGrip(key);
  };

  return (
    <div className={[styles.editor, className].filter(Boolean).join(' ')} {...rest}>
      <section className={styles.section} aria-label={t.tabs}>
        <h2 className={styles.title}>{t.tabs}</h2>
        <div className={styles.card}>
          <ul ref={list} className={styles.tabs}>
            {order.map((key) => {
              const item = items.find((i) => i.key === key)!;
              return (
                <li key={key} data-key={key} className={styles.cell} data-dragging={drag?.key === key || undefined}>
                  <div className={`${styles.row} ${styles.edit}`}>
                    <button
                      type="button"
                      className={styles.grip}
                      aria-label={t.moveTab(item.label)}
                      onPointerDown={(e) => start(e, key)}
                      onPointerMove={move}
                      onPointerUp={drop}
                      onPointerCancel={() => setDrag(null)}
                      onKeyDown={(e) => press(e, key)}
                    >
                      <IconDragMove />
                    </button>
                    <span className={styles.icon} aria-hidden="true">
                      {item.icon}
                    </span>
                    <span className={`${styles.texts} ${styles.label}`}>{item.label}</span>
                    <Button size="small" variant="ghost" tone="secondary" icon={IconRemove} aria-label={t.removeTab(item.label)} disabled={known.length <= min} onClick={() => remove(key)} />
                  </div>
                </li>
              );
            })}
          </ul>
          <div className={`${styles.row} ${styles.last}`}>
            <span className={styles.icon} aria-hidden="true">
              <IconDots />
            </span>
            <span className={`${styles.texts} ${styles.label}`}>{t.more}</span>
            <span className={styles.subtitle}>{t.moreNote}</span>
          </div>
        </div>
        <p className={styles.note} role="status">
          {t.note(left)}
        </p>
        {defaultValue && defaultValue.join() !== known.join() && (
          <Button className={styles.reset} size="small" variant="ghost" tone="secondary" onClick={() => onChange(defaultValue)}>
            {t.reset}
          </Button>
        )}
      </section>
      {groups.map((group) => (
        <BottomNavMenuSection key={group} title={group}>
          {unused
            .filter((item) => (item.group ?? t.others) === group)
            .map((item) => (
              <li key={item.key} className={styles.cell}>
                <div className={`${styles.row} ${styles.edit}`}>
                  <span className={styles.icon} aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className={`${styles.texts} ${styles.label}`}>{item.label}</span>
                  <Button size="small" variant="ghost" tone="secondary" iconLeft={IconAdd} aria-label={t.addTab(item.label)} disabled={left === 0} onClick={() => add(item.key)}>
                    {t.add}
                  </Button>
                </div>
              </li>
            ))}
        </BottomNavMenuSection>
      ))}
    </div>
  );
}
