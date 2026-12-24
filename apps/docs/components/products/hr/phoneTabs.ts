'use client';

import { useSyncExternalStore } from 'react';

// The pages in the phone's BottomNav, chosen by the person on the Edit Tabs page. This demo keeps
// them in the browser; an app stores them with the person's settings.
const KEY = 'ladom-hr-tabs';
export const DEFAULT_TABS = ['dashboard', 'employees', 'leave', 'calendar'];
/** Pages in the bar besides the More item. */
export const MIN_TABS = 2;
export const MAX_TABS = 4;

const listeners = new Set<() => void>();
const fallback = DEFAULT_TABS.join();
let memory: string | null = null;

const read = () => {
  try {
    return localStorage.getItem(KEY) ?? fallback;
  } catch {
    return memory ?? fallback;
  }
};

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

function save(keys: string[]) {
  memory = keys.join();
  try {
    localStorage.setItem(KEY, memory);
  } catch {
    // Storage is blocked: the choice lasts until the page is reloaded.
  }
  listeners.forEach((listener) => listener());
}

/** The keys in the bar, in order (unknown ones left out), and their setter. */
export function usePhoneTabs(known: readonly string[]) {
  const saved = useSyncExternalStore(subscribe, read, () => fallback);
  const keys = [...new Set(saved.split(','))].filter((key) => known.includes(key)).slice(0, MAX_TABS);
  return [keys.length >= MIN_TABS ? keys : DEFAULT_TABS, save] as const;
}
