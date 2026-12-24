'use client';

import { useRouter } from 'next/navigation';
import { BottomNavEditor, Breadcrumb } from '@ladom/ui';
import { href } from '@/i18n';
import { useLocale } from '../../useLocale';
import { HR_COPY } from './copy';
import { HrHeader } from './HrHeader';
import { PAGES, useHrTabs } from './HrShell';
import { DEFAULT_TABS, MAX_TABS, MIN_TABS } from './phoneTabs';

/** The page behind Edit Tabs on the More page: which pages stand in the BottomNav, and their order. */
export function EditTabs() {
  const { lang } = useLocale();
  const c = HR_COPY[lang];
  const router = useRouter();
  const more = href(lang, '/products/hr/more');
  const { keys, setKeys } = useHrTabs();
  return (
    <>
      <HrHeader
        title={c.nav.editTabs}
        breadcrumb={<Breadcrumb items={[{ label: c.nav.more, href: more }, { label: c.nav.editTabs }]} onBack={() => router.push(more)} backLabel={c.nav.back} />}
      />
      <BottomNavEditor
        items={PAGES.map((p) => {
          const Icon = p.icon;
          return { key: p.key, label: c.nav[p.key], icon: <Icon />, group: c.nav.pages };
        })}
        value={keys}
        onChange={setKeys}
        defaultValue={DEFAULT_TABS}
        min={MIN_TABS}
        max={MAX_TABS}
        labels={c.nav.tabEditor}
      />
    </>
  );
}
