import type { Metadata } from 'next';
import { DocPage } from '@/components/DocPage';
import { CodeBlock } from '@/components/docs/CodeBlock';
import { PropsTable } from '@/components/docs/ComponentDoc';
import { ForView, ViewProvider } from '@/components/docs/ViewSwitch';
import { getDictionary, type Locale } from '@/i18n';
import { BottomNavMenuDemo } from './BottomNavMenuDemo';
import { BottomNavPlayground } from './BottomNavPlayground';

type Props = { params: Promise<{ lang: string }> };

const COPY = {
  en: {
    description: 'A bar of 3 to 5 links at the bottom of the screen for mobile web apps: an icon over a short label, the current page in the primary color.',
    more: 'More page and Edit Tabs',
    moreText:
      'When an app has more pages than fit in the bar, make the last item “More”, a link to a page of its own. BottomNavMenu lists the other pages there in a card per section, with the section titles of the side menu. Its last row opens Edit Tabs: with BottomNavEditor each person picks the pages in their bar (2 to 4 besides More), drags them into order, and can go back to the default. The app stores the choice.',
    menuCode: 'More page',
    editorCode: 'Edit Tabs page',
    toasts: 'Toasts and the page',
    toastsText:
      'While a fixed BottomNav is on screen it writes its height to --ladom-bottom-nav-height on <html>. ToastProvider lifts its stack by that much, so toasts open above the bar and never cover it. Pad the bottom of your page with the same variable so the last content can scroll clear of the bar.',
    usage: 'Usage',
    usageText:
      'Use it on phones for the 3 to 5 main sections of an app, with short one-word labels. Name it with aria-label and mark the section you are on with current. Items are <a> elements; pass your router’s link with as. With mobileOnly the bar hides from 768px up, for apps that switch to a SidebarNav there.',
    router: 'With a router',
    padding: 'Room for the bar',
    safeArea: 'On phones with a home indicator the bar keeps clear of it with env(safe-area-inset-bottom); add viewport-fit=cover to the viewport meta tag.',
    api: 'API reference',
    a11y: 'Accessibility',
    a11yItems: [
      'It renders a <nav> with a list of links; give it an aria-label (“Main”).',
      'current sets aria-current="page", which screen readers announce.',
      'The icon is decorative; the label names the link. Keep a label on every item.',
      'A disabled item is not a link: it has no href, takes no focus and ignores clicks.',
      'Items show the focus ring on keyboard focus.',
      'In BottomNavEditor the grip also moves a page with the up and down arrow keys, and how many pages still fit is announced.',
    ],
    props: {
      position: 'BottomNav: fixed pins it to the bottom of the screen; static leaves it in the flow.',
      mobileOnly: 'BottomNav: hides it from the Tablet breakpoint (768px) up.',
      href: 'Items: the link.',
      as: 'Items: the link element, e.g. next/link’s Link.',
      icon: 'Items: an icon element, 24px.',
      currentIcon: 'Items: shown instead of icon on the current page, e.g. a filled icon.',
      badge: 'Items: a count on the icon, drawn as a filled error Micro Badge; true shows a dot; or a Badge element.',
      current: 'Items: the page you are on.',
      disabled: 'Items: unavailable.',
    },
    menuProps: {
      title: 'Section: the heading above the card.',
      headingLevel: 'Section: the heading’s level.',
      href: 'Item: the link; a link row shows an arrow at its end.',
      as: 'Item: the element, e.g. next/link’s Link, or "button" for a row that opens something.',
      icon: 'Item: an icon element, 20px.',
      subtitle: 'Item: a line under the label.',
      badge: 'Item: a count or a short note, drawn as a Tiny Badge; or a Badge element.',
      disabled: 'Item: unavailable.',
    },
    editorProps: {
      items: 'Every page that can stand in the bar; group is the section it is listed under while it is not in it.',
      value: 'The keys in the bar, in order.',
      onChange: 'Called with the new keys after each add, remove, move or reset. Store them.',
      defaultValue: 'What Reset to Default goes back to; without it there is no such button.',
      min: 'The fewest pages in the bar, without More.',
      max: 'The most pages in the bar, without More.',
      labels: 'Texts in the app’s language.',
    },
  },
  tr: {
    description: 'Mobil web uygulamaları için ekranın altında 3–5 bağlantılık bir bar: kısa bir etiketin üstünde ikon, bulunulan sayfa ana renkte.',
    more: 'Diğer Sayfası ve Sekmeleri Ayarla',
    moreText:
      'Uygulamanın sayfaları bara sığmıyorsa son öğe “Diğer” olsun ve ayrı bir sayfaya gitsin. BottomNavMenu orada diğer sayfaları, kenar menüdeki bölüm başlıklarıyla, bölüm başına bir kartta listeler. En alttaki satır Sekmeleri Ayarla’yı açar: BottomNavEditor ile herkes kendi barındaki sayfaları seçer (Diğer dışında 2–4), sürükleyerek sıralar ve varsayılana dönebilir. Seçimi uygulama saklar.',
    menuCode: 'Diğer sayfası',
    editorCode: 'Sekmeleri Ayarla sayfası',
    toasts: 'Toast’lar ve sayfa',
    toastsText:
      'Sabit (fixed) bir BottomNav ekrandayken yüksekliğini <html> üzerindeki --ladom-bottom-nav-height değişkenine yazar. ToastProvider yığınını bu kadar yukarı alır; toast’lar barın üstünde açılır, bara binmez. Sayfanızın altına da aynı değişkenle boşluk verin ki son içerik barın altında kalmasın.',
    usage: 'Kullanım',
    usageText:
      'Telefonda, uygulamanın 3–5 ana bölümü için, tek kelimelik kısa etiketlerle kullanın. aria-label ile ad verin ve bulunduğunuz bölümü current ile işaretleyin. Öğeler <a> öğesidir; router’ınızın bağlantısını as ile verin. mobileOnly ile bar 768px ve üstünde gizlenir; orada SidebarNav’a geçen uygulamalar için.',
    router: 'Router ile',
    padding: 'Bar için yer',
    safeArea: 'Ana ekran çubuğu olan telefonlarda bar env(safe-area-inset-bottom) ile ondan uzak durur; viewport meta etiketine viewport-fit=cover ekleyin.',
    api: 'API',
    a11y: 'Erişilebilirlik',
    a11yItems: [
      'Bağlantı listesi içeren bir <nav> çizer; ona aria-label verin (“Ana menü”).',
      'current, ekran okuyucuların duyurduğu aria-current="page" değerini verir.',
      'İkon süstür; bağlantının adı etikettir. Her öğede etiket bırakın.',
      'Devre dışı öğe bağlantı değildir: href’i yoktur, odak almaz, tıklamayı yok sayar.',
      'Öğeler klavye odağında odak halkasını gösterir.',
      'BottomNavEditor’da tutamak sayfayı yukarı ve aşağı ok tuşlarıyla da taşır; kaç sayfa daha sığdığı duyurulur.',
    ],
    props: {
      position: 'BottomNav: fixed ekranın altına sabitler; static akışta bırakır.',
      mobileOnly: 'BottomNav: Tablet kırılımından (768px) itibaren gizler.',
      href: 'Öğeler: bağlantı.',
      as: 'Öğeler: bağlantı öğesi, örneğin next/link’in Link’i.',
      icon: 'Öğeler: ikon öğesi, 24px.',
      currentIcon: 'Öğeler: bulunulan sayfada icon yerine gösterilir, örneğin dolu ikon.',
      badge: 'Öğeler: ikonun üstünde bir sayı, dolu error Micro Badge olarak çizilir; true nokta gösterir; ya da bir Badge öğesi.',
      current: 'Öğeler: bulunulan sayfa.',
      disabled: 'Öğeler: kullanılamaz.',
    },
    menuProps: {
      title: 'Bölüm: kartın üstündeki başlık.',
      headingLevel: 'Bölüm: başlığın seviyesi.',
      href: 'Öğe: bağlantı; bağlantı satırının sonunda ok görünür.',
      as: 'Öğe: çizilen öğe, örneğin next/link’in Link’i ya da bir şey açan satır için "button".',
      icon: 'Öğe: ikon öğesi, 20px.',
      subtitle: 'Öğe: etiketin altında bir satır.',
      badge: 'Öğe: sayı ya da kısa not, Tiny Badge olarak çizilir; ya da bir Badge öğesi.',
      disabled: 'Öğe: kullanılamaz.',
    },
    editorProps: {
      items: 'Barda durabilecek tüm sayfalar; group, barda değilken altında listelendiği bölümdür.',
      value: 'Bardaki anahtarlar, sırasıyla.',
      onChange: 'Her ekleme, çıkarma, taşıma ve sıfırlamada yeni anahtarlarla çağrılır. Bunları saklayın.',
      defaultValue: 'Varsayılana Dön’ün döndüğü sıra; verilmezse buton çıkmaz.',
      min: 'Diğer dışında bardaki en az sayfa.',
      max: 'Diğer dışında bardaki en çok sayfa.',
      labels: 'Uygulamanın dilinde metinler.',
    },
  },
};

export async function generateMetadata(): Promise<Metadata> {
  return { title: 'Bottom Nav' };
}

export default async function BottomNavPage({ params }: Props) {
  const lang = (await params).lang as Locale;
  const t = getDictionary(lang);
  const c = COPY[lang];
  return (
    <ViewProvider>
      <DocPage eyebrow={t.nav.components} title="Bottom Nav" description={c.description}>
        <h2 id="playground">{t.component.playground}</h2>
        <BottomNavPlayground />
        <h2 id="more">{c.more}</h2>
        <p>{c.moreText}</p>
        <BottomNavMenuDemo />
        <h2 id="toasts">{c.toasts}</h2>
        <p>{c.toastsText}</p>
        <ForView view="developer">
          <h2 id="usage">{c.usage}</h2>
          <p>{c.usageText}</p>
          <h3 id="router">{c.router}</h3>
          <CodeBlock
            code={`import Link from 'next/link';\nimport { usePathname } from 'next/navigation';\n\nconst path = usePathname();\n\n<BottomNav aria-label="Main" mobileOnly>\n  <BottomNavItem as={Link} href="/" icon={<IconHome />} current={path === '/'}>Home</BottomNavItem>\n  <BottomNavItem as={Link} href="/search" icon={<IconSearch />} current={path === '/search'}>Search</BottomNavItem>\n  <BottomNavItem as={Link} href="/profile" icon={<IconProfile />} current={path === '/profile'}>Profile</BottomNavItem>\n</BottomNav>`}
          />
          <h3 id="padding">{c.padding}</h3>
          <CodeBlock code={`main {\n  padding-block-end: var(--ladom-bottom-nav-height, 0px);\n}`} />
          <p>{c.safeArea}</p>
          <h3 id="menu-code">{c.menuCode}</h3>
          <CodeBlock code={`<BottomNavMenu aria-label="More">\n  <BottomNavMenuSection title="Insights">\n    <BottomNavMenuItem as={Link} href="/reports" icon={<IconAnalytics />}>Reports</BottomNavMenuItem>\n  </BottomNavMenuSection>\n  <BottomNavMenuSection title="App">\n    <BottomNavMenuItem as={Link} href="/settings" icon={<IconSetting />}>Settings</BottomNavMenuItem>\n    <BottomNavMenuItem as={Link} href="/more/tabs" icon={<IconMenu />} subtitle="Pages in the tab bar">Edit Tabs</BottomNavMenuItem>\n  </BottomNavMenuSection>\n</BottomNavMenu>`} />
          <h3 id="editor-code">{c.editorCode}</h3>
          <CodeBlock code={`const pages = [\n  { key: 'home', label: 'Home', icon: <IconHome />, group: 'Work' },\n  { key: 'reports', label: 'Reports', icon: <IconAnalytics />, group: 'Insights' },\n  // …\n];\n\n<BottomNavEditor\n  items={pages}\n  value={tabs}\n  onChange={saveTabs}          // store it with the person's settings\n  defaultValue={['home', 'messages', 'calendar']}\n/>`} />
          <h2 id="api">{c.api}</h2>
          <PropsTable
            props={[
              ['position', "'fixed' | 'static'", "'fixed'"],
              ['mobileOnly', 'boolean', 'false'],
              ['href', 'string', '—'],
              ['as', 'ElementType', "'a'"],
              ['icon', 'ReactNode', '—'],
              ['currentIcon', 'ReactNode', '—'],
              ['badge', 'ReactNode | true', '—'],
              ['current', 'boolean', 'false'],
              ['disabled', 'boolean', 'false'],
            ]}
            descriptions={c.props}
          />
          <h3 id="menu-api">BottomNavMenuSection, BottomNavMenuItem</h3>
          <PropsTable
            props={[
              ['title', 'ReactNode', '—'],
              ['headingLevel', '2 | 3 | 4', '2'],
              ['href', 'string', '—'],
              ['as', 'ElementType', "'a'"],
              ['icon', 'ReactNode', '—'],
              ['subtitle', 'ReactNode', '—'],
              ['badge', 'ReactNode', '—'],
              ['disabled', 'boolean', 'false'],
            ]}
            descriptions={c.menuProps}
          />
          <h3 id="editor-api">BottomNavEditor</h3>
          <PropsTable
            props={[
              ['items', '{ key, label, icon?, group? }[]', '—'],
              ['value', 'string[]', '—'],
              ['onChange', '(value: string[]) => void', '—'],
              ['defaultValue', 'string[]', '—'],
              ['min', 'number', '2'],
              ['max', 'number', '4'],
              ['labels', 'Partial<BottomNavEditorLabels>', '—'],
            ]}
            descriptions={c.editorProps}
          />
          <h2 id="accessibility">{c.a11y}</h2>
          <ul>
            {c.a11yItems.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </ForView>
      </DocPage>
    </ViewProvider>
  );
}
