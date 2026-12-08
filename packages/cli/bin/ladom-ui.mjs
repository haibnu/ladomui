#!/usr/bin/env node
// ladom-ui: copies Ladom UI components, tokens and icons into your project, from the registry at
// https://ui.ladom.co/r. Free components need nothing; Pro components need a license key in
// LADOM_UI_KEY. No dependencies: Node 20 or later.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const CONFIG = 'ladom-ui.json';
const DEFAULTS = { registry: 'https://ui.ladom.co/r', dir: 'components/ladom' };

const HELP = `ladom-ui — add Ladom UI to your project

Usage
  npx ladom-ui init [--dir components/ladom]   Set up the folder, copy the tokens and ask for
       [--brand #hex] [--font "Name"] [--yes]  your brand color and Google Fonts font (theme.css)
       [--button-radius full|square|<px>|default]   corner radius of buttons, and of form
       [--form-radius full|square|<px>|default]     fields (Input, Selectbox, Segment…)
  npx ladom-ui add <name...> [--overwrite]     Copy components (and what they need)
  npx ladom-ui update [name...] [--overwrite]  Bring installed components up to date
  npx ladom-ui diff <name>                     Show how your files differ from the latest
  npx ladom-ui icons <name...>                  Copy extra icons for your own code
  npx ladom-ui list                            List the components, their tier and updates
  npx ladom-ui skill                           Add the Claude Code skill to .claude/skills

Pro components need a license key:  LADOM_UI_KEY=ldm_pro_… npx ladom-ui add accordion
Docs: https://ui.ladom.co/en/docs/installation · License: https://ui.ladom.co/license`;

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(`--${name}`);
  if (i === -1) return undefined;
  const value = args[i + 1];
  args.splice(i, value && !value.startsWith('--') ? 2 : 1);
  return value && !value.startsWith('--') ? value : true;
};
const fail = (message) => {
  console.error(`\x1b[31m✖\x1b[0m ${message}`);
  process.exit(1);
};
const ok = (message) => console.log(`\x1b[32m✔\x1b[0m ${message}`);

const root = process.cwd();
const readConfig = () => (existsSync(join(root, CONFIG)) ? { ...DEFAULTS, ...JSON.parse(readFileSync(join(root, CONFIG), 'utf8')) } : null);
const writeConfig = (config) => writeFileSync(join(root, CONFIG), `${JSON.stringify(config, null, 2)}\n`);
const registryUrl = (config) => (process.env.LADOM_UI_REGISTRY ?? config.registry).replace(/\/$/, '');

async function get(config, file) {
  const headers = { Accept: 'application/json' };
  if (process.env.LADOM_UI_KEY) headers.Authorization = `Bearer ${process.env.LADOM_UI_KEY}`;
  let res;
  try {
    res = await fetch(`${registryUrl(config)}/${file}`, { headers });
  } catch (e) {
    fail(`Could not reach the registry at ${registryUrl(config)} (${e.cause?.code ?? e.message}).`);
  }
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
}

const sha = (text) => createHash('sha256').update(text).digest('hex').slice(0, 16);

// A file goes into the project only inside the components folder. config.files keeps the hash of
// every file as the CLI last wrote it: a file that still has that hash is untouched and can be
// replaced with a newer version; a file whose hash differs was changed by the user and is kept
// (unless overwrite).
function writeInto(config, dir, path, content, overwrite, report) {
  const target = resolve(dir, path);
  if (relative(dir, target).startsWith('..')) fail(`Refusing to write outside ${dir}: ${path}`);
  const key = relative(resolve(root, config.dir), target);
  const files = (config.files ??= {});
  if (existsSync(target)) {
    const current = readFileSync(target, 'utf8');
    if (current === content) {
      files[key] = sha(content);
      return;
    }
    if (!overwrite && files[key] !== sha(current)) {
      report.skipped.push(relative(root, target));
      return;
    }
    report.updated.push(relative(root, target));
  } else report.written.push(relative(root, target));
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content);
  files[key] = sha(content);
}

// <dir>/index.ts re-exports the public modules of every installed folder; <dir>/icons/index.ts
// every icon file. The registry lists each item's public modules (`exports`, kept in
// ladom-ui.json), so internals such as Agenda/layout never clash with another component's names.
// For folders installed from an older registry: <Folder>/<Folder> when it exists, else every file.
const moduleFile = (dir, m) => ['.ts', '.tsx'].some((ext) => existsSync(join(dir, `${m}${ext}`)));
function publicModules(dir, folder, config) {
  const listed = config.exports?.[folder];
  if (Array.isArray(listed)) return listed.filter((m) => moduleFile(dir, m));
  if (moduleFile(dir, `${folder}/${folder}`)) return [`${folder}/${folder}`];
  return readdirSync(join(dir, folder)).filter((f) => /\.tsx?$/.test(f) && !f.endsWith('.d.ts')).sort().map((f) => `${folder}/${f.replace(/\.tsx?$/, '')}`);
}

function writeIndexes(dir, config) {
  const iconsDir = join(dir, 'icons');
  if (existsSync(iconsDir)) {
    const icons = readdirSync(iconsDir).filter((f) => /^Icon.*\.ts$/.test(f)).sort();
    writeFileSync(
      join(iconsDir, 'index.ts'),
      `// Generated by ladom-ui. Do not edit.\nexport { createIcon, type IconNode, type IconProps } from './createIcon';\n${icons.map((f) => `export * from './${f.replace(/\.ts$/, '')}';`).join('\n')}\n`,
    );
  }
  const modules = readdirSync(dir)
    .filter((f) => !['icons', 'tokens'].includes(f) && statSync(join(dir, f)).isDirectory())
    .sort()
    .flatMap((folder) => publicModules(dir, folder, config).map((m) => `./${m}`));
  if (existsSync(iconsDir)) modules.push('./icons');
  writeFileSync(join(dir, 'index.ts'), `// Generated by ladom-ui. Do not edit.\n${modules.map((m) => `export * from '${m}';`).join('\n')}\n`);
}

async function add(names, { overwrite = false, quietTokens = false, updating = false } = {}) {
  let config = readConfig();
  if (!config) {
    config = { ...DEFAULTS, installed: {} };
    writeConfig(config);
    ok(`Created ${CONFIG} (components go to ${config.dir}).`);
  }
  const dir = resolve(root, config.dir);
  const { status, body: index } = await get(config, 'index.json');
  if (status !== 200) fail(`The registry answered ${status} for its index.`);
  const known = Object.fromEntries(index.items.map((i) => [i.name, i]));
  const unknown = names.filter((n) => !known[n]);
  if (unknown.length) fail(`Unknown component${unknown.length > 1 ? 's' : ''}: ${unknown.join(', ')}. Run "npx ladom-ui list".`);

  // Everything the request needs, dependencies first.
  const order = [];
  const visit = (name) => {
    if (order.includes(name)) return;
    for (const d of known[name].dependencies) visit(d);
    order.push(name);
  };
  names.forEach(visit);
  const pro = order.filter((n) => known[n].tier === 'pro');
  if (pro.length && !process.env.LADOM_UI_KEY) fail(`${pro.join(', ')} ${pro.length > 1 ? 'are' : 'is'} Ladom UI Pro. Set LADOM_UI_KEY to your license key (https://ui.ladom.co/license).`);

  // Fetch everything before writing anything.
  const items = [];
  for (const name of order) {
    const { status: s, body } = await get(config, `${name}.json`);
    if (s === 401) fail(body.error ?? `Your license key was not accepted for "${name}".`);
    if (s !== 200) fail(`The registry answered ${s} for "${name}".`);
    items.push(body);
  }
  const iconNames = new Set(items.flatMap((i) => i.icons));
  const icons = iconNames.size ? (await get(config, 'icons.json')).body.icons : {};

  const report = { written: [], updated: [], skipped: [] };
  for (const item of items) for (const f of item.files) writeInto(config, dir, f.path, f.content, overwrite, report);
  // The icons the items use, plus (on update) every icon already in the project.
  const iconsDir = join(dir, 'icons');
  if (updating && existsSync(iconsDir)) for (const f of readdirSync(iconsDir)) if (/^Icon.*\.ts$/.test(f)) iconNames.add(f.replace(/\.ts$/, ''));
  if (iconNames.size) {
    const all = icons.createIcon ? icons : (await get(config, 'icons.json')).body.icons;
    writeInto(config, dir, 'icons/createIcon.tsx', all.createIcon, overwrite, report);
    for (const name of [...iconNames].sort()) if (all[name]) writeInto(config, dir, `icons/${name}.ts`, all[name], overwrite, report);
  }
  for (const item of items) {
    const folder = item.files[0]?.path.split('/')[0];
    if (folder && folder !== 'tokens' && Array.isArray(item.exports)) (config.exports ??= {})[folder] = item.exports;
  }
  writeIndexes(dir, config);
  const before = { ...(config.installed ?? {}) };
  // A file the user kept leaves its item out of date, so update offers it again.
  const keptIn = (item) => item.files.some((f) => report.skipped.includes(relative(root, resolve(dir, f.path))));
  config.installed = { ...config.installed, ...Object.fromEntries(items.map((i) => [i.name, keptIn(i) ? (before[i.name] ?? 'changed') : i.hash])) };
  writeConfig(config);

  if (updating) {
    const changed = items.filter((i) => i.files.some((f) => report.updated.includes(relative(root, resolve(dir, f.path))) || report.written.includes(relative(root, resolve(dir, f.path)))));
    if (changed.length) ok(`Updated ${changed.map((i) => i.name).join(', ')} (${report.updated.length + report.written.length} file${report.updated.length + report.written.length > 1 ? 's' : ''}).`);
    else if (!report.skipped.length) ok('Everything is up to date.');
  } else {
    const shown = items.filter((i) => (i.type === 'component' || (i.type === 'tokens' && !quietTokens)) && (names.includes(i.name) || !before[i.name])).map((i) => `${i.name}${i.tier === 'pro' ? ' (Pro)' : ''}`);
    if (shown.length) ok(`Added ${shown.join(', ')} to ${config.dir}.`);
    if (report.updated.length) console.log(`  Updated ${report.updated.length} file${report.updated.length > 1 ? 's' : ''} you had not changed.`);
  }
  if (report.skipped.length)
    console.log(`  Kept ${report.skipped.length} file${report.skipped.length > 1 ? 's' : ''} you changed: ${report.skipped.join(', ')}\n  See the differences with "npx ladom-ui diff <name>"; replace them with --overwrite.`);
  if (!updating) console.log(`  Import from "${config.dir.startsWith('.') ? config.dir : `@/${config.dir}`}" (or a relative path).`);
}

// A small line diff (longest common subsequence) with two lines of context around each change.
function diffLines(a, b) {
  const x = a.split('\n');
  const y = b.split('\n');
  const n = x.length;
  const m = y.length;
  const lcs = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) lcs[i][j] = x[i] === y[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
  const ops = [];
  let i = 0;
  let j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && x[i] === y[j]) (ops.push([' ', x[i]]), i++, j++);
    else if (i < n && (j === m || lcs[i + 1][j] >= lcs[i][j + 1])) (ops.push(['-', x[i]]), i++);
    else (ops.push(['+', y[j]]), j++);
  }
  const keep = ops.map((_, k) => ops.slice(Math.max(0, k - 2), k + 3).some(([op]) => op !== ' '));
  const out = [];
  ops.forEach(([op, line], k) => {
    if (!keep[k]) {
      if (out[out.length - 1] !== '  …') out.push('  …');
      return;
    }
    out.push(op === '+' ? `\x1b[32m+ ${line}\x1b[0m` : op === '-' ? `\x1b[31m- ${line}\x1b[0m` : `  ${line}`);
  });
  return out.join('\n');
}

// --- Brand: init asks for the brand color and the font and writes <dir>/theme.css, which loads the
// tokens and sets them. The primary scale is derived from the brand color with the same steps the
// default palette uses (#3c3c3c → natural #494949, tint #5e5e5e, soft #ededed, shade #222222).
const DEFAULT_BRAND = '#3c3c3c';
const DEFAULT_FONT = 'Hanken Grotesk';
const FONT_WEIGHTS = [400, 500, 700]; // --font-weight-regular, -normal, -bold

const parseHex = (value) => {
  const m = String(value).trim().replace(/^#/, '').match(/^([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1];
  return `#${h.toLowerCase()}`;
};
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (c) => `#${c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('')}`;
const mix = (hex, target, t) => toHex(rgb(hex).map((v) => v + (target - v) * t));
const luminance = (hex) => {
  const [r, g, b] = rgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const primaryScale = (brand) => {
  const lightText = contrast(brand, '#ffffff') >= contrast(brand, '#1a1711');
  return {
    natural: mix(brand, 255, 0.067),
    tint: mix(brand, 255, 0.174),
    soft: mix(brand, 255, 0.908),
    shade: mix(brand, 0, 0.433),
    on: lightText ? '#ffffff' : 'var(--color-static-black-alpha-96)',
    onTint: lightText ? 'var(--color-static-white-alpha-64)' : 'var(--color-static-black-alpha-72)',
  };
};

const googleFontsCss = (font, weights = FONT_WEIGHTS) =>
  `https://fonts.googleapis.com/css2?family=${font.trim().replace(/\s+/g, '+')}${weights ? `:wght@${weights.join(';')}` : ''}&display=swap`;

// The font's name as Google Fonts spells it, or null if Google Fonts does not have it. The family
// list makes "dm sans" find "DM Sans"; without it, the CSS API checks the name as written.
let googleFamilies;
async function findGoogleFont(name) {
  const key = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (googleFamilies === undefined) {
    try {
      const text = await (await fetch('https://fonts.google.com/metadata/fonts')).text();
      googleFamilies = JSON.parse(text.slice(text.indexOf('{'))).familyMetadataList.map((f) => ({ family: f.family, weights: Object.keys(f.fonts ?? {}) }));
    } catch {
      googleFamilies = null;
    }
  }
  if (googleFamilies) {
    const match = googleFamilies.find((f) => key(f.family) === key(name));
    return match ? { font: match.family, allWeights: FONT_WEIGHTS.every((w) => match.weights.includes(String(w))) } : null;
  }
  for (const font of [name.trim()]) {
    for (const weights of [FONT_WEIGHTS, null]) {
      try {
        const res = await fetch(googleFontsCss(font, weights));
        if (res.ok) return { font, allWeights: Boolean(weights) };
      } catch {
        return { font: name.trim(), allWeights: true, offline: true };
      }
    }
  }
  return null;
}

// Radius roles (config/radius-roles.json in the tokens): buttons and form fields share the Figma
// form-element radius unless the theme gives one of them its own: full (pill), square (0) or pixels.
const parseRadius = (value) => {
  const v = String(value).trim().toLowerCase();
  if (v === 'full' || v === 'square' || v === 'default') return v;
  const m = v.match(/^(\d+(?:\.\d+)?)(px)?$/);
  return m ? `${Number(m[1])}px` : null;
};
const radiusValue = (radius) => (radius === 'full' ? 'var(--radius-full)' : radius === 'square' ? '0px' : radius);

async function askTheme(current, { brand, font, buttonRadius, formRadius, yes }) {
  const theme = { ...current };
  for (const [name, value, field] of [['button-radius', buttonRadius, 'buttonRadius'], ['form-radius', formRadius, 'formRadius']]) {
    if (value === undefined) continue;
    const radius = parseRadius(value);
    if (radius === null) fail(`--${name} must be full, square, default or a number of pixels such as 4 (got "${value}").`);
    if (radius === 'default') delete theme[field];
    else theme[field] = radius;
  }
  const radii = { ...(theme.buttonRadius && { buttonRadius: theme.buttonRadius }), ...(theme.formRadius && { formRadius: theme.formRadius }) };
  if (typeof brand === 'string') {
    const hex = parseHex(brand);
    if (!hex) fail(`--brand must be a hex color such as #2563eb (got "${brand}").`);
    theme.brand = hex;
  }
  if (typeof font === 'string') {
    const found = await findGoogleFont(font);
    if (!found) fail(`Google Fonts has no font called "${font}". Find the exact name at https://fonts.google.com.`);
    theme.font = found.font;
  }
  const interactive = process.stdin.isTTY && process.stdout.isTTY && !yes;
  if (!interactive) {
    if (theme.brand === undefined || theme.font === undefined)
      console.log('  Using the Ladom defaults for what was not given. Set your brand with --brand <hex> and --font "<Google Fonts name>".');
    return { brand: theme.brand ?? DEFAULT_BRAND, font: theme.font ?? DEFAULT_FONT, ...radii };
  }
  const { createInterface } = await import('node:readline/promises');
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    console.log('\nYour brand (press Enter to keep the value in brackets)\n');
    if (typeof brand !== 'string') {
      for (;;) {
        const answer = (await rl.question(`  Brand color, as a hex code [${theme.brand ?? DEFAULT_BRAND}]: `)).trim();
        if (!answer) break;
        const hex = parseHex(answer);
        if (hex) {
          theme.brand = hex;
          break;
        }
        console.log('  That is not a hex color; write it like #2563eb.');
      }
    }
    if (typeof font !== 'string') {
      console.log('\n  Your font must be on Google Fonts. Find it at https://fonts.google.com and copy its name (e.g. Inter, DM Sans).');
      for (;;) {
        const answer = (await rl.question(`  Font [${theme.font ?? DEFAULT_FONT}]: `)).trim();
        if (!answer) break;
        const found = await findGoogleFont(answer);
        if (found) {
          theme.font = found.font;
          if (found.offline) console.log('  Could not reach Google Fonts to check the name; using it as written.');
          else if (!found.allWeights) console.log(`  Note: ${found.font} does not have every weight Ladom UI uses (400, 500, 700); the browser will fill in.`);
          break;
        }
        console.log(`  Google Fonts has no font called "${answer}". Check the name at https://fonts.google.com.`);
      }
    }
    console.log('');
  } finally {
    rl.close();
  }
  return { brand: theme.brand ?? DEFAULT_BRAND, font: theme.font ?? DEFAULT_FONT, ...radii };
}

// Text and lines in the primary color must stand out from the surfaces (config/color-roles.json in
// the tokens: 4.5:1 for text and icons, 3:1 for lines). The surfaces come from the copied tokens.
const ROLES = [
  { name: 'primary-foreground', min: 4.5, what: 'text and icons' },
  { name: 'primary-line', min: 3, what: 'lines' },
];
const SURFACES = ['surface-background', 'surface-level-1', 'surface-level-2'];
function readSurfaces(dir) {
  const fallback = { light: ['#f2f2f2', '#ffffff', '#fafafa'], dark: ['#030805', '#1a1a1a', '#232323'] };
  try {
    const css = readFileSync(join(dir, 'tokens', 'color.css'), 'utf8');
    const block = (selector) => css.split(selector)[1]?.split('}')[0] ?? '';
    const values = (text) => SURFACES.map((n) => parseHex(text.match(new RegExp(`--color-${n}:\\s*(#[0-9a-f]{3,6})\\b`, 'i'))?.[1] ?? '')).filter(Boolean);
    const light = values(block(':root {'));
    const dark = values(block(':root[data-theme="dark"] {'));
    return { light: light.length ? light : fallback.light, dark: dark.length ? dark : fallback.dark };
  } catch {
    return fallback;
  }
}
// The brand color, darkened (light theme) or lightened (dark theme) in small steps of HSL lightness,
// keeping its hue and saturation, until it reaches the contrast on every surface.
const toHsl = (hex) => {
  const [r, g, b] = rgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
};
const fromHsl = ([h, s, l]) => {
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const ch = (t) => {
    const u = t < 0 ? t + 1 : t > 1 ? t - 1 : t;
    return u < 1 / 6 ? p + (q - p) * 6 * u : u < 1 / 2 ? q : u < 2 / 3 ? p + (q - p) * (2 / 3 - u) * 6 : p;
  };
  return toHex([ch(h + 1 / 3), ch(h), ch(h - 1 / 3)].map((v) => v * 255));
};
function contrastSafe(brand, surfaces, min, target) {
  const passes = (c) => Math.min(...surfaces.map((s) => contrast(c, s))) >= min;
  if (passes(brand)) return brand;
  const [h, s, l] = toHsl(brand);
  for (let step = 1; step <= 100; step++) {
    const c = fromHsl([h, s, Math.min(1, Math.max(0, l + (target ? 0.01 : -0.01) * step))]);
    if (passes(c)) return c;
  }
  return toHex([target, target, target]);
}
function contrastRoles(brand, surfaces) {
  const out = { light: {}, dark: {} };
  for (const r of ROLES) {
    const light = contrastSafe(brand, [...surfaces.light, primaryScale(brand).soft], r.min, 0);
    const dark = contrastSafe(brand, surfaces.dark, r.min, 255);
    if (light !== brand) out.light[r.name] = { color: light, ...r, was: Math.min(...surfaces.light.map((s) => contrast(brand, s))) };
    if (dark !== brand) out.dark[r.name] = { color: dark, ...r, was: Math.min(...surfaces.dark.map((s) => contrast(brand, s))) };
  }
  return out;
}

function themeCss({ brand, font, buttonRadius, formRadius }, surfaces) {
  const lines = [
    '/* Your brand, written by `npx ladom-ui init` from ladom-ui.json ("theme"). Import this file once',
    '   at the root of your app: it loads the Ladom UI tokens, then sets your brand color and font.',
    '   Run init again to change them (an edited file is kept unless you pass --overwrite). */',
    '@import "./tokens/index.css";',
  ];
  if (brand !== DEFAULT_BRAND) {
    const p = primaryScale(brand);
    lines.push(
      '',
      ':root {',
      `  --color-static-brand-color: ${brand};`,
      '  /* Light only: in Dark the tokens mix the brand into the dark surface. */',
      `  --color-primary-soft: ${p.soft};`,
      '}',
      '',
      '/* The primary scale, derived from the brand color. The Dark theme uses it too. */',
      ':root,',
      ':root[data-theme="dark"] {',
      `  --color-primary-natural: ${p.natural};`,
      `  --color-primary-tint: ${p.tint};`,
      `  --color-primary-shade: ${p.shade};`,
      `  --color-on-primary: ${p.on};`,
      `  --color-on-primary-tint: ${p.onTint};`,
      '}',
    );
    const roles = contrastRoles(brand, surfaces);
    for (const theme of ['light', 'dark']) {
      const set = Object.values(roles[theme]);
      if (!set.length) continue;
      const body = [
        ...set.map((r) => `  --color-${r.name}: ${r.color};`),
        ...(roles[theme]['primary-foreground'] ? ['  --color-link-color: var(--color-primary-foreground);'] : []),
      ];
      lines.push(
        '',
        `/* ${brand} is ${set[0].was.toFixed(1)}:1 on the ${theme} surfaces, too low for ${set.map((r) => `${r.what} (${r.min}:1)`).join(' and ')}.`,
        `   They use a ${theme === 'light' ? 'darker' : 'lighter'} step of it; fills (buttons, checkboxes, switches) keep the brand color. */`,
      );
      // Dark applies by the device setting unless data-theme is set, and with data-theme="dark".
      if (theme === 'light') lines.push(':root {', ...body, '}');
      else lines.push('@media (prefers-color-scheme: dark) {', '  :root:not([data-theme]) {', ...body.map((l) => `  ${l}`), '  }', '}', ':root[data-theme="dark"] {', ...body, '}');
    }
  }
  if (buttonRadius || formRadius) {
    const set = (role, radius) => (radius ? [`  --radius-${role}: ${radiusValue(radius)};`, `  --radius-${role}-small: ${radiusValue(radius)};`] : []);
    lines.push(
      '',
      '/* Corner radius of buttons and form fields; without it both take the Ladom form-element radius. */',
      ':root {',
      ...set('button', buttonRadius),
      ...set('form', formRadius),
      '}',
    );
  }
  if (font !== DEFAULT_FONT) {
    lines.push(
      '',
      `/* ${font} from Google Fonts, loaded by the app as --font-brand (next/font) or by name (<link>). */`,
      ':root {',
      `  --font-family: var(--font-brand, "${font}"), system-ui, sans-serif;`,
      '}',
    );
  }
  return `${lines.join('\n')}\n`;
}

function writeTheme(config, overwrite) {
  const dir = resolve(root, config.dir);
  const report = { written: [], updated: [], skipped: [] };
  const surfaces = readSurfaces(dir);
  writeInto(config, dir, 'theme.css', themeCss(config.theme, surfaces), overwrite, report);
  writeConfig(config);
  const { brand, font, buttonRadius, formRadius } = config.theme;
  if (report.skipped.length) console.log(`  Kept your changed ${report.skipped[0]}; use --overwrite to rewrite it from ladom-ui.json.`);
  else {
    ok(`Theme: brand ${brand}${brand === DEFAULT_BRAND ? ' (Ladom default)' : ''}, font ${font}${font === DEFAULT_FONT ? ' (Ladom default)' : ''}${buttonRadius ? `, button radius ${buttonRadius}` : ''}${formRadius ? `, form radius ${formRadius}` : ''} → ${config.dir}/theme.css`);
    const fix = brand === DEFAULT_BRAND ? null : contrastRoles(brand, surfaces).light;
    if (fix && Object.keys(fix).length)
      console.log(`  ${brand} is ${Object.values(fix)[0].was.toFixed(1)}:1 on light surfaces, so text and lines in the brand color use ${Object.values(fix).map((r) => `${r.color} (${r.what})`).join(' and ')}; fills keep ${brand}.`);
  }
}

const command = args.shift();
const overwrite = flag('overwrite') === true;
if (!command || command === '--help' || command === '-h' || command === 'help') {
  console.log(HELP);
} else if (command === 'init') {
  const dir = flag('dir');
  const registry = flag('registry');
  const config = { ...DEFAULTS, ...(readConfig() ?? {}), ...(typeof dir === 'string' ? { dir } : {}), ...(typeof registry === 'string' ? { registry } : {}), installed: readConfig()?.installed ?? {} };
  config.theme = await askTheme(config.theme ?? {}, { brand: flag('brand'), font: flag('font'), buttonRadius: flag('button-radius'), formRadius: flag('form-radius'), yes: flag('yes') === true });
  writeConfig(config);
  ok(`Wrote ${CONFIG}.`);
  await add(['tokens'], { overwrite });
  writeTheme(readConfig(), overwrite);
  const at = config.dir.startsWith('.') ? config.dir : `@/${config.dir}`;
  const font = config.theme.font ?? DEFAULT_FONT;
  const custom = font !== DEFAULT_FONT;
  console.log(`
Next:
  1. Import the theme once, at the root of your app:    import '${at}/theme.css';
  2. Load ${font} as ${custom ? '--font-brand' : '--font-hanken-grotesk'} on <html>. With next/font:
       import { ${font.replace(/[^A-Za-z0-9]+/g, '_')} } from 'next/font/google';
       const font = ${font.replace(/[^A-Za-z0-9]+/g, '_')}({ subsets: ['latin', 'latin-ext'], variable: '${custom ? '--font-brand' : '--font-hanken-grotesk'}' });
       <html className={font.variable}>
     Without Next.js: <link rel="stylesheet" href="${googleFontsCss(font)}">
  3. Add components:                                    npx ladom-ui add button input`);
} else if (command === 'add') {
  if (!args.length) fail('Name the components to add, e.g. "npx ladom-ui add button input".');
  await add(args, { overwrite, quietTokens: true });
} else if (command === 'update') {
  // Everything installed (or the named items) that the registry has a newer version of.
  const config = readConfig();
  if (!config) fail('Run "npx ladom-ui init" first.');
  const { status, body: index } = await get(config, 'index.json');
  if (status !== 200) fail(`The registry answered ${status} for its index.`);
  const installed = config.installed ?? {};
  const unknown = args.filter((n) => !installed[n]);
  if (unknown.length) fail(`Not installed: ${unknown.join(', ')}. Add ${unknown.length > 1 ? 'them' : 'it'} with "npx ladom-ui add".`);
  const names = args.length ? args : Object.keys(installed);
  const outdated = overwrite || args.length ? names : names.filter((n) => index.items.find((i) => i.name === n)?.hash !== installed[n]);
  await add(outdated.length ? outdated : ['tokens'], { overwrite, updating: true });
} else if (command === 'diff') {
  // How the project's files differ from the registry's latest version of an item.
  const config = readConfig();
  if (!config) fail('Run "npx ladom-ui init" first.');
  if (args.length !== 1) fail('Name one component, e.g. "npx ladom-ui diff button".');
  const { status, body: item } = await get(config, `${args[0]}.json`);
  if (status === 401) fail(item.error);
  if (status !== 200) fail(`The registry answered ${status} for "${args[0]}".`);
  const dir = resolve(root, config.dir);
  let same = true;
  for (const f of item.files) {
    const target = resolve(dir, f.path);
    const current = existsSync(target) ? readFileSync(target, 'utf8') : '';
    if (current === f.content) continue;
    same = false;
    console.log(`\n\x1b[1m${relative(root, target)}\x1b[0m ${current ? '' : '(missing)'}\n${diffLines(current, f.content)}`);
  }
  if (same) ok(`${args[0]} matches the latest version.`);
  else console.log(`\n  - your file   + latest version\n  Take the latest with "npx ladom-ui update ${args[0]} --overwrite".`);
} else if (command === 'icons') {
  // Extra icons for your own code: npx ladom-ui icons IconAdd IconShare (or add, share).
  const config = readConfig();
  if (!config) fail('Run "npx ladom-ui init" first.');
  const { status, body } = await get(config, 'icons.json');
  if (status !== 200) fail(`The registry answered ${status} for the icons.`);
  const wanted = args.map((a) => (a.startsWith('Icon') ? a : `Icon${a.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase())}`));
  const missing = wanted.filter((n) => !body.icons[n]);
  if (!args.length || missing.length) fail(args.length ? `Unknown icon${missing.length > 1 ? 's' : ''}: ${missing.join(', ')}. Browse them at https://ui.ladom.co/en/docs/foundations/icons.` : 'Name the icons, e.g. "npx ladom-ui icons add share".');
  const dir = resolve(root, config.dir);
  const report = { written: [], updated: [], skipped: [] };
  writeInto(config, dir, 'icons/createIcon.tsx', body.icons.createIcon, overwrite, report);
  for (const n of wanted) writeInto(config, dir, `icons/${n}.ts`, body.icons[n], overwrite, report);
  writeIndexes(dir, config);
  writeConfig(config);
  ok(`Added ${wanted.join(', ')} to ${config.dir}/icons.`);
} else if (command === 'skill') {
  // The Claude Code skill that teaches Claude the components and the rules.
  const { status, body } = await get(readConfig() ?? DEFAULTS, 'skill.json');
  if (status !== 200) fail(`The registry answered ${status} for the skill.`);
  const report = { written: [], updated: [], skipped: [] };
  // Tracked with the component files, by its path from the project root.
  const config = readConfig();
  const tracking = { dir: '.', files: (config?.files ?? {}) };
  writeInto(tracking, root, body.path, body.content, overwrite, report);
  if (config) writeConfig({ ...config, files: tracking.files });
  if (report.skipped.length) console.log(`  Kept your changed ${body.path}; use --overwrite to replace it.`);
  else ok(report.written.length ? `Added the Claude Code skill to ${body.path}.` : report.updated.length ? `Updated ${body.path}.` : `${body.path} is up to date.`);
} else if (command === 'list') {
  const config = readConfig() ?? DEFAULTS;
  const { status, body } = await get(config, 'index.json');
  if (status !== 200) fail(`The registry answered ${status}.`);
  const installed = config.installed ?? {};
  for (const tier of ['free', 'pro']) {
    console.log(`\n${tier === 'free' ? 'Free' : 'Pro (needs LADOM_UI_KEY)'}`);
    for (const i of body.items.filter((x) => x.type === 'component' && x.tier === tier))
      console.log(`  ${installed[i.name] ? '●' : '○'} ${i.name.padEnd(14)} ${i.description}${installed[i.name] && installed[i.name] !== i.hash ? '  \x1b[33m(update available)\x1b[0m' : ''}`);
  }
  console.log('');
} else {
  fail(`Unknown command "${command}". Run "npx ladom-ui --help".`);
}
