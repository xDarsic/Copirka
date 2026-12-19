#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { parseArgs } = require('util');
const { pathToFileURL } = require('url');
const readline = require('readline/promises');
const { config, paths, readme } = require('./config');

const ROOT_DIR = paths.rootDir;
const basePkg = JSON.parse(fs.readFileSync(paths.srcPackage, 'utf8'));

const MODES = ['readme', 'release', 'portable', 'linux-portable', 'linux-full', 'macos-portable', 'all'];

const HELP_TEXT = `
Copirka2 README Build System

Usage:
  node scripts/readme_gen.js [mode] [options]

Modes:
  readme                Build README.md (root) + docs/readme-locales/README.<LANG>.md
  release               Build docs/release-locales/RELEASE.<LANG>.md
  portable              Build a single English README.txt for Windows portable (temp folder)
  linux-portable        Build a single English README.txt for Linux portable (temp folder)
  linux-full            Build a single English README.txt for Linux full (temp folder)
  macos-portable        Build a single English README.txt for macOS portable (temp folder)

Options:
      --langs <list>    Comma-separated language codes (e.g. "ru,en,de"). Default: all
      --clean           Wipe generated output folders before building
  -h, --help            Show this help message

Examples:
  node scripts/readme_gen.js                     Open the interactive menu
  node scripts/readme_gen.js all --clean         Clean and rebuild everything
  node scripts/readme_gen.js readme --langs ru,en
  node scripts/readme_gen.js release
`;

// === UTILS ===

function log(text) {
  console.log(text);
}

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function relFromFile(fromFileAbs, toAbs) {
  return toPosix(path.relative(path.dirname(fromFileAbs), toAbs));
}

/**
 * Replace every {placeholder} token found in the template with the matching
 * context value. Unknown tokens are left untouched so misconfigurations are
 * visible in the output instead of silently disappearing.
 */
function render(template, ctx) {
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(ctx, key) ? String(ctx[key]) : match
  );
}

function readTemplate(absPath) {
  return fs.readFileSync(absPath, 'utf8').replace(/\r\n/g, '\n');
}

function writeFile(absPath, content) {
  fs.mkdirSync(path.dirname(absPath), { recursive: true });
  fs.writeFileSync(absPath, content, 'utf8');
  log(`  ✅ ${toPosix(path.relative(ROOT_DIR, absPath))}`);
}

// === METADATA ===

const meta = {
  app_name: config.app.executableName || 'Copirka2',
  version: basePkg.version,
  version_date: basePkg.version_date || '',
  author: basePkg.author || 'xDarsic',
  nwVersion: config.nw.platforms.win.version || config.nw.defaultVersion,
  github: config.links.github,
  github_issues: `${config.links.github}/issues`,
  branch: readme.branch
};

// === OUTPUT PATHS ===

function readmeOutAbs(lang) {
  return lang.root
    ? readme.output.rootReadme
    : path.join(readme.output.readmeLocalesDir, `README.${lang.code.toUpperCase()}.md`);
}

function releaseOutAbs(lang) {
  return path.join(readme.output.releaseLocalesDir, `RELEASE.${lang.code.toUpperCase()}.md`);
}

/** Repository-relative path of a language README (for absolute GitHub links). */
function readmeRepoPath(lang) {
  return toPosix(path.relative(ROOT_DIR, readmeOutAbs(lang)));
}

/** Absolute GitHub URL of a language README. */
function readmeUrl(lang) {
  return `${meta.github}/blob/${meta.branch}/${readmeRepoPath(lang)}`;
}

/** Absolute GitHub URL of a language release-notes file. */
function releaseFileUrl(lang) {
  const repoPath = toPosix(path.relative(ROOT_DIR, releaseOutAbs(lang)));
  return `${meta.github}/blob/${meta.branch}/${repoPath}`;
}

/** Absolute GitHub URL of the canonical release page for the current version. */
function releasePageUrl() {
  return `${meta.github}/releases/tag/v${meta.version}`;
}

// === GENERATED SECTIONS ===

function buildReadmeSelector(activeCode, activeOutAbs) {
  const langs = readme.languages;
  return langs
    .map((lang, i) => {
      const bullet = i < langs.length - 1 ? '&ensp;&bull;&ensp;' : '';
      if (lang.code === activeCode) {
        return `<font size="5"><b>${lang.label}</b></font>${bullet}`;
      }
      const href = relFromFile(activeOutAbs, readmeOutAbs(lang));
      return `<a href="${href}">${lang.label}</a>${bullet}`;
    })
    .join('');
}

function buildReleaseSelector(activeCode) {
  const langs = readme.languages;
  return langs
    .map((lang, i) => {
      const bullet = i < langs.length - 1 ? '&ensp;&bull;&ensp;' : '';
      if (lang.code === activeCode) {
        return `<font size="5"><b>${lang.label}</b></font>${bullet}`;
      }
      // The canonical (English) release lives on the GitHub release page itself,
      // every other language links to its own release-notes file in the repo.
      const href = lang.root ? releasePageUrl() : releaseFileUrl(lang);
      return `<a href="${href}">${lang.label}</a>${bullet}`;
    })
    .join('');
}

/**
 * "Back to the release page" link shown only on localized release-notes files
 * (the canonical release IS the release page, so it stays empty there).
 */
function buildBackToRelease(lang, dict) {
  if (lang.root) return '';
  const text = dict.back_to_release || 'Back to the release page';
  return `<p align="center"><a href="${releasePageUrl()}">← ${text}</a></p>`;
}

function buildScreenshots(activeOutAbs) {
  return readme.screenshots
    .map((shot) => {
      const abs = path.resolve(ROOT_DIR, shot.src);
      const rel = relFromFile(activeOutAbs, abs);
      return `<img src="${rel}" alt="${shot.alt}" width="${shot.width}" />`;
    })
    .join('\n    ');
}

function buildBanner(activeOutAbs) {
  const banner = readme.banner || {};
  const abs = path.resolve(ROOT_DIR, banner.src);
  const rel = relFromFile(activeOutAbs, abs);
  return `<img src="${rel}" alt="${banner.alt || meta.app_name}" />`;
}

// === TRANSLATIONS ===

async function loadTranslations() {
  const mod = await import(pathToFileURL(readme.templates.translations).href);
  return mod.default || mod.translations || mod;
}

/**
 * Merge a language dictionary over the English base (empty values fall back to
 * English) and pre-interpolate metadata placeholders such as {version}.
 */
function dictFor(translations, code, langMeta) {
  const base = translations.en || {};
  const raw = translations[code] || {};
  const out = {};
  for (const key of new Set([...Object.keys(base), ...Object.keys(raw)])) {
    const value = raw[key] !== undefined && String(raw[key]).trim() !== '' ? raw[key] : base[key];
    out[key] = value === undefined ? '' : render(String(value), langMeta);
  }
  return out;
}

// === GENERATORS ===

function buildReadmes(translations, langs) {
  const tpl = readTemplate(readme.templates.readme);
  log('📖 Building README files...');
  for (const lang of langs) {
    const outAbs = readmeOutAbs(lang);
    const langMeta = { ...meta, readme: readmeUrl(lang) };
    const ctx = {
      ...langMeta,
      ...dictFor(translations, lang.code, langMeta),
      lang_selector_section: buildReadmeSelector(lang.code, outAbs),
      screenshots_section: buildScreenshots(outAbs),
      git_logo_banner_section: buildBanner(outAbs)
    };
    writeFile(outAbs, render(tpl, ctx));
  }
}

function buildReleases(translations, langs) {
  const tpl = readTemplate(readme.templates.release);
  log('📝 Building release notes...');
  for (const lang of langs) {
    const outAbs = releaseOutAbs(lang);
    const langMeta = { ...meta, readme: readmeUrl(lang) };
    const dict = dictFor(translations, lang.code, langMeta);
    const ctx = {
      ...langMeta,
      ...dict,
      lang_selector_section: buildReleaseSelector(lang.code),
      back_to_release_section: buildBackToRelease(lang, dict)
    };
    writeFile(outAbs, render(tpl, ctx));
  }
}

function buildShippedReadme(translations, variant) {
  if (!variant.template || !variant.tempDir) {
    throw new Error(
      `Shipped-README "${variant.label}" is not configured: ` +
      `check readme.templates.* and readme.output.* keys in build.config.json.`
    );
  }

  const tpl = readTemplate(variant.template);
  log(`🧳 Building ${variant.label} README.txt...`);

  // Shipped-README всегда английский: многоязычные доки живут на GitHub
  const rootLang = readme.languages.find((l) => l.root) || { code: 'en', root: true };
  const langMeta = { ...meta, readme: readmeUrl(rootLang) };
  const ctx = {
    ...langMeta,
    nwVersion: variant.nwVersion,
    ...dictFor(translations, rootLang.code, langMeta),
    edition: variant.edition,
    os: variant.os,
    arch: 'x64'
  };

  writeFile(path.join(variant.tempDir, 'README.txt'), render(tpl, ctx));
}

const SHIPPED_VARIANTS = {
  portable: {
    label: 'Windows portable',
    edition: 'Portable',
    os: 'Windows',
    template: readme.templates.portable,
    tempDir: readme.output.portableTempDir,
    nwVersion: meta.nwVersion
  },
  'linux-portable': {
    label: 'Linux portable',
    edition: 'Portable',
    os: 'Linux',
    template: readme.templates.linuxPortable,
    tempDir: readme.output.linuxPortableTempDir,
    nwVersion: config.nw.platforms.linux?.version || config.nw.defaultVersion
  },
  'linux-full': {
    label: 'Linux full',
    edition: 'Full',
    os: 'Linux',
    template: readme.templates.linuxFull,
    tempDir: readme.output.linuxFullTempDir,
    nwVersion: config.nw.platforms.linux?.version || config.nw.defaultVersion
  },
  'macos-portable': {
    label: 'macOS portable',
    edition: 'Portable',
    os: 'macOS',
    template: readme.templates.macosPortable,
    tempDir: readme.output.macosPortableTempDir,
    nwVersion: config.nw.platforms.mac?.version || config.nw.defaultVersion
  }
};

const TASKS = {
  readme: buildReadmes,
  release: buildReleases,
  portable: (t) => buildShippedReadme(t, SHIPPED_VARIANTS.portable),
  'linux-portable': (t) => buildShippedReadme(t, SHIPPED_VARIANTS['linux-portable']),
  'linux-full': (t) => buildShippedReadme(t, SHIPPED_VARIANTS['linux-full']),
  'macos-portable': (t) => buildShippedReadme(t, SHIPPED_VARIANTS['macos-portable'])
};

// === OUTPUT MANAGEMENT ===

function cleanOutputs() {
  const dirs = [
    readme.output.readmeLocalesDir,
    readme.output.releaseLocalesDir,
    readme.output.portableTempDir,
    readme.output.linuxPortableTempDir,
    readme.output.linuxFullTempDir,
    readme.output.macosPortableTempDir
  ];
  for (const dir of dirs) {
    if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
  }
  log('🧹 Cleaned generated output folders.');
}

function resolveLangs(value, allLangs) {
  const codes = value.split(',').map((s) => s.trim()).filter(Boolean);
  const chosen = allLangs.filter((l) => codes.includes(l.code));
  const unknown = codes.filter((c) => !allLangs.some((l) => l.code === c));
  if (unknown.length) log(`⚠️ Unknown language codes ignored: ${unknown.join(', ')}`);
  return chosen.length ? chosen : allLangs;
}

// === CLI & INTERACTIVE MENU ===

async function promptSelection() {
  const SHIPPED_MODES = new Set(['portable', 'linux-portable', 'linux-full', 'macos-portable']);
  if (!process.stdin.isTTY) return { mode: 'all', langs: null };

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    console.log(`\n📚 Copirka2 README Build System (v${meta.version})`);
    console.log('  [1] README files');
    console.log('  [2] Release notes');
    console.log('  [3] Portable README.txt (Windows)');
    console.log('  [4] Linux portable README.txt');
    console.log('  [5] Linux full README.txt');
    console.log('  [6] macOS portable README.txt');
    console.log('  [7] All [default]\n');

    const modeByAnswer = { '1': 'readme', '2': 'release', '3': 'portable', '4': 'linux-portable', '5': 'linux-full', '6': 'macos-portable', '7': 'all' };
    const answer = (await rl.question('Select target [1-7] (Enter = 7): ')).trim() || '7';
    const mode = modeByAnswer[answer];
    if (!mode) throw new Error(`Invalid selection "${answer}".`);
    if (SHIPPED_MODES.has(mode)) return { mode, langs: null };

    const langAnswer = (await rl.question('Languages (comma-separated codes, Enter = all): ')).trim();
    const langs = langAnswer ? resolveLangs(langAnswer, readme.languages) : null;
    return { mode, langs };
  } catch (err) {
    throw err;
  } finally {
    rl.close();
  }
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      langs: { type: 'string' },
      clean: { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false }
    }
  });

  if (values.help) {
    console.log(HELP_TEXT.trim());
    return;
  }

  if (!readme) {
    throw new Error('Missing "readme" section in build.config.json.');
  }

  let mode = positionals[0];
  let langs = null;

  if (!mode) {
    const selected = await promptSelection();
    mode = selected.mode;
    langs = selected.langs;
  }

  if (!MODES.includes(mode)) {
    throw new Error(`Unknown mode "${mode}". Expected: ${MODES.join(', ')}. Run with --help.`);
  }

  if (!langs && values.langs) langs = resolveLangs(values.langs, readme.languages);
  if (!langs) langs = readme.languages;

  if (values.clean) cleanOutputs();

  const translations = await loadTranslations();

  // Shipped-README (Windows/Linux portable & Linux full) are always English-only,
  // so report the actual language instead of the full --langs selection.
  const SHIPPED_MODES = new Set(['portable', 'linux-portable', 'linux-full', 'macos-portable']);
  const rootLang = readme.languages.find((l) => l.root) || { code: 'en' };
  const shownLangs = SHIPPED_MODES.has(mode) ? [rootLang.code] : langs.map((l) => l.code);

  const taskNames = mode === 'all' ? Object.keys(TASKS) : [mode];
  log(`⏰ Generating docs [${mode}] for: ${shownLangs.join(', ')}`);

  for (const name of taskNames) {
    TASKS[name](translations, langs);
  }

  log('🎉 Done.');
}

main().catch((err) => {
  console.error(`\n❌ [readme_gen] ${err.message}`);
  if (err.stack) console.error(err.stack);
  process.exit(1);
});
