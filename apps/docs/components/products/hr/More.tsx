'use client';

import Link from 'next/link';
import { useContext } from 'react';
import { IconNotification, IconSearch, IconSetting } from '@ladom/icons';
import { SidebarNav, SidebarNavItem, SidebarNavSection } from '@ladom/ui';
import { PersonCell } from '@ladom/ui/pro';
import { href } from '@/i18n';
import { useLocale } from '../../useLocale';
import { HR_COPY } from './copy';
import { employee } from './data';
import { HrHeader } from './HrHeader';
import { HrOpenSearch, PAGES, PHONE_PAGES, SOON } from './HrShell';
import styles from './hr.module.css';

/** The More page of the BottomNav: the pages that do not fit in it, grouped as in the side menu,
 *  then the items of the menu foot (search, notifications, settings) and the signed-in person. */
export function More() {
  const { lang } = useLocale();
  const c = HR_COPY[lang];
  const base = href(lang, '/products/hr');
  const openSearch = useContext(HrOpenSearch);
  const me = employee('e14');
  return (
    <>
      <HrHeader title={c.nav.more} />
      <SidebarNav className={styles.more} aria-label={c.nav.more} footer={<PersonCell name={me.name} subtitle={me.title[lang]} status />}>
        <SidebarNavSection>
          {PAGES.slice(PHONE_PAGES).map((p) => {
            const Icon = p.icon;
            return (
              <SidebarNavItem key={p.key} as={Link} href={base + p.path} icon={<Icon />}>
                {c.nav[p.key]}
              </SidebarNavItem>
            );
          })}
        </SidebarNavSection>
        <SidebarNavSection title={c.nav.company}>
          {c.nav.soonItems.map((label, i) => {
            const Icon = SOON[i]!;
            return (
              <SidebarNavItem key={label} icon={<Icon />} badge={c.nav.soon} disabled>
                {label}
              </SidebarNavItem>
            );
          })}
        </SidebarNavSection>
        <SidebarNavSection>
          <SidebarNavItem as="button" type="button" icon={<IconSearch />} onClick={openSearch}>
            {c.nav.search}
          </SidebarNavItem>
          <SidebarNavItem as="button" type="button" icon={<IconNotification />}>
            {c.nav.notifications}
          </SidebarNavItem>
          <SidebarNavItem icon={<IconSetting />} disabled>
            {c.nav.settings}
          </SidebarNavItem>
        </SidebarNavSection>
      </SidebarNav>
    </>
  );
}
