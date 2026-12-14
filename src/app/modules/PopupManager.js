class PopupManager {
  constructor(i18n) {
    this.i18n = i18n;
    this.activeWindows = {};
  }

  openWindow(key, options, payload) {
    if (this.activeWindows[key]) {
      try {
        this.activeWindows[key].focus();
        return;
      } catch (e) {
        delete this.activeWindows[key];
      }
    }

    nw.Window.open('app/popup.html', {
      frame: false,
      resizable: true,
      position: 'center',
      ...options
    }, (win) => {
      this.activeWindows[key] = win;
      win.window.__popupData = payload;

      win.on('closed', () => {
        delete this.activeWindows[key];
      });
    });
  }

  openNote(serviceName, noteText) {
    this.openWindow('note', {
      width: 350,
      height: 360,
      min_width: 300,
      min_height: 260
    }, {
      type: 'note',
      title: `${this.i18n.t('popup_note_prefix')}: ${serviceName}`,
      text: noteText,
      copyLabel: this.i18n.t('btn_copy'),
      closeLabel: this.i18n.t('win_close'),
      copiedToast: this.i18n.t('toast_copied')
    });
  }

  openError(errorText) {
    this.openWindow('error', {
      width: 360,
      height: 300,
      min_width: 300,
      min_height: 220
    }, {
      type: 'error',
      title: this.i18n.t('popup_error_title'),
      text: errorText,
      copyLabel: this.i18n.t('btn_copy'),
      closeLabel: this.i18n.t('win_close'),
      copiedToast: this.i18n.t('toast_copied')
    });
  }

  openTerms() {
    const version = nw.App.manifest?.version || '2.1.0';
    this.openWindow('terms', {
      width: 400,
      height: 480,
      min_width: 340,
      min_height: 360
    }, {
      type: 'terms',
      title: this.i18n.t('link_terms'),
      text: this.i18n.t('terms_full_text').replaceAll('{version}', version),
      closeLabel: this.i18n.t('win_close')
    });
  }

  openAbout() {
    const githubUrl = 'https://github.com/xDarsic/Copirka/issues';
    const isPortable = nw.App.manifest?.portable === true;
    const version = nw.App.manifest?.version || '2.1.0';
    const version_date = nw.App.manifest?.version_date || '20 Dec. 2026'; 
    const nwVersion = process.versions.nw || '';
    const arch = process.arch === 'x64' ? '64-bit' : process.arch;
    const author = nw.App.manifest?.author || 'xDarsic';

    const editionKey = isPortable ? 'edition_portable' : 'edition_setup';
    const about_add = isPortable ? '' : this.i18n.t('about_add');
    const about_end = this.i18n.t('about_end');

    const osNames = {
      win32: 'Windows',
      linux: 'Linux',
      darwin: 'macOS'
    };
    const osName = osNames[process.platform] || process.platform;

    const bodyText = this.i18n.t('about_body')
      .replaceAll('{version}', version)
      .replaceAll('{version_date}', version_date)
      .replaceAll('{nwVersion}', nwVersion)
      .replaceAll('{edition}', this.i18n.t(editionKey))
      .replaceAll('{os}', osName)
      .replaceAll('{arch}', arch)
      .replaceAll('{author}', author)
      .replaceAll('{about_add}', about_add)
      .replaceAll('{about_end}', about_end);

    this.openWindow('about', {
      width: 370,
      height: 360,
      min_width: 320,
      min_height: 280
    }, {
      type: 'about',
      title: this.i18n.t('about_title'),
      text: bodyText,
      linkUrl: githubUrl,
      linkLabel: this.i18n.t('btn_open_github'),
      closeLabel: this.i18n.t('win_close')
    });
  }
}

export default PopupManager;
