'use client';

import { useState } from 'react';
import { FormField, Selectbox, type SelectboxSize } from '@ladom/ui';
import { CodeBlock } from '@/components/docs/CodeBlock';
import { ControlCheck, ControlSelect } from '@/components/docs/Controls';
import { useView } from '@/components/docs/ViewSwitch';
import styles from '@/components/docs/docs.module.css';
import { useLocale } from '@/components/useLocale';
import { ThemeRow } from '@/components/customize/ThemeRow';

type Type = 'basic' | 'inner' | 'multiselect' | 'chip';
type State = 'default' | 'hover' | 'focus' | 'active';
const SIZES: SelectboxSize[] = ['large', 'medium', 'small', 'tiny'];
const FIGMA_TYPE: Record<Type, string> = { basic: 'Basic', inner: 'Inner Label', multiselect: 'Multiselect', chip: 'Chip' };
const COPY = {
  en: {
    type: 'Type', size: 'Size', state: 'State', error: 'Error', disabled: 'Disabled', fluid: 'Fluid', searchable: 'Searchable', creatable: 'Add typed values (onCreate)', floating: 'Floating label (large)', withField: 'With label and hint',
    figma: 'Figma variant', code: 'Code', label: 'City', hint: 'Where you live', placeholder: 'Select a city', search: 'Search', add: (t: string) => `Add "${t}"`,
    cities: ['Istanbul', 'Ankara', 'Izmir', 'Bursa', 'Antalya', 'Eskişehir', 'Trabzon'],
  },
  tr: {
    type: 'Tip', size: 'Boyut', state: 'Durum', error: 'Hata', disabled: 'Pasif', fluid: 'Tam genişlik', searchable: 'Aranabilir', creatable: 'Yazılanı ekle (onCreate)', floating: 'Floating label (large)', withField: 'Label ve hint ile',
    figma: 'Figma varyantı', code: 'Kod', label: 'Şehir', hint: 'Yaşadığınız şehir', placeholder: 'Şehir seçin', search: 'Ara', add: (t: string) => `“${t}” ekle`,
    cities: ['İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Eskişehir', 'Trabzon'],
  },
};
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function SelectboxPlayground() {
  const { lang } = useLocale();
  const { view } = useView();
  const c = COPY[lang];
  const [type, setType] = useState<Type>('basic');
  const [size, setSize] = useState<SelectboxSize>('medium');
  const [state, setState] = useState<State>('default');
  const [error, setError] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [fluid, setFluid] = useState(true);
  const [searchable, setSearchable] = useState(false);
  const [creatable, setCreatable] = useState(false);
  const [added, setAdded] = useState<string[]>([]);
  const [withField, setWithField] = useState(false);
  const [one, setOne] = useState<string>('');
  const [many, setMany] = useState<string[]>([]);

  const [floatingOn, setFloatingOn] = useState(true);
  // The floating label works on Large only (it replaces the inner label there).
  const floating = size === 'large' && floatingOn && type !== 'inner';
  const shownSize = size;
  const options = [...c.cities, ...added].map((label) => ({ value: label.toLocaleLowerCase('en'), label }));
  const create = searchable && creatable;
  const onCreate = (text: string) => {
    const value = text.toLocaleLowerCase('en');
    setAdded((a) => [...a, text]);
    if (multiple) setMany((m) => [...m, value]);
    else setOne(value);
  };
  const multiple = type === 'multiselect' || type === 'chip';
  const common = {
    options,
    fluid,
    error,
    disabled,
    searchable,
    searchPlaceholder: c.search,
    onCreate: create ? onCreate : undefined,
    createLabel: c.add,
    placeholder: c.placeholder,
    innerLabel: type === 'inner' ? c.label : undefined,
    'data-state': state === 'default' ? undefined : state,
    'aria-label': withField || type === 'inner' || floating ? undefined : c.label,
    ...(floating ? { size: 'large' as const, floatingLabel: c.label } : { size }),
  } as const;
  const box = multiple ? (
    <Selectbox {...common} multiple display={type === 'chip' ? 'chips' : 'count'} value={many} onChange={setMany} />
  ) : (
    <Selectbox {...common} value={one} onChange={setOne} />
  );

  const props = [
    `options={cities}`,
    shownSize !== 'medium' && `size="${shownSize}"`,
    type === 'inner' && `innerLabel="${c.label}"`,
    floating && `floatingLabel="${c.label}"`,
    multiple && 'multiple',
    type === 'chip' && 'display="chips"',
    !fluid && 'fluid={false}',
    searchable && 'searchable',
    create && 'onCreate={addOption}',
    error && 'error',
    disabled && 'disabled',
    'value={value}',
    'onChange={setValue}',
  ].filter(Boolean);
  const tag = `<Selectbox${props.map((p) => `\n  ${p}`).join('')}\n/>`;
  const code = withField
    ? `import { FormField, Selectbox } from '@ladom/ui';\n\n<FormField label="${c.label}" hint="${c.hint}">\n  ${tag.replace(/\n/g, '\n  ')}\n</FormField>`
    : `import { Selectbox } from '@ladom/ui';\n\n${tag}`;
  const figma = withField
    ? `Form Selectbox\nShow Label=True\nShow Hint=True\nDropdown=False\n\n🎛 Type=${FIGMA_TYPE[type]}\n👕 Size=${cap(shownSize)}\n🕹 State=${cap(state)}`
    : `🎛 Type=${FIGMA_TYPE[type]}\n👕 Size=${cap(shownSize)}\n🕹 State=${cap(state)}\nDisable=${disabled ? 'True' : 'False'}\nError=${error ? 'True' : 'False'}\nFluid=${fluid ? 'True' : 'False'}`;
  const toggles: [string, boolean, (v: boolean) => void][] = [
    [c.error, error, setError],
    [c.disabled, disabled, setDisabled],
    [c.fluid, fluid, setFluid],
    [c.searchable, searchable, setSearchable],
    ...(searchable ? [[c.creatable, creatable, setCreatable] as [string, boolean, (v: boolean) => void]] : []),
    [c.withField, withField, setWithField],
  ];

  return (
    <div className={styles.playground}>
      <div className={styles.stage} style={{ alignItems: 'flex-start', minBlockSize: 360 }}>
        <div style={{ inlineSize: 280 }}>
          {withField ? (
            <FormField label={c.label} hint={c.hint} error={error ? (lang === 'tr' ? 'Bir şehir seçin' : 'Choose a city') : undefined}>
              {box}
            </FormField>
          ) : (
            box
          )}
        </div>
      </div>
      <div className={styles.controls}>
        <ThemeRow />
        <ControlSelect
          label={c.type}
          value={type}
          options={[
            { value: 'basic', label: 'basic' },
            { value: 'inner', label: 'inner label' },
            { value: 'multiselect', label: 'multiselect' },
            { value: 'chip', label: 'chip' },
          ]}
          onChange={setType}
        />
        <ControlSelect label={c.size} value={size} options={SIZES} onChange={setSize} />
        {size === 'large' && type !== 'inner' && <ControlCheck label={c.floating} checked={floatingOn} onChange={setFloatingOn} />}
        <ControlSelect label={c.state} value={state} options={['default', 'hover', 'focus', 'active'] as const} onChange={setState} />
        {toggles.map(([label, value, set]) => (
          <ControlCheck key={label} label={label} checked={value} onChange={set} />
        ))}
      </div>
      <div className={styles.output}>
        <p className={styles.outputTitle}>{view === 'designer' ? c.figma : c.code}</p>
        <CodeBlock code={view === 'designer' ? figma : code} />
      </div>
    </div>
  );
}
