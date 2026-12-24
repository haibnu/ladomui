'use client';

import Link from 'next/link';
import { useContext } from 'react';
import { IconMenu, IconNotification, IconSearch, IconSetting } from '@ladom/icons';
import { BottomNavMenu, BottomNavMenuItem, BottomNavMenuSection } from '@ladom/ui';
import { Card, PersonCell } from '@ladom/ui/pro';
import { href } from '@/i18n';
import { useLocale } from '../../useLocale';
import { HR_COPY } from './copy';
import { LEAVES, employee } from './data';
import { HrHeader } from './HrHeader';
import { HrOpenSearch, SOON, useHrTabs } from './HrShell';

/** The More page of the BottomNav: the signed-in person, then the pages that are not in the bar in
 *  a card per section of the side menu, then the items of the menu foot with Edit Tabs at the end. */
export function More() {
  const { lang } = useLocale();
  const c = HR_COPY[lang];
  const base = href(lang, '/products/hr');
  const openSearch = useContext(HrOpenSearch);
  const { rest } = useHrTabs();
  const pending = LEAVES.filter((l) => l.status === 'pending').length;
  const me = employee('e14');
  return (
    <>
      <HrHeader title={c.nav.more} />
      <Card>
        <PersonCell name={me.name} subtitle={me.title[lang]} status />
      </Card>
      <BottomNavMenu aria-label={c.nav.more}>
        {rest.length > 0 && (
          <BottomNavMenuSection title={c.nav.pages}>
            {rest.map((p) => {
              const Icon = p.icon;
              return (
                <BottomNavMenuItem key={p.key} as={Link} href={base + p.path} icon={<Icon />} badge={p.key === 'leave' && pending ? pending : undefined}>
                  {c.nav[p.key]}
                </BottomNavMenuItem>
              );
            })}
          </BottomNavMenuSection>
        )}
        <BottomNavMenuSection title={c.nav.company}>
          {c.nav.soonItems.map((label, i) => {
            const Icon = SOON[i]!;
            return (
              <BottomNavMenuItem key={label} icon={<Icon />} badge={c.nav.soon} disabled>
                {label}
              </BottomNavMenuItem>
            );
          })}
        </BottomNavMenuSection>
        <BottomNavMenuSection title={c.nav.app}>
          <BottomNavMenuItem as="button" type="button" icon={<IconSearch />} onClick={openSearch}>
            {c.nav.search}
          </BottomNavMenuItem>
          <BottomNavMenuItem as="button" type="button" icon={<IconNotification />}>
            {c.nav.notifications}
          </BottomNavMenuItem>
          <BottomNavMenuItem icon={<IconSetting />} disabled>
            {c.nav.settings}
          </BottomNavMenuItem>
          <BottomNavMenuItem as={Link} href={`${base}/more/tabs`} icon={<IconMenu />} subtitle={c.nav.editTabsHint}>
            {c.nav.editTabs}
          </BottomNavMenuItem>
        </BottomNavMenuSection>
      </BottomNavMenu>
    </>
  );
}
