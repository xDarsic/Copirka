#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { parseArgs } = require('util');
const { pathToFileURL } = require('url');
const readline = require('readline/promises');
const archiver = require('archiver');
const { rcedit } = require('rcedit');
const { config, paths, readme, getEngineSpec } = require('./config');
const { ensureEngine } = require('./install_nw');

const HELP_TEXT = `
Copirka2 Release Build System

Usage:
  node scripts/build.js [target] [variant] [options]

Targets:
  all                   Build all platforms (Windows Portable + Setup, Linux, macOS)
  win                   Build Windows targets (both Portable and Setup unless variant specified)
  linux                 Build Linux x64 targets (both Portable and Full unless variant specified)
  mac                   Build macOS ARM64 Portable .app archive

Variants (for "win" / "linux" target):
  portable / setup / full

Options:
      --clean           Wipe dist/ directory before building
      --allow-broken-mac
                        Allow mac build on Windows (engine symlinks will NOT be
                        created correctly; result will not run on macOS)
  -h, --help            Show this help message

Examples:
  node scripts/build.js                     Open interactive build menu
  node scripts/build.js win portable        Build Windows Portable only
  node scripts/build.js win setup           Build Windows Installer only
  node scripts/build.js all --clean         Clean dist/ and build everything
`;

const basePkg = JSON.parse(fs.readFileSync(paths.srcPackage, 'utf8'));
if (!basePkg.version) {
  throw new Error(`Missing "version" in ${paths.srcPackage} — build cannot proceed.`);
}
const version = basePkg.version;
const appName = config.app.executableName || 'Copirka2';
const keepLocales = new Set(config.build.keepLocales);
const unusedEngineFiles = config.build.unusedEngineFiles;
const author = basePkg.author || 'xDarsic';
const issuesUrl = 'https://github.com/xDarsic/Copirka/';
const dataDirName = basePkg.name || 'copirka2';

// === LINUX FULL EDITION SCRIPTS ===
// Shipped inside the "full" archive next to the app folder. Paths are shared
// between install.sh and uninstall.sh so that a removal touches exactly what
// the install created. Both support a system-wide (root) and a --user install.
//
// The portable edition ships a separate "install-shortcut.sh" (defined below):
// it only creates a per-user menu entry and never touches the system.

// === LINUX PORTABLE SHORTCUT SCRIPT ===
// Lets a portable user add a menu/desktop shortcut without installing anything.
// The icon is referenced by its absolute path, so it shows up even when the
// icon-theme cache is stale; caches are refreshed when the helpers are present.
const LINUX_PORTABLE_SHORTCUT_SH = `#!/usr/bin/env bash
set -euo pipefail

APP="${appName}"
DIR="$(cd "$(dirname "$0")" && pwd)"

BIN_DIR="$HOME/.local/bin"
DESKTOP_DIR="$HOME/.local/share/applications"
ICON_DIR="$HOME/.local/share/icons/hicolor/256x256/apps"
ICON_THEME="$HOME/.local/share/icons/hicolor"

mkdir -p "$BIN_DIR" "$DESKTOP_DIR" "$ICON_DIR"

# Launcher on PATH + restore executable permissions (archives lose them).
ln -sf "$DIR/$APP.sh" "$BIN_DIR/$APP"
chmod +x "$DIR/$APP" "$DIR/$APP.sh" 2>/dev/null || true
if [ -f "$DIR/chrome_crashpad_handler" ]; then
  chmod +x "$DIR/chrome_crashpad_handler" 2>/dev/null || true
fi

if [ -f "$DIR/icon.png" ]; then
  cp -f "$DIR/icon.png" "$ICON_DIR/$APP.png"
fi

cat > "$DESKTOP_DIR/$APP.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=$APP
GenericName=Password Manager
Comment=Offline password manager (portable)
Exec=$DIR/$APP.sh
Icon=$DIR/icon.png
Terminal=false
Categories=Utility;Security;
StartupWMClass=$APP
EOF
chmod +x "$DESKTOP_DIR/$APP.desktop"

# Refresh desktop/icon caches so the entry and its icon appear immediately.
if command -v update-desktop-database >/dev/null 2>&1; then
  update-desktop-database "$DESKTOP_DIR" >/dev/null 2>&1 || true
fi
if command -v gtk-update-icon-cache >/dev/null 2>&1; then
  gtk-update-icon-cache -f -t "$ICON_THEME" >/dev/null 2>&1 || true
fi

echo "Shortcut installed. '$APP' should now appear in the applications menu."
echo "To remove it later, delete:"
echo "  $DESKTOP_DIR/$APP.desktop"
echo "  $BIN_DIR/$APP"
`;

const LINUX_INSTALL_SH = `#!/usr/bin/env bash
set -euo pipefail

APP="${appName}"

MODE="system"
for arg in "$@"; do
  case "$arg" in
    --user) MODE="user" ;;
  esac
done

if [ "$MODE" = "user" ]; then
  BIN_DIR="$HOME/.local/bin"
  DESKTOP_DIR="$HOME/.local/share/applications"
  ICON_DIR="$HOME/.local/share/icons/hicolor/256x256/apps"
  ICON_THEME="$HOME/.local/share/icons/hicolor"
  INSTALL_DIR="$HOME/.local/opt/$APP"
else
  BIN_DIR="/usr/local/bin"
  DESKTOP_DIR="/usr/share/applications"
  ICON_DIR="/usr/share/icons/hicolor/256x256/apps"
  ICON_THEME="/usr/share/icons/hicolor"
  INSTALL_DIR="/opt/$APP"
  if [ "$(id -u)" -ne 0 ]; then
    echo "System-wide install requires root. Re-run with sudo, or use --user." >&2
    exit 1
  fi
fi

SRC_DIR="$(cd "$(dirname "$0")" && pwd)/$APP"
if [ ! -d "$SRC_DIR" ]; then
  echo "Application folder not found: $SRC_DIR" >&2
  exit 1
fi

echo "Installing $APP to $INSTALL_DIR ..."
mkdir -p "$INSTALL_DIR" "$BIN_DIR" "$DESKTOP_DIR" "$ICON_DIR"
cp -a "$SRC_DIR/." "$INSTALL_DIR/"

# Archives often lose executable permissions on download — restore them.
chmod +x "$INSTALL_DIR/$APP"
if [ -f "$INSTALL_DIR/chrome_crashpad_handler" ]; then
  chmod +x "$INSTALL_DIR/chrome_crashpad_handler"
fi

# Command-line shortcut
ln -sf "$INSTALL_DIR/$APP" "$BIN_DIR/$APP"

# Application menu entry + icon.
# The icon is referenced by its absolute installed path so it is found even
# when the icon-theme cache is stale; a copy is also dropped into hicolor for
# tools that look icons up by name.
ICON_VALUE="$APP"
if [ -f "$INSTALL_DIR/icon.png" ]; then
  cp -f "$INSTALL_DIR/icon.png" "$ICON_DIR/$APP.png"
  ICON_VALUE="$INSTALL_DIR/icon.png"
fi
cat > "$DESKTOP_DIR/$APP.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=$APP
GenericName=Password Manager
Comment=Offline password manager
Exec=$INSTALL_DIR/$APP --no-sandbox
Icon=$ICON_VALUE
Terminal=false
Categories=Utility;Security;
StartupWMClass=$APP
EOF
chmod +x "$DESKTOP_DIR/$APP.desktop"

# Refresh desktop/icon caches so the entry and its icon appear immediately.
if command -v update-desktop-database >/dev/null 2>&1; then
  update-desktop-database "$DESKTOP_DIR" >/dev/null 2>&1 || true
fi
if command -v gtk-update-icon-cache >/dev/null 2>&1; then
  gtk-update-icon-cache -f -t "$ICON_THEME" >/dev/null 2>&1 || true
fi

echo "Installed. Launch '$APP' from the applications menu or a terminal."
`;

const LINUX_UNINSTALL_SH = `#!/usr/bin/env bash
set -uo pipefail

APP="${appName}"

# Default mode is "auto": a --user install is detected by its folder and
# removed without sudo; otherwise fall back to a system-wide removal.
MODE="auto"
for arg in "$@"; do
  case "$arg" in
    --user) MODE="user" ;;
    --system) MODE="system" ;;
  esac
done

USER_INSTALL_DIR="$HOME/.local/opt/$APP"
if [ "$MODE" = "auto" ]; then
  if [ -d "$USER_INSTALL_DIR" ]; then
    MODE="user"
  else
    MODE="system"
  fi
fi

if [ "$MODE" = "user" ]; then
  BIN_DIR="$HOME/.local/bin"
  DESKTOP_DIR="$HOME/.local/share/applications"
  ICON_DIR="$HOME/.local/share/icons/hicolor/256x256/apps"
  ICON_THEME="$HOME/.local/share/icons/hicolor"
  INSTALL_DIR="$USER_INSTALL_DIR"
else
  BIN_DIR="/usr/local/bin"
  DESKTOP_DIR="/usr/share/applications"
  ICON_DIR="/usr/share/icons/hicolor/256x256/apps"
  ICON_THEME="/usr/share/icons/hicolor"
  INSTALL_DIR="/opt/$APP"
  if [ "$(id -u)" -ne 0 ]; then
    echo "System-wide uninstall requires root. Re-run with sudo, or use --user." >&2
    exit 1
  fi
fi

rm -f "$BIN_DIR/$APP"
rm -f "$DESKTOP_DIR/$APP.desktop"
rm -f "$ICON_DIR/$APP.png"
rm -rf "$INSTALL_DIR"

printf "Remove user data (~/.config/%s)? [y/N] " "${dataDirName}"
read -r ans
case "$ans" in
  [yY]*)
    rm -rf "$HOME/.config/${dataDirName}" "$HOME/.cache/${dataDirName}"
    echo "User data removed."
    ;;
  *) echo "User data kept." ;;
esac

# Refresh desktop/icon caches so the removed entry disappears immediately.
if command -v update-desktop-database >/dev/null 2>&1; then
  update-desktop-database "$DESKTOP_DIR" >/dev/null 2>&1 || true
fi
if command -v gtk-update-icon-cache >/dev/null 2>&1; then
  gtk-update-icon-cache -f -t "$ICON_THEME" >/dev/null 2>&1 || true
fi

echo "Uninstalled."
`;

function log(text) {
  const stamp = new Date().toLocaleString('en-GB', {
    month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
  });
  const line = `[${stamp}] ${text}\n`;

  if (!fs.existsSync(paths.buildLogFile)) {
    fs.writeFileSync(paths.buildLogFile, '###===--- <<< Build logs >>> ---===###\n\n');
  }
  fs.appendFileSync(paths.buildLogFile, line);
  console.log(line.trimEnd());
}

/**
 * Copy a directory tree preserving symlinks as symlinks.
 * On Windows, directory links fall back to junctions when plain symlinks
 * are rejected by the filesystem (no Developer Mode / non-NTFS volume).
 */
function createSymlink(linkTarget, destPath, isDirTarget) {
  try {
    fs.symlinkSync(linkTarget, destPath, isDirTarget ? 'dir' : 'file');
  } catch (e) {
    if (isDirTarget) fs.symlinkSync(linkTarget, destPath, 'junction');
    else throw e;
  }
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isSymbolicLink()) {
      const linkTarget = fs.readlinkSync(srcPath);
      const isDirTarget = fs.statSync(srcPath).isDirectory();
      createSymlink(linkTarget, destPath, isDirTarget);
    } else if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function pruneEngine(targetDir) {
  const localesDir = path.join(targetDir, 'locales');
  if (fs.existsSync(localesDir)) {
    for (const file of fs.readdirSync(localesDir)) {
      if (file.endsWith('.pak') && !keepLocales.has(file)) {
        fs.unlinkSync(path.join(localesDir, file));
      }
    }
  }

  for (const f of unusedEngineFiles) {
    const p = path.join(targetDir, f);
    if (fs.existsSync(p)) fs.unlinkSync(p);
  }
}

function writeAppManifest(targetDir, isPortable) {
  const pkgPath = path.join(targetDir, 'package.json');
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  pkg.portable = isPortable;
  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2), 'utf8');
}

/**
 * Cross-platform ZIP packager using archiver.
 * Preserves Unix executable permissions (0755) and symlinks even when built on Windows.
 */
function createZipArchive(sourceFolder, targetZip, executableRelPaths = [], rootName = '') {
  const execSet = new Set(executableRelPaths.map((p) => p.replaceAll('\\', '/')));

  return new Promise((resolve, reject) => {
    const output = fs.createWriteStream(targetZip);
    const archive = archiver('zip', { zlib: { level: 9 } });

    output.on('close', () => resolve());
    archive.on('error', (err) => reject(err));
    archive.pipe(output);

    function walk(currentDir, relBase = '') {
      for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
        const fullPath = path.join(currentDir, entry.name);
        const relPath = relBase ? `${relBase}/${entry.name}` : entry.name;

        if (entry.isSymbolicLink()) {
          const linkTarget = fs.readlinkSync(fullPath);
          archive.symlink(relPath, linkTarget);
        } else if (entry.isDirectory()) {
          walk(fullPath, relPath);
        } else {
          const relForExec = rootName
            ? relPath.slice(rootName.length + 1)
            : relPath;
          const isExec = execSet.has(relForExec) || relPath.includes('/MacOS/');
          archive.file(fullPath, {
            name: relPath,
            mode: isExec ? 0o755 : 0o644
          });
        }
      }
    }

    walk(sourceFolder, rootName);
    archive.finalize();
  });
}

async function patchWindowsExe(exePath) {
  const options = {
    'version-string': {
      ProductName: appName,
      FileDescription: basePkg.description || appName,
      CompanyName: basePkg.author || 'xDarsic',
      OriginalFilename: `${appName}.exe`,
      InternalName: appName
    },
    'product-version': version,
    'file-version': version
  };

  if (fs.existsSync(paths.icons.win)) {
    options.icon = paths.icons.win;
  } else {
    log(`⚠️ Windows icon not found at ${paths.icons.win}`);
  }

  await rcedit(exePath, options);
}

async function prepareWindowsBuild(targetDir, isPortable) {
  const spec = await ensureEngine({ platform: 'win', flavor: 'normal' });

  if (fs.existsSync(targetDir)) fs.rmSync(targetDir, { recursive: true, force: true });
  copyDir(spec.installDir, targetDir);
  pruneEngine(targetDir);

  const oldExe = path.join(targetDir, 'nw.exe');
  const newExe = path.join(targetDir, `${appName}.exe`);
  fs.renameSync(oldExe, newExe);

  await patchWindowsExe(newExe);

  copyDir(paths.srcDir, targetDir);
  writeAppManifest(targetDir, isPortable);
}

async function generateInstallerDocs(tempDocsDir) {
  fs.rmSync(tempDocsDir, { recursive: true, force: true });
  fs.mkdirSync(tempDocsDir, { recursive: true });
  const transModule = await import(pathToFileURL(paths.translationsFile).href);
  const translations = transModule.default || transModule.translations || transModule;
  const winNwVersion = config.nw.platforms.win.version || config.nw.defaultVersion;

  for (const lang of config.build.docLanguages) {
    const dict = translations[lang] || translations.en;

    // 1. EULA: read directly from src/app/locales/EULA_<lang>.txt (fallback to EULA_en.txt)
    const eulaSrc = path.join(paths.localesDir, `EULA_${lang}.txt`);
    const eulaFallback = path.join(paths.localesDir, 'EULA_en.txt');
    const rawEula = fs.existsSync(eulaSrc)
      ? fs.readFileSync(eulaSrc, 'utf8')
      : fs.readFileSync(eulaFallback, 'utf8');
    const eula = rawEula.replaceAll('{version}', version);

    // 2. About: interpolate all placeholders from translations.js

    const aboutEnd = `\nGitHub: ${issuesUrl}`;
    const about = (dict.about_body || '')
      .replaceAll('{version}', version)
      .replaceAll('{version_date}', basePkg.version_date)
      .replaceAll('{author}', author)
      .replaceAll('{nwVersion}', winNwVersion)
      .replaceAll('{edition}', dict.edition_setup || 'Setup')
      .replaceAll('{os}', 'Windows')
      .replaceAll('{arch}', '64-bit')
      .replaceAll('{about_add}', dict.about_add || '')
      .replaceAll('{about_end}', aboutEnd);

    fs.writeFileSync(path.join(tempDocsDir, `eula_${lang}.txt`), '\uFEFF' + eula, 'utf8');
    fs.writeFileSync(path.join(tempDocsDir, `about_${lang}.txt`), '\uFEFF' + about, 'utf8');
  }
}

async function prepareLinuxBuild(targetDir, isPortable) {
  const spec = await ensureEngine({ platform: 'linux', flavor: 'normal' });

  if (fs.existsSync(targetDir)) fs.rmSync(targetDir, { recursive: true, force: true });
  copyDir(spec.installDir, targetDir);
  pruneEngine(targetDir);

  const oldBin = path.join(targetDir, 'nw');
  if (fs.existsSync(oldBin)) fs.renameSync(oldBin, path.join(targetDir, appName));

  copyDir(paths.srcDir, targetDir);
  writeAppManifest(targetDir, isPortable);

  if (fs.existsSync(paths.icons.png)) {
    fs.copyFileSync(paths.icons.png, path.join(targetDir, 'icon.png'));
  } else {
    log(`⚠️ Linux PNG icon not found at ${paths.icons.png}`);
  }
}

function generatePortableReadmes() {
  const script = path.join(__dirname, 'readme_gen.js');
  log('📄 Generating portable README docs...');
  execFileSync(process.execPath, [script, 'portable'], { stdio: 'inherit' });
}

/**
 * Bundle the generated portable docs into the staged build.
 * Portable ships English-only: a single README.txt next to the executable.
 */
function attachPortableReadmes(stage) {
  const srcDir = readme.output.portableTempDir;
  const canonical = path.join(srcDir, 'README.txt');
  if (!fs.existsSync(canonical)) {
    log(`⚠️ Portable README not found at ${canonical} — skipping bundled docs.`);
    return;
  }
  fs.copyFileSync(canonical, path.join(stage, 'README.txt'));
  log('   ↳ Bundled README.txt (English).');
}

function generateLinuxReadmes(variant) {
  const script = path.join(__dirname, 'readme_gen.js');
  log(`📄 Generating Linux ${variant} README docs...`);
  execFileSync(process.execPath, [script, `linux-${variant}`], { stdio: 'inherit' });
}

function attachLinuxReadmes(stage, variant) {
  const tempDir = variant === 'portable'
    ? readme.output.linuxPortableTempDir
    : readme.output.linuxFullTempDir;
  const canonical = path.join(tempDir, 'README.txt');

  if (!fs.existsSync(canonical)) {
    log(`⚠️ Linux README not found at ${canonical} — skipping bundled docs.`);
    return;
  }
  fs.copyFileSync(canonical, path.join(stage, 'README.txt'));
  log(`   ↳ Bundled README.txt (English, Linux ${variant}).`);
}

function generateMacosReadmes() {
  const script = path.join(__dirname, 'readme_gen.js');
  log('📄 Generating macOS README docs...');
  execFileSync(process.execPath, [script, 'macos-portable'], { stdio: 'inherit' });
}

function attachMacosReadmes(stage) {
  const canonical = path.join(readme.output.macosPortableTempDir, 'README.txt');
  if (!fs.existsSync(canonical)) {
    log(`⚠️ macOS README not found at ${canonical} — skipping bundled docs.`);
    return;
  }
  fs.copyFileSync(canonical, path.join(stage, 'README.txt'));
  log('   ↳ Bundled README.txt (English, macOS portable).');
}

// === BUILD TASKS ===

async function winPortable() {
  log('📦 [win-portable] Building Windows x64 Portable...');
  const stageName = `${appName}-${version}-win-x64-portable`;
  const stage = path.join(paths.distDir, stageName);

  if (readme) generatePortableReadmes();
  await prepareWindowsBuild(stage, true);
  if (readme) attachPortableReadmes(stage);
  await createZipArchive(
    stage,
    `${stage}.zip`,
    [`${appName}.exe`, 'chrome_crashpad_handler'],
    appName
  );
  fs.rmSync(stage, { recursive: true, force: true });

  log(`✅ [win-portable] Done: ${stageName}.zip`);
}

async function winSetup() {
  const isccExe = config.tools.innoSetup;
  if (!fs.existsSync(isccExe)) {
    throw new Error(`Inno Setup compiler not found at: ${isccExe}`);
  }

  log('💿 [win-setup] Building Windows x64 Setup Installer...');
  const stage = path.join(paths.distDir, '_stage_win_setup');
  const tempDocsDir = path.join(paths.distDir, '_installer_docs');

  await prepareWindowsBuild(stage, false);
  await generateInstallerDocs(tempDocsDir);

  const isccArgs = [
    `/DAppVersion=${version}`,
    `/DAppName=${appName}`,
    `/DAppPkgName=${basePkg.name || 'copirka2'}`,
    `/DAppPublisher=${author}`,
    `/DAppPublisherURL=${basePkg.homepage || 'https://github.com/xDarsic/Copirka/'}`,
    `/DAppSupportURL=${issuesUrl}`,
    `/DSourceDir=${stage}`,
    `/DOutputDir=${paths.distDir}`,
    `/DTempDocsDir=${tempDocsDir}`,
    `/DIconPath=${paths.icons.win}`
  ];

  if (paths.icons.wizardBanner && fs.existsSync(paths.icons.wizardBanner)) {
    isccArgs.push(`/DWizardBannerPath=${paths.icons.wizardBanner}`);
  }
  if (paths.icons.wizardSmall && fs.existsSync(paths.icons.wizardSmall)) {
    isccArgs.push(`/DWizardSmallPath=${paths.icons.wizardSmall}`);
  }

  isccArgs.push(paths.installerScript);

  execFileSync(isccExe, isccArgs, { stdio: 'inherit' });

  fs.rmSync(stage, { recursive: true, force: true });
  fs.rmSync(tempDocsDir, { recursive: true, force: true });
  log(`✅ [win-setup] Done: ${appName}-${version}-win-x64-setup.exe`);
}

async function linuxPortable() {
  const LINUX_LAUNCHER_SH = `#!/bin/sh
DIR="$(cd "$(dirname "$0")" && pwd)"
exec "$DIR/${appName}" --no-sandbox "$@"
`;

  log('🐧 [linux-portable] Building Linux x64 Portable...');
  const stageName = `${appName}-${version}-linux-x64-portable`;
  const stage = path.join(paths.distDir, stageName);

  if (fs.existsSync(stage)) fs.rmSync(stage, { recursive: true, force: true });
  fs.mkdirSync(stage, { recursive: true });
  await prepareLinuxBuild(stage, true);

  // Маркер портативного режима: данные хранятся рядом с бинарём
  fs.mkdirSync(path.join(stage, 'appdata'), { recursive: true });
  fs.writeFileSync(path.join(stage, 'appdata', '.keep'), '');

  fs.writeFileSync(path.join(stage, `${appName}.sh`), LINUX_LAUNCHER_SH);
  // Optional per-user menu shortcut (no installation required).
  fs.writeFileSync(path.join(stage, 'install-shortcut.sh'), LINUX_PORTABLE_SHORTCUT_SH);

  generateLinuxReadmes('portable');
  attachLinuxReadmes(stage, 'portable');

  await createZipArchive(
    stage,
    `${stage}.zip`,
    [appName, 'chrome_crashpad_handler', `${appName}.sh`, 'install-shortcut.sh'],
    appName
  );
  fs.rmSync(stage, { recursive: true, force: true });
  log(`✅ [linux-portable] Done: ${stageName}.zip`);
}

async function linuxFull() {
  log('🐧 [linux-full] Building Linux x64 Full (installable archive)...');
  const rootName = `${appName}-${version}-linux-x64-full`;
  const stage = path.join(paths.distDir, `_stage_${rootName}`);
  const stageRoot = path.join(stage, rootName);

  if (fs.existsSync(stage)) fs.rmSync(stage, { recursive: true, force: true });
  fs.mkdirSync(stageRoot, { recursive: true });

  const appDir = path.join(stageRoot, appName);
  await prepareLinuxBuild(appDir, false);

  fs.writeFileSync(path.join(stageRoot, 'install.sh'), LINUX_INSTALL_SH);
  fs.writeFileSync(path.join(stageRoot, 'uninstall.sh'), LINUX_UNINSTALL_SH);

  generateLinuxReadmes('full');
  attachLinuxReadmes(stageRoot, 'full');

  // Пути к исполняемым — относительно корня архива (после фикса из шага 0)
  await createZipArchive(
    stage,
    path.join(paths.distDir, `${rootName}.zip`),
    [
      `${appName}/${appName}`,
      `${appName}/chrome_crashpad_handler`,
      'install.sh',
      'uninstall.sh'
    ],
    rootName
  );
  fs.rmSync(stage, { recursive: true, force: true });
  log(`✅ [linux-full] Done: ${rootName}.zip`);
}

async function macPortable() {
  // Guard: mac engine bundles cannot be fully extracted on Windows.
  // Fail fast with an honest message instead of producing a broken .app.
  if (process.platform === 'win32' && !allowBrokenMac) {
    throw new Error([
      `macOS builds are not supported on Windows hosts.`,
      ``,
      `The NW.js app bundle contains symlinks that the Windows unpacker`,
      `cannot create, so the result would not run on macOS.`,
      ``,
      `➡️  Build the mac version on macOS (or a macOS CI runner).`,
      `    To force this build anyway (e.g. for CI experiments), add --allow-broken-mac.`
    ].join('\n'));
  }

  log('🍎 [mac] Building macOS ARM64 Portable...');
  const spec = await ensureEngine({ platform: 'mac', flavor: 'normal' });
  const stageName = `${appName}-${version}-macos-arm64-portable`;
  const stage = path.join(paths.distDir, stageName);

  if (fs.existsSync(stage)) fs.rmSync(stage, { recursive: true, force: true });
  fs.mkdirSync(stage, { recursive: true });

  const appBundle = path.join(stage, `${appName}.app`);
  copyDir(path.join(spec.installDir, 'nwjs.app'), appBundle);

  // Rename main executable inside Contents/MacOS
  const macOsDir = path.join(appBundle, 'Contents', 'MacOS');
  const oldMacBin = path.join(macOsDir, 'nwjs');
  const newMacBin = path.join(macOsDir, appName);
  if (fs.existsSync(oldMacBin)) fs.renameSync(oldMacBin, newMacBin);

  // Replace app.icns if custom mac icon exists
  const resourcesDir = path.join(appBundle, 'Contents', 'Resources');
  if (fs.existsSync(paths.icons.mac)) {
    fs.copyFileSync(paths.icons.mac, path.join(resourcesDir, 'app.icns'));
  } else {
    log(`⚠️ macOS .icns icon not found at ${paths.icons.mac} — keeping default NW.js icon.`);
  }

  // Patch Info.plist metadata
  const plistPath = path.join(appBundle, 'Contents', 'Info.plist');
  if (fs.existsSync(plistPath)) {
    let plist = fs.readFileSync(plistPath, 'utf8');
    const replacePlistValue = (xml, keyName, newVal) => {
      const pattern = new RegExp(`(<key>${keyName}<\\/key>\\s*<string>)[^<]+(<\\/string>)`);
      return xml.replace(pattern, `$1${newVal}$2`);
    };
    plist = replacePlistValue(plist, 'CFBundleExecutable', appName);
    plist = replacePlistValue(plist, 'CFBundleName', appName);
    plist = replacePlistValue(plist, 'CFBundleDisplayName', appName);
    plist = replacePlistValue(plist, 'CFBundleIdentifier', config.app.macBundleId);
    plist = replacePlistValue(plist, 'CFBundleShortVersionString', version);
    fs.writeFileSync(plistPath, plist, 'utf8');
  }

  // Embed application code into Contents/Resources/app.nw
  const appNwDir = path.join(resourcesDir, 'app.nw');
  copyDir(paths.srcDir, appNwDir);
  writeAppManifest(appNwDir, true);

  // Ship an English README.txt next to the .app (macOS portable had none before).
  if (readme) {
    generateMacosReadmes();
    attachMacosReadmes(stage);
  }

  await createZipArchive(stage, `${stage}.zip`, [`${appName}.app/Contents/MacOS/${appName}`]);
  fs.rmSync(stage, { recursive: true, force: true });
  log(`✅ [mac] Done: ${stageName}.zip`);
}

const TASKS = { winPortable, winSetup, linuxPortable, linuxFull, macPortable };
let allowBrokenMac = false;

// === CLI & INTERACTIVE MENU ===

async function promptBuildSelection() {
  if (!process.stdin.isTTY) {
    return { target: 'all', variant: null, tasks: Object.keys(TASKS) };
  }

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log(`\n📦 Copirka2 Build System (v${version})`);
  console.log('  [1] Windows — All (Portable + Setup)');
  console.log('  [2] Windows — Portable (.zip)');
  console.log('  [3] Windows — Setup Installer (.exe)');
  console.log('  [4] Linux x64 — All (Portable + Full)');
  console.log('  [5] Linux x64 — Portable (.zip)');
  console.log('  [6] Linux x64 — Full (.zip)');
  console.log('  [7] macOS ARM64 — Portable (.zip)');
  console.log('  [8] Build ALL platforms\n');

  try {
    const answer = (await rl.question('Select build target [1-8] (Enter = 1): ')).trim() || '1';
    rl.close();

    switch (answer) {
      case '1': return { target: 'win', variant: 'all', tasks: ['winPortable', 'winSetup'] };
      case '2': return { target: 'win', variant: 'portable', tasks: ['winPortable'] };
      case '3': return { target: 'win', variant: 'setup', tasks: ['winSetup'] };
      case '4': return { target: 'linux', variant: 'all', tasks: ['linuxPortable', 'linuxFull'] };
      case '5': return { target: 'linux', variant: 'portable', tasks: ['linuxPortable'] };
      case '6': return { target: 'linux', variant: 'full', tasks: ['linuxFull'] };
      case '7': return { target: 'mac', variant: null, tasks: ['macPortable'] };
      case '8': return { target: 'all', variant: null, tasks: Object.keys(TASKS) };
      default:
        throw new Error(`Invalid selection "${answer}".`);
    }
  } catch (err) {
    rl.close();
    throw err;
  }
}

function resolveTasks(target, variant) {
  switch (target) {
    case 'all': return Object.keys(TASKS);
    case 'linux':
  if (variant === 'portable') return ['linuxPortable'];
  if (variant === 'full') return ['linuxFull'];
  if (!variant || variant === 'all') return ['linuxPortable', 'linuxFull'];
  return null;
    case 'mac': return ['macPortable'];
    case 'win':
      if (variant === 'portable') return ['winPortable'];
      if (variant === 'setup') return ['winSetup'];
      if (!variant || variant === 'all') return ['winPortable', 'winSetup'];
      return null;
    default:
      return null;
  }
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      clean: { type: 'boolean', default: false },
      'allow-broken-mac': { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false }
    }
  });

  allowBrokenMac = values['allow-broken-mac'];

  if (values.help) {
    console.log(HELP_TEXT.trim());
    return;
  }

  let target = positionals[0];
  let variant = positionals[1] || null;
  let tasks;

  if (!target) {
    const selected = await promptBuildSelection();
    target = selected.target;
    variant = selected.variant;
    tasks = selected.tasks;
  } else {
    tasks = resolveTasks(target, variant);
  }

  if (!tasks) {
    throw new Error(`Unknown target/variant: "${target}"${variant ? ` "${variant}"` : ''}. Run with --help for usage.`);
  }

  const label = variant ? `${target}:${variant}` : target;
  log(`⏰ Starting Copirka2 v${version} build [${label}]...`);

  if (values.clean) {
    if (fs.existsSync(paths.distDir)) {
      fs.rmSync(paths.distDir, { recursive: true, force: true });
    }
  }
  fs.mkdirSync(paths.distDir, { recursive: true });

  let failed = 0;
  for (const name of tasks) {
    try {
      await TASKS[name]();
    } catch (err) {
      failed++;
      log(`❌ [${name}] Error: ${err.message || err}`);
      if (err.stack) log(err.stack.split('\n').slice(1, 4).join('\n'));
    }
  }

  if (failed === 0) {
    log('🎉 Build finished successfully! Check dist/.');
  } else {
    log(`⚠️ Finished with errors: ${failed} of ${tasks.length} failed.`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(`\n❌ [build] ${err.message}`);
  if (err.stack) console.error(err.stack);
  process.exit(1);
});
