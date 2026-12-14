#!/usr/bin/env node
/**
 * Copirka2 publish pipeline.
 *
 * Implements the checklist in docs/GIT_PUBLISH_CHECKLIST.md:
 *   pre-flight checks -> docs regeneration -> JS validation -> secret scan
 *   -> git add/commit -> tag -> push -> (optional) GitHub Release.
 *
 * Safety first: everything is verified before anything irreversible happens,
 * and every mutating step asks for confirmation (unless --yes is passed).
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { parseArgs } = require('util');
const readline = require('readline/promises');
const { config, paths, publish } = require('./config');

const HELP_TEXT = `
Copirka2 Publish Pipeline

Usage:
  node scripts/publish.js [options]

Options:
      --dry-run         Run every check and print the plan, but make NO changes
                        (no docs rewrite, no commit, no tag, no push, no release)
  -y, --yes             Answer "yes" to all confirmation prompts (non-interactive)
      --skip-docs       Do not regenerate README/release docs
      --skip-validate   Do not run "node --check" on JS sources
      --skip-checks     Skip pre-flight repository checks (not recommended)
      --no-push         Commit and tag locally, but do not push
      --no-release      Do not create a GitHub Release via "gh"
      --build           Run the release build (scripts/build.js) before committing,
                        so dist/ artifacts are fresh for the GitHub Release
      --message <text>  Override the commit message
  -h, --help            Show this help message

Examples:
  node scripts/publish.js --dry-run
  node scripts/publish.js --build
  node scripts/publish.js --yes --build --no-release
`;

const basePkg = JSON.parse(fs.readFileSync(paths.srcPackage, 'utf8'));
const rootPkg = JSON.parse(fs.readFileSync(path.resolve(paths.rootDir, 'package.json'), 'utf8'));
if (!basePkg.version) throw new Error(`Missing "version" in ${paths.srcPackage}.`);
const version = basePkg.version;

const P = publish || {};
const tag = `${P.tagPrefix || 'v'}${version}`;

const opts = {
  dryRun: false,
  yes: false,
  skipDocs: false,
  skipValidate: false,
  skipChecks: false,
  noPush: false,
  noRelease: false,
  build: false,
  message: null
};

// Paths that must NEVER end up in a commit, matched against repo-relative paths.
const FORBIDDEN_PATH_PATTERNS = [
  /(^|\/)engine\//i,
  /(^|\/)dist\//i,
  /(^|\/)build-tmp\//i,
  /(^|\/)tmp-readme\//i,
  /(^|\/)node_modules\//i,
  /(^|\/)_dev_portable_userdata\//i,
  /copirka_vault\//i,
  /\.sqlite3?$/i,
  /\.key$/i,
  /(^|\/)machine\.key$/i,
  /(^|\/)eula_accepted$/i,
  /(^|\/)\.env(\.|$)/i,
  /(^|\/)build\.log$/i
];

let rl = null;

function log(text = '') {
  console.log(text);
}

function section(title) {
  log(`\n=== ${title} ===`);
}

function stepOk(text) {
  log(`  ✅ ${text}`);
}

function stepWarn(text) {
  log(`  ⚠️  ${text}`);
}

function stepInfo(text) {
  log(`  • ${text}`);
}

function fail(text) {
  throw new Error(text);
}

function exec(cmd, args, { inherit = false, allowFail = false } = {}) {
  try {
    const out = execFileSync(cmd, args, {
      cwd: paths.rootDir,
      encoding: 'utf8',
      stdio: inherit ? 'inherit' : ['ignore', 'pipe', 'pipe']
    });
    return { ok: true, out: out || '' };
  } catch (e) {
    const output = `${e.stdout || ''}${e.stderr || ''}`.trim();
    if (allowFail) return { ok: false, out: output, err: e };
    throw new Error(`Command failed: ${cmd} ${args.join(' ')}\n${output || e.message}`);
  }
}

function git(args, o) {
  return exec('git', args, o);
}

function gitOut(args) {
  return git(args).out.trim();
}

function hasCommand(cmd) {
  const probe = process.platform === 'win32' ? 'where' : 'which';
  return exec(probe, [cmd], { allowFail: true }).ok;
}

async function confirm(question) {
  if (opts.dryRun) {
    log(`  ↳ [dry-run] ${question} → да`);
    return true;
  }
  if (opts.yes) {
    log(`  ↳ ${question} → да (--yes)`);
    return true;
  }
  if (!rl) fail('Interactive confirmation is unavailable. Re-run with --yes.');
  const answer = (await rl.question(`${question} [y/N]: `)).trim().toLowerCase();
  return answer === 'y' || answer === 'yes';
}

// === 1. PRE-FLIGHT CHECKS ===

function checkGit() {
  section('1.1 Проверка Git');
  const res = exec('git', ['--version'], { allowFail: true });
  if (!res.ok) {
    fail(
      'Git не найден в PATH.\n' +
      'Установите Git: https://git-scm.com/download/win\n' +
      'После установки перезапустите терминал и проверьте: git --version'
    );
  }
  stepOk(res.out.trim());
}

function checkRepo() {
  section('1.2 Проверка репозитория');
  if (!fs.existsSync(path.join(paths.rootDir, '.git'))) {
    fail(
      'Локальный git-репозиторий не инициализирован.\n' +
      'Выполните один раз:\n' +
      '  git init\n' +
      `  git remote add ${P.remote} ${config.links.github}.git`
    );
  }
  stepOk('Репозиторий инициализирован (.git найден).');
}

function checkRemote() {
  section('1.3 Проверка remote');
  const res = git(['remote', 'get-url', P.remote], { allowFail: true });
  if (!res.ok) {
    fail(
      `Remote "${P.remote}" не настроен.\n` +
      `Выполните: git remote add ${P.remote} ${config.links.github}.git`
    );
  }
  stepOk(`${P.remote} → ${res.out.trim()}`);
}

function checkBranch() {
  section('1.4 Проверка ветки');
  const branch = gitOut(['rev-parse', '--abbrev-ref', 'HEAD']);
  if (branch !== P.branch) {
    stepWarn(`Текущая ветка "${branch}", ожидается "${P.branch}". Пуш пойдёт в текущую ветку.`);
  } else {
    stepOk(`Текущая ветка: ${branch}`);
  }
  return branch;
}

function checkVersions() {
  section('1.5 Консистентность версии');
  if (rootPkg.version !== basePkg.version) {
    fail(
      `Версии не совпадают:\n` +
      `  package.json     → ${rootPkg.version}\n` +
      `  src/package.json → ${basePkg.version}\n` +
      'Приведите их к одной версии.'
    );
  }
  stepOk(`Версия синхронна: ${version}`);

  const remoteTags = git(['ls-remote', '--tags', P.remote], { allowFail: true });
  const tagExistsRemote = remoteTags.ok && remoteTags.out.includes(`refs/tags/${tag}`);
  const tagExistsLocal = gitOut(['tag', '-l', tag]).trim() === tag;

  if (tagExistsRemote) {
    fail(`Тег ${tag} уже существует в ${P.remote}. Сначала поднимите версию.`);
  }
  if (tagExistsLocal) {
    stepWarn(`Локальный тег ${tag} уже существует — он будет перезаписан.`);
  } else {
    stepOk(`Тег ${tag} свободен.`);
  }
  return { tagExistsLocal };
}

function checkGitignore() {
  section('1.6 Проверка .gitignore');
  const giPath = path.join(paths.rootDir, '.gitignore');
  if (!fs.existsSync(giPath)) {
    fail('.gitignore отсутствует. Создайте его (см. docs/GIT_PUBLISH_CHECKLIST.md).');
  }
  const content = fs.readFileSync(giPath, 'utf8');
  const missing = (P.requiredGitignorePatterns || []).filter((p) => !content.includes(p));
  if (missing.length) {
    fail(
      '.gitignore не содержит обязательных паттернов:\n  - ' +
      missing.join('\n  - ') +
      '\nДобавьте их, чтобы не залить движок/секреты.'
    );
  }
  stepOk(`Все обязательные паттерны на месте (${(P.requiredGitignorePatterns || []).length}).`);
}

// === 2. DOCS REGENERATION ===

function regenerateDocs() {
  section('2. Регенерация документации');
  if (opts.dryRun) {
    stepInfo('[dry-run] Будет выполнен: node scripts/readme_gen.js all');
    return;
  }
  stepInfo('node scripts/readme_gen.js all');
  const script = path.join(__dirname, 'readme_gen.js');
  exec(process.execPath, [script, 'all'], { inherit: true });
  stepOk('Документация пересобрана.');
}

// === 3. JS VALIDATION ===

function collectJsFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules') continue;
      out.push(...collectJsFiles(full));
    } else if (/\.(m?js)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function validateJs() {
  section('3. Валидация JS (node --check)');
  const files = [
    ...collectJsFiles(paths.srcDir),
    ...collectJsFiles(path.join(paths.rootDir, 'scripts'))
  ];
  const errors = [];
  for (const file of files) {
    const res = exec(process.execPath, ['--check', file], { allowFail: true });
    if (!res.ok) errors.push(`${path.relative(paths.rootDir, file)}: ${res.out.split('\n')[0]}`);
  }
  if (errors.length) {
    fail(`Синтаксические ошибки:\n  - ${errors.join('\n  - ')}`);
  }
  stepOk(`Проверено файлов: ${files.length} — ошибок нет.`);
}

// === 3.5 RELEASE BUILD (optional) ===

function runBuild() {
  section('3.5 Сборка релизных артефактов');
  const args = P.buildArgs || ['win'];
  if (opts.dryRun) {
    stepInfo(`[dry-run] Будет выполнен: node scripts/build.js ${args.join(' ')} --clean`);
    return;
  }
  const script = path.join(__dirname, 'build.js');
  stepInfo(`node scripts/build.js ${args.join(' ')} --clean`);
  exec(process.execPath, [script, ...args, '--clean'], { inherit: true });
  stepOk('Сборка завершена.');
}

// === 4. STAGING & SAFETY SCAN ===

function showStatus() {
  section('4.1 Текущее состояние');
  const status = gitOut(['status', '--short']);
  if (status) log(status);
  else stepOk('Рабочее дерево чистое.');
}

function stageAll() {
  section('4.2 git add');
  if (opts.dryRun) {
    stepInfo('[dry-run] Будет выполнен: git add -A');
    return;
  }
  git(['add', '-A'], { inherit: true });
  stepOk('Файлы добавлены в индекс.');
}

function listStaged() {
  const out = gitOut(['diff', '--cached', '--name-only']);
  return out ? out.split('\n').filter(Boolean) : [];
}

function scanSecrets(staged) {
  section('4.3 Скан на секреты/тяжёлые файлы');
  const offenders = staged.filter((f) => FORBIDDEN_PATH_PATTERNS.some((re) => re.test(f)));
  if (offenders.length) {
    fail(
      'В индекс попали файлы, которые НЕ должны публиковаться:\n  - ' +
      offenders.join('\n  - ') +
      '\nУдалите их из индекса (git reset -- <file>) или дополните .gitignore.'
    );
  }
  stepOk(`Подозрительных путей не найдено (проверено ${staged.length}).`);
}

function checkSize(staged) {
  section('4.4 Размер коммита');
  let total = 0;
  for (const rel of staged) {
    const abs = path.join(paths.rootDir, rel);
    try {
      total += fs.statSync(abs).size;
    } catch {
      /* deleted file — ignore */
    }
  }
  const mb = total / (1024 * 1024);
  const limit = P.maxCommitSizeMB || 50;
  if (mb > limit) {
    fail(`Размер коммита ${mb.toFixed(1)} МБ превышает лимит ${limit} МБ. Похоже, добавлено что-то лишнее.`);
  }
  stepOk(`Суммарный размер: ${mb.toFixed(2)} МБ (лимит ${limit} МБ).`);
}

// === 5. VERSION DATE ===

function todayLabel() {
  const months = ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'Jun.', 'Jul.', 'Aug.', 'Sep.', 'Oct.', 'Nov.', 'Dec.'];
  const d = new Date();
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

async function maybeUpdateVersionDate() {
  section('5. version_date');
  const current = basePkg.version_date || '';
  const today = todayLabel();
  if (current === today) {
    stepOk(`version_date актуален: ${current}`);
    return;
  }
  stepInfo(`Текущая version_date: "${current || '(пусто)'}" → сегодня: "${today}"`);
  if (opts.dryRun) {
    stepInfo('[dry-run] version_date не изменяется.');
    return;
  }
  if (!(await confirm('Обновить version_date на сегодняшнюю дату?'))) {
    stepWarn('version_date оставлен без изменений.');
    return;
  }
  basePkg.version_date = today;
  fs.writeFileSync(paths.srcPackage, JSON.stringify(basePkg, null, 2) + '\n', 'utf8');
  stepOk(`version_date → ${today}`);
}

// === 6. COMMIT / TAG / PUSH ===

function commit(message) {
  section('6.1 git commit');
  if (opts.dryRun) {
    stepInfo(`[dry-run] Будет выполнен: git commit -m "${message}"`);
    return;
  }
  git(['commit', '-m', message], { inherit: true });
  stepOk('Коммит создан.');
}

function createTag(existed) {
  section('6.2 git tag');
  const msg = (P.tagMessage || 'Copirka2 {tag}').replaceAll('{tag}', tag);
  if (opts.dryRun) {
    stepInfo(`[dry-run] Будет выполнен: git tag -a ${tag} -m "${msg}"`);
    return;
  }
  if (existed) git(['tag', '-d', tag], { allowFail: true });
  git(['tag', '-a', tag, '-m', msg], { inherit: true });
  stepOk(`Тег ${tag} создан.`);
}

function push(branch) {
  section('6.3 git push');
  if (opts.dryRun) {
    stepInfo(`[dry-run] Будет выполнен: git push ${P.remote} ${branch}`);
    stepInfo(`[dry-run] Будет выполнен: git push ${P.remote} ${tag}`);
    return;
  }
  git(['push', P.remote, branch], { inherit: true });
  git(['push', P.remote, tag], { inherit: true });
  stepOk(`Ветка ${branch} и тег ${tag} отправлены в ${P.remote}.`);
}

// === 7. GITHUB RELEASE ===

function expandGlob(pattern) {
  const abs = path.isAbsolute(pattern) ? pattern : path.join(paths.rootDir, pattern);
  const dir = path.dirname(abs);
  const base = path.basename(abs);
  if (!base.includes('*')) return fs.existsSync(abs) ? [abs] : [];
  if (!fs.existsSync(dir)) return [];
  const re = new RegExp('^' + base.split('*').map((s) => s.replace(/[.+^${}()|[\]\\]/g, '\\$&')).join('.*') + '$');
  return fs.readdirSync(dir).filter((f) => re.test(f)).map((f) => path.join(dir, f));
}

function repoSlug() {
  return config.links.github.replace(/^https?:\/\/github\.com\//, '').replace(/\.git$/, '');
}

async function githubRelease() {
  section('7. GitHub Release (gh)');
  if (!hasCommand('gh')) {
    stepWarn('GitHub CLI (gh) не найден — релиз пропущен. Установите: https://cli.github.com/');
    return;
  }
  if (!exec('gh', ['auth', 'status'], { allowFail: true }).ok) {
    stepWarn('gh не авторизован (выполните "gh auth login") — релиз пропущен.');
    return;
  }

  const notesFile = P.releaseNotes && fs.existsSync(P.releaseNotes) ? P.releaseNotes : null;
  const artifacts = (P.artifacts || []).flatMap(expandGlob);

  if (!artifacts.length) {
    stepWarn('Артефакты в dist/ не найдены. Сначала соберите релиз: node scripts/build.js all');
  }

  const title = (P.releaseName || 'Copirka2 {tag}').replaceAll('{tag}', tag);
  const args = ['release', 'create', tag, '--repo', repoSlug(), '--title', title];
  if (notesFile) args.push('--notes-file', notesFile);
  else args.push('--notes', `Copirka2 ${tag}`);
  args.push(...artifacts);

  if (opts.dryRun) {
    stepInfo(`[dry-run] gh ${args.join(' ')}`);
    return;
  }
  if (!(await confirm(`Создать GitHub Release ${tag} с ${artifacts.length} артефакт(ами)?`))) {
    stepWarn('Релиз не создан.');
    return;
  }
  exec('gh', args, { inherit: true });
  stepOk(`GitHub Release ${tag} опубликован.`);
}

// === MAIN ===

async function main() {
  const { values } = parseArgs({
    options: {
      'dry-run': { type: 'boolean', default: false },
      yes: { type: 'boolean', short: 'y', default: false },
      'skip-docs': { type: 'boolean', default: false },
      'skip-validate': { type: 'boolean', default: false },
      'skip-checks': { type: 'boolean', default: false },
      'no-push': { type: 'boolean', default: false },
      'no-release': { type: 'boolean', default: false },
      build: { type: 'boolean', default: false },
      message: { type: 'string' },
      help: { type: 'boolean', short: 'h', default: false }
    }
  });

  if (values.help) {
    log(HELP_TEXT.trim());
    return;
  }

  opts.dryRun = values['dry-run'];
  opts.yes = values.yes;
  opts.skipDocs = values['skip-docs'];
  opts.skipValidate = values['skip-validate'];
  opts.skipChecks = values['skip-checks'];
  opts.noPush = values['no-push'];
  opts.noRelease = values['no-release'];
  opts.build = values.build;
  opts.message = values.message;

  const interactive = process.stdin.isTTY;
  if (interactive && !opts.yes) {
    rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  } else if (!opts.yes && !opts.dryRun) {
    fail('Неинтерактивный режим: запустите с флагом --yes для подтверждения действий.');
  }

  log(`\n🚀 Copirka2 Publish Pipeline — ${tag}${opts.dryRun ? '  [DRY-RUN]' : ''}`);

  try {
    let tagExisted = false;
    if (!opts.skipChecks) {
      checkGit();
      checkRepo();
      checkRemote();
      checkBranch();
      tagExisted = checkVersions().tagExistsLocal;
      checkGitignore();
    }

    if (!opts.skipDocs) regenerateDocs();
    if (!opts.skipValidate) validateJs();

    await maybeUpdateVersionDate();
    if (opts.build) runBuild();
    showStatus();

    const message = opts.message || (P.commitMessage || 'Release {tag}').replaceAll('{tag}', tag);

    if (!(await confirm(`Создать коммит "${message}", тег ${tag}${opts.noPush ? '' : ' и запушить'}?`))) {
      log('\nОтменено пользователем. Ничего не изменено.');
      return;
    }

    stageAll();
    if (!opts.dryRun) {
      const staged = listStaged();
      scanSecrets(staged);
      checkSize(staged);
    } else {
      stepInfo('[dry-run] Проверки staged-файлов пропущены (индекс не менялся).');
    }

    commit(message);
    createTag(tagExisted);
    if (!opts.noPush) push(P.branch);
    else stepInfo('Push пропущен (--no-push).');

    if (!opts.noRelease && !opts.noPush) await githubRelease();
    else if (!opts.noRelease) stepInfo('GitHub Release пропущен (нет push).');

    log(`\n🎉 Готово. Релиз ${tag} оформлен.`);
  } finally {
    if (rl) rl.close();
  }
}

main().catch((err) => {
  console.error(`\n❌ [publish] ${err.message}`);
  if (err.stack && process.env.DEBUG) console.error(err.stack);
  process.exit(1);
});
