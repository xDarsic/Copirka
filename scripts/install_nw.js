#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { pipeline } = require('stream/promises');
const { Readable } = require('stream');
const { execFileSync } = require('child_process');
const { parseArgs } = require('util');
const readline = require('readline/promises');
const { config, paths, getHostPlatform, getEngineSpec } = require('./config');

const HELP_TEXT = `
NW.js Engine Manager for Copirka2

Usage:
  node scripts/install_nw.js [options]

Options:
  -p, --platform <target>   Target OS: win, mac, linux, all (default: current host OS)
  -f, --flavor <type>       Engine flavor: sdk, normal, both (default: sdk)
  -i, --interactive         Launch interactive setup prompt (used in postinstall)
      --force               Re-download and re-extract even if already installed
      --list                Show installed engines and cache status
      --clean               Remove unused engine folders and archives not in build.config.json
  -h, --help                Show this help message

Examples:
  node scripts/install_nw.js                       Install SDK for current OS
  node scripts/install_nw.js -p all -f normal      Download release engines for all platforms
  node scripts/install_nw.js -p win -f both        Install both SDK and Normal for Windows
  node scripts/install_nw.js --list                Inspect local /engine directory
`;

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`;
}

async function downloadFile(url, destPath) {
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  const tempPath = `${destPath}.download`;

  console.log(`⬇️  Downloading: ${url}`);
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText} while fetching ${url}`);
  }

  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('text/html')) {
    throw new Error(`Expected binary archive, but server returned HTML (${url}). Check downloadUrlTemplate in build.config.json.`);
  }

  const totalBytes = Number(res.headers.get('content-length') || 0);
  let downloaded = 0;
  let lastPercent = -1;

  const reader = Readable.fromWeb(res.body);
  reader.on('data', (chunk) => {
    downloaded += chunk.length;
    if (totalBytes > 0 && process.stdout.isTTY) {
      const percent = Math.floor((downloaded / totalBytes) * 100);
      if (percent !== lastPercent && percent % 5 === 0) {
        lastPercent = percent;
        process.stdout.write(`\r   Progress: ${percent}% (${formatBytes(downloaded)} / ${formatBytes(totalBytes)})`);
      }
    }
  });

  await pipeline(reader, fs.createWriteStream(tempPath));
  if (process.stdout.isTTY && totalBytes > 0) process.stdout.write('\n');

  fs.renameSync(tempPath, destPath);
  console.log(`💾 Cached archive: ${path.basename(destPath)}`);
}

function extractArchive(archivePath, destDir, ext) {
  console.log(`📦 Extracting ${path.basename(archivePath)}...`);
  if (fs.existsSync(destDir)) fs.rmSync(destDir, { recursive: true, force: true });
  fs.mkdirSync(paths.engineDir, { recursive: true });

  let stderrTail = '';
  try {
    if (ext === 'tar.gz') {
      execFileSync('tar', ['-xzf', archivePath, '-C', paths.engineDir], { stdio: ['ignore', 'ignore', 'pipe'] });
    } else if (ext === 'zip') {
      if (process.platform === 'darwin') {
        execFileSync('ditto', ['-xk', archivePath, paths.engineDir], { stdio: ['ignore', 'ignore', 'pipe'] });
      } else if (process.platform === 'win32') {
        const winTar = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe');
        execFileSync(winTar, ['-xmf', archivePath, '-C', paths.engineDir], { stdio: ['ignore', 'ignore', 'pipe'] });
      } else {
        execFileSync('unzip', ['-q', archivePath, '-d', paths.engineDir], { stdio: ['ignore', 'ignore', 'pipe'] });
      }
    } else {
      throw new Error(`Unsupported archive extension: ${ext}`);
    }
  } catch (err) {
    // Extractor failures are not fatal by themselves: some unpackers complain
    // about minor entries (metadata, odd permissions). The final decision is
    // made by verifyEngine() against critical paths. We only keep the tail of
    // stderr to include it in the report if verification fails.
    stderrTail = (err.stderr ? err.stderr.toString() : err.message).trim().split('\n').slice(-4).join('\n');
    console.log(`⚠️  Extractor complained (see details below if verification fails)`);
    extractArchive.lastStderr = stderrTail;
  }
}

/**
 * Paths inside spec.installDir that must exist for the engine to be usable.
 * The binary path is derived from build.config.json (single source of truth).
 * For macOS we explicitly require the `Versions/Current` symlink inside the
 * main framework: if it is missing, the bundle was extracted without symlinks
 * and will never launch on macOS.
 */
function getCriticalPaths(spec) {
  const relBinary = path.relative(spec.installDir, spec.binaryPath).split(path.sep).join('/');
  const checks = [relBinary];

  if (spec.platform === 'mac') {
    const framework = `${path.basename(spec.binaryPath)} Framework.framework`;
    const frameworkRoot = `nwjs.app/Contents/Frameworks/${framework}`;
    checks.push(`${frameworkRoot}/Versions/A`);
    checks.push(`${frameworkRoot}/Versions/Current`);
    checks.push(`${frameworkRoot}/Resources`);
  }
  return checks;
}

function verifyEngine(spec) {
  const missing = getCriticalPaths(spec)
    .map((rel) => path.join(spec.installDir, ...rel.split('/')))
    .filter((p) => !fs.existsSync(p));
  return { ok: missing.length === 0, missing };
}

function engineVerificationError(spec, missing) {
  const lines = missing.map((rel) => `  - ${rel}`);

  if (process.platform === 'win32' && spec.platform === 'mac') {
    return new Error([
      `The macOS engine cannot be fully extracted on Windows.`,
      ``,
      `The NW.js app bundle contains symlinks (Versions/Current, Resources, ...),`,
      `and the Windows unpacker cannot create them (see 'Invalid argument' in the log).`,
      `The archive is fine — it is the extraction that is incomplete. Missing paths:`,
      ...lines,
      ``,
      `➡️  Build the mac version on macOS (or a macOS CI runner).`,
      `    Windows and Linux builds are not affected.`
    ].join('\n'));
  }

  return new Error([
    `Engine extraction incomplete: ${missing.length} critical path(s) missing:`,
    ...lines,
    ``,
    `Try: delete the engine folder and run  npm run nw -- --force`
  ].join('\n'));
}

function ensureExecutablePermissions(spec) {
  if (process.platform !== 'win32' && fs.existsSync(spec.binaryPath)) {
    fs.chmodSync(spec.binaryPath, 0o755);
  }
}

/**
 * Core API used both by CLI and programmatically by dev.js / build.js
 */
async function ensureEngine({ platform, flavor = 'sdk', force = false } = {}) {
  const targetPlatform = platform || getHostPlatform();
  if (!targetPlatform) {
    throw new Error(`Unable to detect host platform (${process.platform}). Please specify --platform.`);
  }

  const spec = getEngineSpec(targetPlatform, flavor);

  // Fast path: engine already installed and passes integrity check.
  if (!force && fs.existsSync(spec.binaryPath)) {
    ensureExecutablePermissions(spec);
    const { ok, missing } = verifyEngine(spec);
    if (ok) return spec;
    console.log(`⚠️  Existing engine folder is incomplete (${missing.length} critical path(s) missing). Re-extracting from cache...`);
  }

  console.log(`\n🔧 Preparing NW.js (${spec.flavor.toUpperCase()}) v${spec.version} for [${spec.platform}]...`);

  if (force || !fs.existsSync(spec.archivePath)) {
    await downloadFile(spec.url, spec.archivePath);
  } else {
    console.log(`♻️  Using cached archive: ${spec.archiveName}`);
  }

  extractArchive(spec.archivePath, spec.installDir, spec.ext);
  ensureExecutablePermissions(spec);

  const { ok, missing } = verifyEngine(spec);
  if (!ok) {
    if (extractArchive.lastStderr) {
      console.error(`\nExtractor output:\n${extractArchive.lastStderr}\n`);
      extractArchive.lastStderr = '';
    }
    throw engineVerificationError(spec, missing);
  }

  console.log(`✅ Ready: ${spec.installDir}`);
  return spec;
}

function listEngines() {
  console.log('\n📋 Configured NW.js Targets (build.config.json):');
  for (const platform of Object.keys(config.nw.platforms)) {
    for (const flavor of ['sdk', 'normal']) {
      const spec = getEngineSpec(platform, flavor);
      const installed = fs.existsSync(spec.binaryPath) ? '✅ Installed' : '❌ Missing';
      const cached = fs.existsSync(spec.archivePath) ? '📦 Cached' : '—';
      console.log(`  [${platform.padEnd(5)}] ${flavor.padEnd(6)} v${spec.version} (${spec.arch}) -> ${installed} | ${cached}`);
    }
  }
  console.log('');
}

function cleanUnused() {
  const validFolders = new Set();
  const validArchives = new Set();

  for (const platform of Object.keys(config.nw.platforms)) {
    for (const flavor of ['sdk', 'normal']) {
      const spec = getEngineSpec(platform, flavor);
      validFolders.add(spec.folderName);
      validArchives.add(spec.archiveName);
    }
  }

  let removedCount = 0;

  if (fs.existsSync(paths.engineDir)) {
    for (const entry of fs.readdirSync(paths.engineDir, { withFileTypes: true })) {
      if (entry.name === path.basename(paths.engineCacheDir)) continue;
      if (!validFolders.has(entry.name)) {
        fs.rmSync(path.join(paths.engineDir, entry.name), { recursive: true, force: true });
        console.log(`🧹 Removed unused engine folder: ${entry.name}`);
        removedCount++;
      }
    }
  }

  if (fs.existsSync(paths.engineCacheDir)) {
    for (const file of fs.readdirSync(paths.engineCacheDir)) {
      if (!validArchives.has(file)) {
        fs.unlinkSync(path.join(paths.engineCacheDir, file));
        console.log(`🧹 Removed unused archive: ${file}`);
        removedCount++;
      }
    }
  }

  if (removedCount === 0) {
    console.log('✨ Nothing to clean. Engine directory matches build.config.json.');
  }
}

async function runInteractiveSetup() {
  const host = getHostPlatform() || 'win';
  const defaultSpec = getEngineSpec(host, 'sdk');

  // Non-interactive environment (CI, piped output, etc.) -> install default SDK silently
  if (!process.stdin.isTTY || process.env.CI) {
    console.log(`🤖 Non-interactive shell detected. Installing default SDK for ${host}...`);
    await ensureEngine({ platform: host, flavor: 'sdk' });
    return;
  }

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log(`\n🚀 NW.js Engine Setup for Copirka2 (Host OS: ${host}, Default v${defaultSpec.version})`);
  console.log(`  [1] SDK for ${host} (${defaultSpec.arch}) — recommended for development [default]`);
  console.log(`  [2] Normal (release) for ${host}`);
  console.log(`  [3] Both SDK + Normal for ${host}`);
  console.log(`  [4] All platforms (Normal release builds for Win/Linux/Mac)`);
  console.log(`  [5] Skip for now (will auto-prompt on first dev/build run)\n`);

  try {
    const answer = (await rl.question('Select an option [1-5] (Enter = 1): ')).trim() || '1';
    rl.close();

    switch (answer) {
      case '1':
        await ensureEngine({ platform: host, flavor: 'sdk' });
        break;
      case '2':
        await ensureEngine({ platform: host, flavor: 'normal' });
        break;
      case '3':
        await ensureEngine({ platform: host, flavor: 'sdk' });
        await ensureEngine({ platform: host, flavor: 'normal' });
        break;
      case '4':
        for (const p of Object.keys(config.nw.platforms)) {
          await ensureEngine({ platform: p, flavor: 'normal' });
        }
        break;
      case '5':
        console.log('⏭️  Skipped engine installation. Run "npm run nw" anytime.');
        break;
      default:
        console.log('⚠️  Unknown choice, installing default SDK...');
        await ensureEngine({ platform: host, flavor: 'sdk' });
    }
  } catch (err) {
    rl.close();
    throw err;
  }
}

async function runCli() {
  const { values } = parseArgs({
    options: {
      platform: { type: 'string', short: 'p' },
      flavor: { type: 'string', short: 'f', default: 'sdk' },
      interactive: { type: 'boolean', short: 'i', default: false },
      force: { type: 'boolean', default: false },
      list: { type: 'boolean', default: false },
      clean: { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false }
    }
  });

  if (values.help) {
    console.log(HELP_TEXT.trim());
    return;
  }

  if (values.list) {
    listEngines();
    return;
  }

  if (values.clean) {
    cleanUnused();
    return;
  }

  if (values.interactive) {
    await runInteractiveSetup();
    return;
  }

  const targetPlatforms = values.platform === 'all'
    ? Object.keys(config.nw.platforms)
    : [values.platform || getHostPlatform()];

  const targetFlavors = values.flavor === 'both'
    ? ['sdk', 'normal']
    : [values.flavor];

  for (const f of targetFlavors) {
    if (f !== 'sdk' && f !== 'normal') {
      throw new Error(`Invalid flavor "${f}". Allowed: sdk, normal, both.`);
    }
  }

  for (const p of targetPlatforms) {
    for (const f of targetFlavors) {
      await ensureEngine({ platform: p, flavor: f, force: values.force });
    }
  }
}

if (require.main === module) {
  runCli().catch((err) => {
    console.error(`\n❌ [install_nw] ${err.message}`);
    process.exit(1);
  });
}

module.exports = {
  ensureEngine,
  listEngines,
  cleanUnused
};
