Ladom UI is the design system of Ladom products: quiet neutral surfaces, one brand gray (`color-primary`, the gray of the Ladom keycap) for the main action and selection, and status colors only where they mean something. Type is Hanken Grotesk throughout. Every value below is a token; components in code are `@ladom/ui` (here `window.LadomUI`), icons `@ladom/icons` (`window.LadomUI.Icons`). The live docs are https://ui.ladom.co.

## Content fundamentals

- Write from the user's side: name things by what people recognize ("Notifications", "Export folder"), never by how they are built.
- Sentence case everywhere: buttons, titles, labels, menu items ("New report", "Change folder"). Capitals only through the caption style (`ui-caption`), for small section labels.
- Buttons say exactly what happens: a verb and an object ("Create project", "Upgrade", "Login to App"). A toast confirms in the past tense ("Changes saved", "Link copied").
- Errors say what is wrong and how to fix it, in the field's hint: "Use at least 8 characters", "Pick a folder". No apologies, no "Oops".
- Address the reader as "you"; the product speaks without "we" where it can ("Your trial ends in 3 days").
- No emoji in UI text. The one exception is a Toast with `Style=Icon`, where an emoji can be the icon.
- Products ship in English and Turkish; keep strings short enough for Turkish, which runs about a fifth longer.

## Visual foundations

### Color
- Pages sit on `color-surface-background`; cards, panels, inputs and dropdowns on `color-surface-level-1`. Step up with `color-surface-level-2` (hover, disabled), `color-surface-level-3` (tracks, neutral chips, pressed) and `color-surface-level-4` (lines and borders).
- Body text is `color-foreground-high-emphasis` on those surfaces; secondary text `color-foreground-medium-emphasis`; placeholders and disabled text `color-foreground-low-emphasis`, never for content that must be read.
- `color-primary` (the brand gray) fills the main action and marks selection; text on it is `color-on-primary`. Its `-soft` step is the selected background of cells, chips and tabs.
- The brand color as text or an icon on a surface is `color-primary-foreground`, as a line (field focus border, tab indicator, checkbox border) `color-primary-line`. They equal `color-primary` for Ladom; when an app sets a light brand color, they become a darker step of it so they stay readable (4.5:1 for text, 3:1 for lines).
- Status colors are `success`, `error`, `warning`, `info`, each with `-soft` (background), `-tint`, `-natural`, `-shade` steps and an `on-` color. Use them for status only: a filled badge, an alert, a hint, a destructive action (`error`). Always pair the color with words.
- Contrast: white `on-` text on the solid `success`, `warning` and `info` fills stays under 4.5:1. Use those fills for icons, badges and short labels, not for paragraphs; on soft backgrounds, write the text in `color-foreground-high-emphasis`, or in the tone itself with `color-<tone>-soft-foreground` (a tag, a status pill). Soft backgrounds are pale in Light and dark tints in Dark; both texts stay readable in each.
- In an installed app (PWA) on a phone or tablet a long press does not select text; content people copy (an IBAN, a phone number) gets `data-selectable`.
- Dark theme follows the device setting (`prefers-color-scheme`); `data-theme="dark"` or `"light"` fixes it. It is not final in Figma: primary stays the light brand gray, and some secondary steps carry green leftovers.

### Type
- One family, Hanken Grotesk (`font-family`), loaded from Google Fonts; weights 400, 500 and 700.
- Use the text styles as font shorthands, never single sizes: `font: var(--text-ui-text-regular);`.
- UI text: `ui-text-regular` (14/24) for body and controls, `ui-text-small-regular` (12/16) for secondary text, hints and small controls, `ui-text-bold` for titles inside components, `ui-text-lead-bold` (16/24) for card and accordion titles, `ui-footnote-*` (10/12) for counts and fine print, `ui-caption` (12/16 bold, capitals) for section labels, `ui-page-title` (18/24) for page titles, `ui-title` (32/48) for big headings.
- Content text (articles, marketing): `content-h1…h6`, `content-hero`, `content-paragraphy` in regular, semibold and bold.
- Display sizes shrink on Tablet and Mobile; the shorthands follow the device mode on their own.

### Spacing and layout
- Space steps: `space-atom` 2, `space-micro` 4, `space-tiny` 8, `space-small` 12, `space-medium` 16, `space-large` 20, `space-xlarge` 24, `space-xxlarge` 32. `layout-*` steps are the same scale for layout gaps and shrink in the Narrow density (`data-density="narrow"`).
- Forms: `space-form-gutter` (16) between fields, `space-form-ingroup-gutter` (8) between a field and its hint, `space-form-dropdown-top` (4) between a box and its list.
- Page side padding is `space-container`. Device modes: Mobile below 768px, Tablet below 1280px, Desktop above; `data-device` forces one.

### Shape and depth
- Radius: `radius-form-element` (12) for inputs, buttons and cells; `radius-form-element-small` (8) for small controls; `radius-card` (16) for cards and toasts; `radius-layout-base` (16) for dropdowns and pickers; `radius-full` for pills, chips, badges, avatars and icon buttons. Buttons take their corners from the role `radius-button` (`-small` for small and tiny) and form fields (Input, Selectbox, Segment, OtpInput…) from `radius-form` (`-small`); both equal `radius-form-element` unless a theme sets them, e.g. pill buttons with square fields.
- Lines are 1px in `color-surface-level-4`, drawn inside the element (as an inset shadow), so sizes stay on the grid.
- Elevation: `shadow-card-style-1` for resting cards and selects, `shadow-card-hover` for raised cards, `shadow-form-level-1` for floating panels (dropdowns, popovers, toasts), `shadow-depth-*` for general depth.
- Focus is a 3px ring: `shadow-focus-primary` (and `shadow-focus-error` on fields in error). Every interactive component shows it on keyboard focus.

### States and motion
- Hover lightens to the next surface step or draws a `color-primary-tint` line on fields; pressed uses the `-shade` or `surface-level-3` step; disabled uses `surface-level-2` with `foreground-low-emphasis` text.
- Motion is short and calm: `motion-fade-default` (250ms ease-in-out) for color and shadow changes, `motion-swipe-y` for things that slide in. Spinners stop under `prefers-reduced-motion`.

## Iconography

- Icons come from `@ladom/icons` only (`window.LadomUI.Icons.IconAdd`): Ladom names mapped to Tabler outline icons (2px stroke, round caps, `currentColor`), plus a few custom fill icons from Figma.
- Default size is 24px; components size their own icons (20 in Medium cells, 16 in buttons and fields, 12 in small controls).
- An icon next to text is decorative (no label). An icon-only button needs an `aria-label`.
- The Icons group below holds the most used icons as SVG files, inked `#1f1f1f`; in code they inherit the text color. The full set of 229 icons is at https://ui.ladom.co/en/docs/foundations/icons.

## Logo

- The Ladom mark is the keycap in `color-static-brand-color` with the white gradient stroke. It appears 24–32px in public headers (`PublicHeader`) and the brand loader. Do not recolor or redraw it.

## Components

Build screens from the components, not from raw elements:
- Actions: `Button` (solid or ghost, seven tones, four sizes). Danger has two: `variant="soft" tone="error"` for steps that can be undone or redone (Delete, Remove, Reject), the solid `tone="error"` only for steps that cannot be undone (Delete Account), confirmed in a danger ConfirmModal.
- Forms: wrap every field in `FormField` (label, hint, error); outside a FormField, `Label` and `Hint` are the same parts on their own. Fields are `Input`, `Textarea`, `NumberInput`, `CurrencyInput`, `GsmInput` (phone numbers), `ColorInput` (hex colors), `OtpInput` (one-time codes), `Selectbox`, `Checkbox` and `Radio` inside `ChoiceGroup`, `Switch`, `Segment`, `ItemSelector`, `Uploader`, `DatePicker`, `TimePicker`.
- Display: `Badge`, `Chip`, `Avatar`, `Loader`, `Stepper`; `TextMotion` animates a button or link label on hover (sparingly, on a main call to action).
- Lists: `Dropdown` holding `Cell`s; `ScrollArea` for a scrolling box with thin overlay scrollbars.
- Sub-pages: every page below the top level (a detail page, a sub-page) shows a `Breadcrumb` before its title, even one level down; never a lone back button. Its items are the page the person came from (e.g. the list) and then the current page (e.g. the record's name).
- Navigation: `SidebarNav` or `TopNav` for the app's menu of pages (mark the page you are on with `current`); `AppSidebar` (Pro) when the side menu should collapse to a rail of icons or hold nested groups; `AppHeader` with a `PageHeader` (Pro); `PublicHeader` (Pro); `Tabs`; `Breadcrumb`.
- Overlays: `Tooltip` for short labels, `Popover` for content people use, `Modal` for a decision or a short form over the page (on phones it fills the screen, with the header and the actions in place; a `ConfirmModal` stays a small card), `Drawer` for details and longer forms beside it.
- Data: `Table` (sortable columns, row selection) with `Pagination` under it; `FileShare` (Pro) for sharing a link with people.
- Feedback: `Alert` inline, `Toast` after an action (`ToastProvider` + `useToast`), `EmptyState` where there is no content yet or a load failed.
- Layout: `Accordion` (Pro); for admin apps the Pro `AppShell` (side menu and sticky header; on phones the menu is a `BottomNav` at the bottom, not a Drawer: always pair an AppShell (`phoneMenu={false}`) with a `mobileOnly` BottomNav holding the top-level sections of the side menu; when they do not fit in 5 items, the last item is "More", a separate page that shows the signed-in person in a card, then a `BottomNavMenu`: the other pages in a titled card per section of the side menu, the items at the foot of the side menu (search, notifications, settings) and, as the very last row, "Edit Tabs", a page with a `BottomNavEditor` where the person picks and orders the pages in their bar; by default the page sits in a rounded white panel on a gray ground, the menu on that ground with an outlined current item, and Cards and Tables inside have a thin line instead of a shadow; the header holds the page title, its subtitle under it and a tiny status Badge beside it, with the page actions on the right; search, notifications and settings sit at the foot of the side menu above the signed-in person) and `Card` for dashboard sections; `Agenda` (Pro) for a full-page calendar (month, week, day and list views; events in the chart colors; drag to create, move and resize). For picking a date in a form use `DatePicker`, not Agenda.
- Admin data (Pro): `StatCard` for dashboard figures, `Delta` for a change with a trend arrow, `BarChart` for values over categories (one series, grouped or stacked; colors `--color-chart-1…6` come from the brand), `DonutChart` for parts of a whole with `ChartLegend` as its key, `FunnelChart` for stages that narrow (hiring, sales), `BarList` / `Meter` for amounts and shares, `PersonCell` for people in tables, `DataToolbar` above a Table, `WizardModal` for a task in steps.

## Free and Pro

Ladom UI comes in two tiers. The free components are MIT licensed. The Pro components need a Ladom UI Pro license to ship in an app: Accordion, Agenda, AppHeader, AppShell, AppSidebar, BarChart, BarList and Meter, Card, ChartLegend, DataToolbar, Delta, DonutChart, FileShare, FunnelChart, PageHeader, PersonCell, PublicHeader, StatCard and WizardModal. Their previews carry a PRO badge, their cards start with "Ladom UI Pro", and their types say `@pro`.

- Designs may use Pro components freely; the license is needed when the design is built: `LADOM_UI_KEY=<key> npx ladom-ui add <name>` copies them into an app, and the CLI refuses Pro components without a key. Licenses: https://ui.ladom.co/license.
- When a design uses any Pro component, end the hand-off with a line that names them, for example: "Uses Ladom UI Pro: AppShell, StatCard, WizardModal. Building it needs a Ladom UI Pro license (https://ui.ladom.co/license)." Do this every time, also for one Pro component.
- When the person cannot use Pro, build the same screen from free components: `SidebarNav` for `AppSidebar`, a `Table` and `Input` for `DataToolbar`, `Modal` with a `Stepper` for `WizardModal`, plain surfaces for `Card` and `StatCard`, a `Table` of dates or a `Calendar` with `events` for `Agenda`.

## Not synced

- Motion, border, grid and the text-style shorthands live in `components/bundle.css` (from `@ladom/tokens`), because `tokens.json` has no place for them; Tablet, Mobile and Narrow-density values apply in code, not on this page.
- Hanken Grotesk is a Google font and has no file here; previews load it from Google Fonts.
- Only 29 of the 229 icons are uploaded as files.
- No Ladom UI wordmark file exists in the source; only the keycap mark is included.
