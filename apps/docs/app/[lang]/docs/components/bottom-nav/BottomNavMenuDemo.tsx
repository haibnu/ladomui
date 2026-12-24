'use client';

import { useState } from 'react';
import { IconAnalytics, IconDateRange, IconDashboard, IconDots, IconFolder, IconHome, IconMenu, IconMessage, IconSetting } from '@ladom/icons';
import { BottomNav, BottomNavEditor, BottomNavItem, BottomNavMenu, BottomNavMenuItem, BottomNavMenuSection, Segment } from '@ladom/ui';
import { useLocale } from '@/components/useLocale';

const PAGES = [
  { key: 'home', icon: IconHome, group: 0 },
  { key: 'messages', icon: IconMessage, group: 0 },
  { key: 'calendar', icon: IconDateRange, group: 0 },
  { key: 'files', icon: IconFolder, group: 0 },
  { key: 'dashboard', icon: IconDashboard, group: 1 },
  { key: 'reports', icon: IconAnalytics, group: 1 },
] as const;
const DEFAULT = ['home', 'messages', 'calendar'];

const COPY = {
  en: {
    view: 'Page',
    menu: 'More',
    edit: 'Edit Tabs',
    editHint: 'Pages in the tab bar',
    settings: 'Settings',
    app: 'App',
    bar: 'Main',
    groups: ['Work', 'Insights'],
    pages: { home: 'Home', messages: 'Messages', calendar: 'Calendar', files: 'Files', dashboard: 'Dashboard', reports: 'Reports' },
    labels: {},
  },
  tr: {
    view: 'Sayfa',
    menu: 'Diğer',
    edit: 'Sekmeleri Ayarla',
    editHint: 'Alt menüde duran sayfalar',
    settings: 'Ayarlar',
    app: 'Uygulama',
    bar: 'Ana menü',
    groups: ['Çalışma', 'Analiz'],
    pages: { home: 'Ana Sayfa', messages: 'Mesajlar', calendar: 'Takvim', files: 'Dosyalar', dashboard: 'Özet', reports: 'Raporlar' },
    labels: {
      tabs: 'Alt Menüde',
      more: 'Diğer',
      moreNote: 'Hep en sonda',
      add: 'Ekle',
      reset: 'Varsayılana Dön',
      addTab: (label: string) => `${label} sayfasını alt menüye ekle`,
      removeTab: (label: string) => `${label} sayfasını alt menüden çıkar`,
      moveTab: (label: string) => `${label} sırasını değiştir (sürükleyin ya da ↑ ↓)`,
      note: (left: number) =>
        left === 0 ? 'Alt menü dolu. Yeni sayfa eklemek için önce birini çıkarın.' : `${left} sayfa daha ekleyebilirsiniz. Çıkardığınız sayfa Diğer’de durur.`,
    },
  },
};

/** The More page and the Edit Tabs page above a BottomNav that follows the choice. */
export function BottomNavMenuDemo() {
  const { lang } = useLocale();
  const c = COPY[lang];
  const [view, setView] = useState('menu');
  const [tabs, setTabs] = useState(DEFAULT);
  const rest = PAGES.filter((p) => !tabs.includes(p.key));
  return (
    <div style={{ display: 'grid', gap: 'var(--space-medium)', maxInlineSize: 'var(--grid-column-4)' }}>
      <Segment aria-label={c.view} value={view} onChange={setView} options={[{ value: 'menu', label: c.menu }, { value: 'edit', label: c.edit }]} />
      <div style={{ display: 'grid', gap: 'var(--space-medium)', padding: 'var(--space-medium)', background: 'var(--color-surface-level-2)', borderRadius: 'var(--radius-card)' }}>
        {view === 'menu' ? (
          <BottomNavMenu aria-label={c.menu}>
            {c.groups.map((title, i) => {
              const rows = rest.filter((p) => p.group === i);
              return rows.length > 0 ? (
                <BottomNavMenuSection key={title} title={title} headingLevel={3}>
                  {rows.map((p) => {
                    const Icon = p.icon;
                    return (
                      <BottomNavMenuItem key={p.key} href="#more" icon={<Icon />}>
                        {c.pages[p.key]}
                      </BottomNavMenuItem>
                    );
                  })}
                </BottomNavMenuSection>
              ) : null;
            })}
            <BottomNavMenuSection title={c.app} headingLevel={3}>
              <BottomNavMenuItem href="#more" icon={<IconSetting />}>
                {c.settings}
              </BottomNavMenuItem>
              <BottomNavMenuItem as="button" type="button" icon={<IconMenu />} subtitle={c.editHint} onClick={() => setView('edit')}>
                {c.edit}
              </BottomNavMenuItem>
            </BottomNavMenuSection>
          </BottomNavMenu>
        ) : (
          <BottomNavEditor
            items={PAGES.map((p) => {
              const Icon = p.icon;
              return { key: p.key, label: c.pages[p.key], icon: <Icon />, group: c.groups[p.group] };
            })}
            value={tabs}
            onChange={setTabs}
            defaultValue={DEFAULT}
            labels={c.labels}
          />
        )}
        <BottomNav aria-label={c.bar} position="static">
          {tabs.map((key) => {
            const p = PAGES.find((x) => x.key === key)!;
            const Icon = p.icon;
            return (
              <BottomNavItem key={key} href="#more" icon={<Icon />}>
                {c.pages[p.key]}
              </BottomNavItem>
            );
          })}
          <BottomNavItem href="#more" icon={<IconDots />} current>
            {c.menu}
          </BottomNavItem>
        </BottomNav>
      </div>
    </div>
  );
}
