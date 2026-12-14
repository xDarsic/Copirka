#!/usr/bin/env node
const fs = require('fs');
const { spawn } = require('child_process');
const { parseArgs } = require('util');
const readline = require('readline/promises');
const { paths, getHostPlatform, getEngineSpec } = require('./config');
const { ensureEngine } = require('./install_nw');

const HELP_TEXT = `
Copirka2 Development Launcher

Usage:
  node scripts/dev.js [mode] [options]

Modes:
  setup                 Launch with standard OS user-data directory (portable: false)
  portable              Launch with isolated local userdata folder (portable: true)

Options:
  -m, --mode <type>     Explicitly specify mode: setup or portable
  -f, --flavor <type>   NW.js flavor to launch: sdk or normal (default: sdk)
  -h, --help            Show this help message

Examples:
  node scripts/dev.js                   Auto-detect OS; prompts for mode on Windows
  node scripts/dev.js setup             Launch directly in setup mode
  node scripts/dev.js portable          Launch directly in portable mode
  npm run dev -- portable               Run via npm script
`;

async function promptForMode() {
  if (!process.stdin.isTTY) return 'portable';

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('\n🪟 Windows Development Mode:');
  console.log('  [1] portable (isolated _dev_portable_userdata) [default]');
  console.log('  [2] setup    (standard OS user profile)\n');

  try {
    const answer = (await rl.question('Choose mode [1-2] (Enter = 1): ')).trim() || '1';
    rl.close();
    return answer === '2' ? 'setup' : 'portable';
  } catch (err) {
    rl.close();
    throw err;
  }
}

async function promptToInstallEngine(spec) {
  if (!process.stdin.isTTY) {
    await ensureEngine({ platform: spec.platform, flavor: spec.flavor });
    return;
  }

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log(`\n⚠️  Required NW.js engine is missing:`);
  console.log(`   Target: ${spec.folderName}`);
  console.log(`   Path:   ${spec.binaryPath}\n`);

  try {
    const answer = (await rl.question('Download and install it now? [Y/n] (Enter = Y): ')).trim().toLowerCase();
    rl.close();

    if (answer === '' || answer === 'y' || answer === 'yes') {
      await ensureEngine({ platform: spec.platform, flavor: spec.flavor });
    } else {
      console.log('🛑 Aborted. Install the engine manually via "npm run nw" and try again.');
      process.exit(1);
    }
  } catch (err) {
    rl.close();
    throw err;
  }
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      mode: { type: 'string', short: 'm' },
      flavor: { type: 'string', short: 'f', default: 'sdk' },
      help: { type: 'boolean', short: 'h', default: false }
    }
  });

  if (values.help) {
    console.log(HELP_TEXT.trim());
    return;
  }

  const host = getHostPlatform();
  if (!host) {
    throw new Error(`Unsupported host OS: ${process.platform}`);
  }

  // Resolve mode: CLI arg -> Windows prompt -> default 'portable' on Linux/macOS
  let mode = values.mode || positionals[0];
  if (!mode) {
    mode = host === 'win' ? await promptForMode() : 'portable';
  }

  if (mode !== 'setup' && mode !== 'portable') {
    throw new Error(`Invalid mode "${mode}". Expected "setup" or "portable". Use --help for info.`);
  }

  const isPortable = mode === 'portable';
  const spec = getEngineSpec(host, values.flavor);

  // Check if engine binary exists; offer download if missing
  if (!fs.existsSync(spec.binaryPath)) {
    await promptToInstallEngine(spec);
  }

  // Update portable flag in src/package.json before launch
  const env = { ...process.env, COPIRKA_PORTABLE: isPortable ? '1' : '0' };
  const args = [paths.srcDir];


  if (isPortable) {
    if (!fs.existsSync(paths.devUserDataDir)) {
      fs.mkdirSync(paths.devUserDataDir, { recursive: true });
    }
    args.push(`--user-data-dir=${paths.devUserDataDir}`);
  }

  if (host === 'linux') {
    args.push('--no-sandbox');
  }

  console.log(`\n🚀 Launching Copirka2 [${host}] in ${mode.toUpperCase()} mode (NW.js v${spec.version} ${spec.flavor})...`);

  const child = spawn(spec.binaryPath, args, {
    stdio: 'inherit',
    cwd: paths.rootDir,
    env
  });

  child.on('close', (code) => {
    console.log(`🛑 Application exited (code: ${code ?? 0})`);
  });
}

main().catch((err) => {
  console.error(`\n❌ [dev] ${err.message}`);
  process.exit(1);
});
