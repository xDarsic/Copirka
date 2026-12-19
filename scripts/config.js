const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(ROOT_DIR, 'build.config.json');

if (!fs.existsSync(CONFIG_PATH)) {
    console.error(`❌ Configuration file not found: ${CONFIG_PATH}`);
    process.exit(1);
}

const rawConfig = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));

function resolveFromRoot(relPath) {
    return path.resolve(ROOT_DIR, relPath);
}

const paths = {
    rootDir: ROOT_DIR,
    srcDir: resolveFromRoot(rawConfig.paths.srcDir),
    srcPackage: resolveFromRoot(rawConfig.paths.srcPackage),
    translationsFile: resolveFromRoot(rawConfig.paths.translationsFile),
    engineDir: resolveFromRoot(rawConfig.paths.engineDir),
    engineCacheDir: resolveFromRoot(rawConfig.paths.engineCacheDir),
    distDir: resolveFromRoot(rawConfig.paths.distDir),
    installerDir: resolveFromRoot(rawConfig.paths.installerDir),
    installerScript: resolveFromRoot(rawConfig.paths.installerScript),
    devUserDataDir: resolveFromRoot(rawConfig.paths.devUserDataDir),
    buildLogFile: resolveFromRoot(rawConfig.paths.buildLogFile),
    localesDir: resolveFromRoot(rawConfig.paths.localesDir),
    icons: {
        win: resolveFromRoot(rawConfig.paths.icons.win),
        mac: resolveFromRoot(rawConfig.paths.icons.mac),
        png: resolveFromRoot(rawConfig.paths.icons.png),
        wizardBanner: resolveFromRoot(rawConfig.paths.icons.wizardBanner),
        wizardSmall: resolveFromRoot(rawConfig.paths.icons.wizardSmall)
    }
};

function getHostPlatform() {
    switch (process.platform) {
        case 'win32': return 'win';
        case 'darwin': return 'mac';
        case 'linux': return 'linux';
        default: return null;
    }
}

function getEngineSpec(platform, flavor = 'sdk') {
    const platCfg = rawConfig.nw.platforms[platform];
    if (!platCfg) {
        throw new Error(`Unsupported target platform: "${platform}". Expected: win, mac, linux.`);
    }

    const version = platCfg.version || rawConfig.nw.defaultVersion;
    const flavorSuffix = flavor === 'sdk' ? '-sdk' : '';
    const folderName = `nwjs${flavorSuffix}-v${version}-${platCfg.arch}`;
    const archiveName = `${folderName}.${platCfg.ext}`;

    const url = rawConfig.nw.downloadUrlTemplate
        .replaceAll('{version}', version)
        .replaceAll('{flavorSuffix}', flavorSuffix)
        .replaceAll('{arch}', platCfg.arch)
        .replaceAll('{ext}', platCfg.ext);

    const installDir = path.join(paths.engineDir, folderName);
    const archivePath = path.join(paths.engineCacheDir, archiveName);
    const binaryPath = path.join(installDir, ...platCfg.binary.split('/'));

    return {
        platform,
        flavor,
        version,
        arch: platCfg.arch,
        ext: platCfg.ext,
        folderName,
        archiveName,
        url,
        installDir,
        archivePath,
        binaryPath
    };
}

const readmeCfg = rawConfig.readme || null;
const readme = readmeCfg ? {
    branch: readmeCfg.branch || 'main',
    templates: {
        readme: resolveFromRoot(readmeCfg.templates.readme),
        release: resolveFromRoot(readmeCfg.templates.release),
        portable: resolveFromRoot(readmeCfg.templates.portable),
        linuxPortable: readmeCfg.templates.linuxPortable
            ? resolveFromRoot(readmeCfg.templates.linuxPortable) : null,
        linuxFull: readmeCfg.templates.linuxFull
            ? resolveFromRoot(readmeCfg.templates.linuxFull) : null,
        macosPortable: readmeCfg.templates.macosPortable
            ? resolveFromRoot(readmeCfg.templates.macosPortable) : null,
        translations: resolveFromRoot(readmeCfg.templates.translations)
    },
    output: {
        rootReadme: resolveFromRoot(readmeCfg.output.rootReadme),
        readmeLocalesDir: resolveFromRoot(readmeCfg.output.readmeLocalesDir),
        releaseLocalesDir: resolveFromRoot(readmeCfg.output.releaseLocalesDir),
        portableTempDir: resolveFromRoot(readmeCfg.output.portableTempDir),
        linuxPortableTempDir: readmeCfg.output.linuxPortableTempDir
            ? resolveFromRoot(readmeCfg.output.linuxPortableTempDir) : null,
        linuxFullTempDir: readmeCfg.output.linuxFullTempDir
            ? resolveFromRoot(readmeCfg.output.linuxFullTempDir) : null,
        macosPortableTempDir: readmeCfg.output.macosPortableTempDir
            ? resolveFromRoot(readmeCfg.output.macosPortableTempDir) : null
    },
    banner: readmeCfg.banner || null,
    languages: readmeCfg.languages || [],
    screenshots: readmeCfg.screenshots || []
} : null;

const publishCfg = rawConfig.publish || null;
const publish = publishCfg ? {
    remote: publishCfg.remote || 'origin',
    branch: publishCfg.branch || 'main',
    tagPrefix: publishCfg.tagPrefix || 'v',
    commitMessage: publishCfg.commitMessage || 'Release {tag}',
    tagMessage: publishCfg.tagMessage || 'Copirka2 {tag}',
    releaseName: publishCfg.releaseName || 'Copirka2 {tag}',
    releaseNotes: publishCfg.releaseNotes ? resolveFromRoot(publishCfg.releaseNotes) : null,
    artifacts: publishCfg.artifacts || [],
    buildArgs: publishCfg.buildArgs || ['win'],
    maxCommitSizeMB: publishCfg.maxCommitSizeMB || 50,
    requiredGitignorePatterns: publishCfg.requiredGitignorePatterns || []
} : null;

module.exports = {
    config: rawConfig,
    paths,
    readme,
    publish,
    getHostPlatform,
    getEngineSpec
};
