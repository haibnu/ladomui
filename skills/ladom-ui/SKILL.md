---
name: ladom-ui
description: Build Ladom product screens with the Ladom UI design system, copied into the app with the ladom-ui CLI. Use when creating or changing React/Next.js UI in a Ladom project, picking components, styling with design tokens, or adding icons, so the result matches the Ladom UI Figma file.
---

# Ladom UI

Ladom UI is the design system of Ladom products, built 1:1 from the Figma file "Ladom UI Design System v1.0". Docs, playgrounds and every prop: https://ui.ladom.co (English `/en`, Turkish `/tr`).

## Rules
- Use a Ladom UI component whenever one fits; do not rebuild buttons, inputs, selects, tabs, toasts etc. by hand.
- Every visual value comes from a token (CSS variable). Never hard-code colors, spacing, radii, shadows or font sizes.
- Text styles are font shorthands: `font: var(--text-ui-text-regular);`.
- Icons come only from the Ladom UI icons folder (`import { IconAdd } from '@/components/ladom'`). Do not import Tabler or other icon sets; copy a missing icon with `npx ladom-ui icons <name>`.
- The copied files are the app's code, but keep them as Ladom UI ships them; do not restyle a component in place. Keep the license line at the top of each file.
- Every page below the top level of the app (a detail page, a sub-page, a step) shows a `Breadcrumb` before its title (PageHeader `breadcrumb`), even one level down; never a lone back button. Its items are the path the person came through, from the top: the page they came from (e.g. the list, with its `href`), then the current page (e.g. the record's name); `onBack` goes to the item before the current one.
- Keep accessibility the components provide: give icon-only buttons an `aria-label`, wrap fields in `FormField`, name groups (`Segment`, `Tabs`, `Stepper`) with `aria-label`.

## Setup (once per app)
Before running `init`, ask the user two questions and wait for the answers:
1. "What is your brand color?" (a hex code such as #2563eb)
2. "What is your font? It must be on Google Fonts: find it at https://fonts.google.com and tell me its name." (e.g. Inter, DM Sans)

If they have none, keep the Ladom defaults (#3c3c3c, Hanken Grotesk). `init` cannot ask questions when Claude runs it, so pass the answers as flags; it checks the font name against Google Fonts.
```bash
npx ladom-ui init --brand "#2563eb" --font "DM Sans"   # ladom-ui.json, tokens and theme.css in components/ladom
npx ladom-ui init --yes                                 # the Ladom defaults
npx ladom-ui add button input selectbox  # components, the parts they need, their icons
npx ladom-ui list                      # every component, its tier and updates
npx ladom-ui update                    # updates the files you have not changed
```
Pro components (marked Pro on ui.ladom.co) need `LADOM_UI_KEY` set to a license key; never write the key into files. If it is missing, tell the user instead of rebuilding the component.
```tsx
// app/layout.tsx (init prints these lines for the chosen font)
import { DM_Sans } from 'next/font/google';
import '@/components/ladom/theme.css'; // loads the tokens, then the brand color and font
const font = DM_Sans({ subsets: ['latin', 'latin-ext'], variable: '--font-brand' });
// With the default font: Hanken_Grotesk({ …, variable: '--font-hanken-grotesk' })
// <html className={font.variable}> … <body style={{ background: 'var(--color-surface-background)' }}>
```
To change the brand later, run `init` again with new flags; never hard-code the brand color in components, use `--color-primary*`.
Import components and icons from `@/components/ladom` (the folder in `ladom-ui.json`). Before using a component, check it is in that folder; add it with the CLI if not. Toasts need `<ToastProvider>` (a client component) around the app. Modes go on `<html>`: Dark follows the device setting; `data-theme="dark"` or `data-theme="light"` fixes the theme (for a theme switch), `data-density="narrow"`, `data-device="mobile|tablet|desktop"`.

## Components
| Need | Component |
|---|---|
| Actions | `Button` (variant solid/ghost, tone, size, icon, iconLeft/Right, loading; a text button is at least twice as wide as it is tall, so do not pad short labels like OK by hand) |
| Form fields | `FormField` (label, hint, error) + `Input` (size large/medium/small; `floatingLabel` puts the label inside, large only), `Textarea` (showCount, maxLength), `NumberInput` (value, min, max, step), `CurrencyInput` (value, currency, currencies, locale, currencySelect), `GsmInput` (E.164 value, country, countries (every country by default), countrySelect; pasted +90/0 are dropped), `ColorInput` ("#rrggbb" value, presets; `normalizeHex` parses 3/6-digit codes), `OtpInput` (length, groups, mask, onComplete; one box per character, paste/SMS autofill fill all), `Selectbox` (searchable: typing in the box filters; `onCreate` with searchable adds an "Add" row for text that is not an option, so users can enter a new value; `floatingLabel` on large, as on Input; the list opens above when there is no room below), `Checkbox`, `Radio` in `ChoiceGroup`, `Switch`, `Segment`, `ItemSelector`, `Uploader`, `DatePicker`/`Calendar` (the month and year in the title are pickers, name them with `monthLabel`/`yearLabel`; `time` puts hour and minute columns beside the month in the same panel for a date and time; do not place a separate `TimePicker` next to a DatePicker), `TimePicker` |
| Labels and status | `Label`, `Hint`, `Badge`, `Chip` (in a `Table` cell: `size="small"`; medium or tiny only when the table needs it, never micro), `Avatar`/`AvatarGroup`, `Loader`, `Stepper` |
| Lists and menus | `Dropdown` with `Cell`, `CellHelper`, `CellSearch`, `CellActions` |
| Text animation | `TextMotion` (effect roll/blur/flip/wave, direction up/down, trigger parent/self, stagger): opt-in, wraps a short button or link label; no component animates text by default, so add it only where asked (e.g. a main call to action) |
| Scrolling | `ScrollArea` (orientation vertical/horizontal/both, scrollbars auto/always, viewportRef, viewportProps): any box that scrolls; give it a size or max size. Dropdown, TimePicker, Modal/Drawer body, Table and SidebarNav already use it |
| Navigation | `SidebarNav` (`SidebarNavSection`, `SidebarNavItem`) and `TopNav` (`TopNavItem`): simple free menus of links (`href`, `as`, `icon`, `badge`, `current`); `AppSidebar` (`AppSidebarSection`, `AppSidebarItem`; Pro): a side menu that collapses to a rail of icons and holds nested groups (`collapsed`, `onCollapsedChange`, nested items, `defaultOpen`); `BottomNav` (`BottomNavItem`: `href`, `as`, `icon`, `currentIcon`, `badge`, `current`; `position`, `mobileOnly`): a mobile bar of 3–5 links at the bottom; toasts open above it, pad the page bottom with `var(--ladom-bottom-nav-height, 0px)`; `AppHeader` with `PageHeader`, `PublicHeader` (Pro), `Tabs` (tabs that do not fit move into a "More" menu at the end of the row by themselves; set `moreLabel` in the app's language (`Diğer` in Turkish), and do not wrap the row in your own scroller or in a box that clips the open menu; for tabs in tabs give an item its own `items` instead of putting a second `Tabs` in a panel: the inner row opens under it, one step quieter (`subVariant`), and `value`/`onChange` carry the inner tab), `Breadcrumb` |
| Overlays | `Tooltip`, `Popover` (placement = where it opens), `Modal` (size), `Drawer` (side); both need `open` and `onClose`. `ConfirmModal` (tone danger/warning/info/default) for a confirmation or notice: a round tone icon above a centered title; danger for irreversible steps such as Delete, with an error-tone main Button |
| Empty and error states | `EmptyState` (size large on pages, medium in tables and cards, small inside components; tone error for failed loads) |
| Data | `Table` (columns, rows, rowKey, sortable columns, selectable; looks like a Card, and drops its shadow inside one), `Pagination` (page, pageCount, onPageChange) |
| Messages | `Alert` (inline), `Toast` via `useToast()` |
| Disclosure | `Accordion` |
| Admin screens (Pro) | `AppShell` (sidebar, headerStart/Center/End, offsetTop, variant inset/flat; inset, the default, puts the page in a rounded panel on a gray ground (`--app-shell-ground` tints it) whose frame stays in place while the page scrolls with the menu on that ground and gives Cards, Tables and StatCards inside a line instead of a shadow; put the page title (a PageHeader; its subtitle sits under the title there, and a status Badge beside the title goes in `info` with `size="tiny"`) in headerStart, and the page actions in headerEnd; search (an `AppSidebarItem as="button"` that opens a Modal), notifications and settings go in the AppSidebar `footer`, above the signed-in person in `account`; `collapsedHeader` shows a logo symbol in the collapsed rail; on phones the menu goes in a `BottomNav` with `mobileOnly`, not in a Drawer: always add one beside an AppShell and set `phoneMenu={false}` on the AppShell (no menu button, no Drawer; the page keeps clear of the BottomNav by itself). The BottomNav holds the top-level sections of the AppSidebar (same `href`, icon and current state); when they do not all fit in 5 items, show 4 and make the last item "More", a link to a page of its own that lists, with `SidebarNav`, the other pages (`SidebarNavSection` per AppSidebar group, `SidebarNavItem` with the same icon), then the AppSidebar `footer` items (search, notifications, settings; `SidebarNavItem as="button"` for actions) and the signed-in person (`PersonCell` in the SidebarNav `footer`); "More" is current on that page and on the pages it lists; pad the page bottom with `var(--ladom-bottom-nav-height, 0px)`), `Card` (title, description, actions, footer, titleStyle default/caption; a Card holding a Table or another Card turns surface/level-2 with the table or card white inside, and a Table placed straight in it runs to 4px from its sides, so put the Table directly in the Card), `Delta` (value, direction, tone, variant pill/plain: a change with a trend arrow), `BarChart` (title, categories, series, mode grouped/stacked, format: bar charts in the chart colors), `DonutChart` (title, data, size, label, sublabel, caption: a ring of parts), `ChartLegend` (items with name, values, delta; columns), `FunnelChart` (title, stages with name, value, delta, caption: a stepped funnel), `StatCard` (label, value, unit, delta, data + chart for a small chart, layout), `PersonCell` (name, subtitle, onClick: Avatar + name in tables), `BarList` (items `{ label, value }`, max) and `Meter` (value, max), `DataToolbar` (search, filters, actions, selectedCount, bulkActions: above a Table), `WizardModal` (steps, step, onStepChange, finishStep, onFinish, busy: a task in steps), `Agenda` (events `{ id, title, start, end, allDay?, color 1–6?, status?, readOnly? }`, view month/week/day/list, date, locale, timeZone, resources `{ id, name, color?, workingHours?, unavailable? }` for a column per person (events take `resourceId`; closed time is hatched and takes no events), onEventCreate/Move/Resize/Delete, renderEventDetails, labels: a full-page calendar that fills a parent with a height; keep events in state and update them in the callbacks) |
| Sharing | `FileShare` (Pro: link with Copy Link, people with access and their role) |

CLI names are kebab-case: `form-field`, `choice-group`, `item-selector`, `date-picker` (DatePicker, Calendar), `time-picker`, `tabs`, `chip`, `avatar` (Avatar, AvatarGroup), `dropdown`, `cell`, `navigation` (AppHeader, PageHeader, PublicHeader), `nav-menu` (SidebarNav, TopNav), `bottom-nav` (BottomNav; mobile), `app-sidebar` (AppSidebar; Pro), `app-shell`, `card`, `stat-card`, `person-cell`, `bar-list` (BarList, Meter), `bar-chart`, `chart-legend`, `delta`, `donut-chart`, `funnel-chart`, `data-toolbar`, `wizard-modal` (Pro), `modal` (Modal, Drawer, ConfirmModal), `table`, `pagination`, `scroll-area`, `text-motion`. `npx ladom-ui list` shows them all.

Icon props: `Button` takes icon components (`icon={IconAdd}`); other components take elements (`iconLeft={<IconAdd />}`).

## Tokens
- Colors: `--color-primary|secondary|tertiary|success|error|warning|info` with `-soft`, `-tint`, `-shade`, `-natural` and `--color-on-*`. The brand color as text or an icon on a surface is `--color-primary-foreground`, as a line (border, indicator) `--color-primary-line`; `--color-primary` is for fills. These two stay readable when the brand color is light; text in a tone on its `-soft` fill (a tag, a status pill) is `--color-<primary|success|error|warning|info>-soft-foreground`, readable in Light and Dark; surfaces `--color-surface-background`, `--color-surface-level-1…4`; text `--color-foreground-high|medium|low-emphasis`.
- Space: `--space-atom` 2, `--space-micro` 4, `--space-tiny` 8, `--space-small` 12, `--space-medium` 16, `--space-large` 20, `--space-xlarge` 24, `--space-xxlarge` 32; `--layout-*` for layout gaps; `--space-form-gutter`, `--space-container`.
- Radius: `--radius-form-element`, `--radius-form-element-small`, `--radius-card`, `--radius-layout-base`, `--radius-full`. Buttons use the roles `--radius-button`/`--radius-button-small`, form fields (Input, Selectbox, Segment, OtpInput…) `--radius-form`/`--radius-form-small`; both equal the form-element radius by default. To give buttons or fields their own corners (e.g. pill buttons, square fields), set a role and its small step, or run `npx ladom-ui init --button-radius full --form-radius square`; never override the radius in component CSS.
- Shadow: `--shadow-card-style-1`, `--shadow-card-hover`, `--shadow-form-level-1`, `--shadow-focus-primary`, `--shadow-depth-*`.
- Text: `--text-ui-title`, `--text-ui-page-title`, `--text-ui-text-regular|bold`, `--text-ui-text-small-regular|bold`, `--text-ui-text-lead-*`, `--text-ui-footnote-*`, `--text-ui-caption`, `--text-content-h1…h6-*`.
The full list is under Foundations on ui.ladom.co.
