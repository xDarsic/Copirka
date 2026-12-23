import WindowController from './modules/WindowController.js';
import I18n from './modules/I18n.js';
import UIController from './modules/UIController.js';
import PopupManager from './modules/PopupManager.js';
import CryptoService from './modules/CryptoService.js';
import VaultStorage from './modules/VaultStorage.js';
import SessionManager from './modules/SessionManager.js';

class App {
  constructor() {
    this.windowController = new WindowController();
    this.i18n = new I18n();
    this.ui = new UIController(this.i18n);
    this.popups = new PopupManager(this.i18n);
    this.crypto = new CryptoService();
    this.storage = new VaultStorage(this.crypto);
    this.session = new SessionManager(this.crypto, this.storage, this.ui, this.i18n);

    // Pause the idle auto-logout while a blocking verification modal is open,
    // so the user is not thrown to the welcome screen mid-action (e.g. export).
    this.ui.onModalOpen = () => this.session.pauseIdle();
    this.ui.onModalClose = () => this.session.resumeIdle();

    this.selectedProfile = null;
    this.editingEntryId = null;
    this.cachedEntries = [];
    this.lockCountdownTimer = null;

    this.setupGlobalErrorCatcher();
    this.setupAutoLogout();
    this.bindWelcomeEvents();
    this.bindNewProfileEvents();
    this.bindVaultEvents();
    this.bindEntryFormEvents();
    this.bindChangePassEvents();

    this.initStartScreen();
    this.checkFirstRunEula();

    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-action="open-about"]')) {
        this.ui.closeAllDropdowns();
        this.popups.openAbout('https://github.com/xDarsic/Copirka');
      }
    });

    this.i18n.onLanguageChanged = () => {
      this.renderFilteredEntries();
      if (this.isTrashOpen) this.openTrashSection();
    };
  }

  checkFirstRunEula() {
    const fs = require('fs');
    const path = require('path');

    const markerPath = path.join(this.storage.baseDir, 'eula_accepted');
    if (fs.existsSync(markerPath)) return;

    this.popups.openTerms();

    const watcher = setInterval(() => {
      if (!this.popups.activeWindows['terms']) {
        clearInterval(watcher);
        try { fs.writeFileSync(markerPath, String(Date.now()), 'utf8'); } catch (e) { /* read-only носитель: попап покажется снова при следующем запуске */ }
      }
    }, 300);
  }

  setupGlobalErrorCatcher() {
    window.addEventListener('error', (e) => {
      this.popups.openError(e.error?.stack || e.message || 'Unknown error');
    });
    window.addEventListener('unhandledrejection', (e) => {
      this.popups.openError(e.reason?.stack || String(e.reason));
    });
  }

  setupAutoLogout() {
    this.session.onAutoLogout = () => {
      this.logout();
      this.ui.showToast(this.i18n.t('toast_auto_logout'), 3000);
    };
  }

  logout() {
    this.session.endSession();
    this.cachedEntries = [];
    this.editingEntryId = null;
    document.getElementById('input-search').value = '';
    document.getElementById('btn-clear-search')?.classList.remove('is-visible');
    this.ui.showSection('welcome');
    this.refreshProfilesList();
  }

  refreshProfilesList(selectId = null) {
    const profiles = this.storage.listProfiles();
    const backBtn = document.getElementById('btn-new-profile-back');

    if (profiles.length === 0) {
      this.selectedProfile = null;
      if (backBtn) backBtn.style.display = 'none';
      this.ui.showSection('new-profile');
      return;
    }

    if (backBtn) backBtn.style.display = 'inline-flex';
    this.ui.showSection('welcome');
    const active = profiles.find((p) => p.id === selectId) || profiles[0];
    this.selectProfile(active.id);

    this.ui.renderProfilePills(profiles, active.id, (chosen) => {
      this.selectProfile(chosen.id);
    });
  }

  selectProfile(profileId) {
    const freshProfile = this.storage.getProfileById(profileId);
    if (!freshProfile) return;

    this.selectedProfile = freshProfile;
    const btnHello = document.getElementById('btn-win-hello');
    const statusMsg = document.getElementById('login-status-msg');
    const passInput = document.getElementById('input-login-pass');
    const forgetBtn = document.getElementById('btn-forget-delete-profile');

    clearInterval(this.lockCountdownTimer);
    statusMsg.textContent = '';
    passInput.value = '';

    btnHello.style.display = (freshProfile.useDpapi && this.session.isDpapiAvailable()) ? 'inline-flex' : 'none';
    if (forgetBtn) {
      forgetBtn.style.display = freshProfile.failedAttempts > 0 ? 'inline-flex' : 'none';
    }

    if (freshProfile.lockUntil > Date.now()) {
      this.startLockCountdown(freshProfile.lockUntil);
    }
  }

  startLockCountdown(lockUntil) {
    const statusMsg = document.getElementById('login-status-msg');
    clearInterval(this.lockCountdownTimer);

    const update = () => {
      const left = Math.ceil((lockUntil - Date.now()) / 1000);
      if (left <= 0) {
        clearInterval(this.lockCountdownTimer);
        this.lockCountdownTimer = null;
        statusMsg.textContent = '';
        return;
      }
      statusMsg.textContent = this.i18n.t('lock_retry_seconds').replace('{n}', left);
    };

    update();
    this.lockCountdownTimer = setInterval(update, 1000);
  }

  bindWelcomeEvents() {
    const passInput = document.getElementById('input-login-pass');
    const statusMsg = document.getElementById('login-status-msg');

    const clearErrorOnInput = () => {
      if (!this.lockCountdownTimer) {
        statusMsg.textContent = '';
      }
    };
    passInput.addEventListener('focus', clearErrorOnInput);
    passInput.addEventListener('input', clearErrorOnInput);

    document.getElementById('form-login').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!this.selectedProfile) {
        this.ui.showToast(this.i18n.t('err_select_profile'));
        return;
      }

      const password = passInput.value;

      try {
        const key = this.storage.unlockProfile(this.selectedProfile.id, password);
        passInput.value = '';
        statusMsg.textContent = '';
        this.enterVault(
          this.selectedProfile.id,
          this.selectedProfile.name,
          key,
          this.selectedProfile.useDpapi
        );
      } catch (err) {
        passInput.value = '';
        const forgetBtn = document.getElementById('btn-forget-delete-profile');
        if (forgetBtn) forgetBtn.style.display = 'inline-flex';

        if (err.code === 'PROFILE_LOCKED') {
          this.startLockCountdown(err.lockUntil);
        } else if (err.code === 'INVALID_PASSWORD') {
          const updated = this.storage.getProfileById(this.selectedProfile.id);
          if (updated && updated.lockUntil > Date.now()) {
            this.startLockCountdown(updated.lockUntil);
          } else {
            const leftAttempts = Math.max(0, 3 - (err.attempts || 1));
            statusMsg.textContent = leftAttempts === 1
              ? this.i18n.t('err_wrong_pass_once')
              : this.i18n.t('err_wrong_pass_left').replace('{n}', leftAttempts);
          }

        } else {
          statusMsg.textContent = this.session.storageError(err);
        }
      }
    });

    const forgetBtn = document.getElementById('btn-forget-delete-profile');
    let forgetConfirmTimer = null;

    forgetBtn?.addEventListener('click', () => {
      if (!this.selectedProfile) return;

      if (!forgetBtn.dataset.armed) {
        forgetBtn.dataset.armed = '1';
        forgetBtn.style.background = 'rgba(239, 68, 68, 0.25)';
        forgetBtn.textContent = this.i18n.t('confirm_delete_forgotten').replace('{name}', this.selectedProfile.name);

        clearTimeout(forgetConfirmTimer);
        forgetConfirmTimer = setTimeout(() => {
          delete forgetBtn.dataset.armed;
          forgetBtn.style.background = '';
          forgetBtn.textContent = this.i18n.t('btn_delete_forgotten');
        }, 4000);
        return;
      }

      clearTimeout(forgetConfirmTimer);
      delete forgetBtn.dataset.armed;
      forgetBtn.style.background = '';
      forgetBtn.textContent = this.i18n.t('btn_delete_forgotten');

      const idToDelete = this.selectedProfile.id;
      clearInterval(this.lockCountdownTimer);
      this.session.removeDpapiSecret(idToDelete);
      this.storage.deleteProfile(idToDelete);
      this.refreshProfilesList();
    });

    document.getElementById('btn-win-hello').addEventListener('click', async () => {
      if (!this.selectedProfile) return;
      const savedPass = await this.session.loadDpapiSecret(this.selectedProfile.id);
      if (!savedPass) {
        this.ui.showToast(this.i18n.t('err_dpapi_failed'));
        return;
      }
      try {
        const key = this.storage.unlockProfile(this.selectedProfile.id, savedPass);
        this.enterVault(this.selectedProfile.id, this.selectedProfile.name, key, true);
      } catch (err) {
        this.ui.showToast(err.message);
      }
    });

    document.getElementById('btn-go-new-profile').addEventListener('click', () => {
      document.getElementById('form-new-profile').reset();
      const dpapiRow = document.getElementById('dpapi-option-row');
      dpapiRow.style.display = this.session.isDpapiAvailable() ? 'flex' : 'none';
      this.ui.showSection('new-profile');
    });

    document.getElementById('btn-import-profile').addEventListener('click', () => this.startImportFlow());

    document.getElementById('btn-open-terms').addEventListener('click', () => {
      this.popups.openTerms();
    });
  }

  startImportFlow() {
    this.pickFile({ accept: '.cpk,.json' }, async (filePath) => {
      try {
        const { profileName } = this.storage.peekImportFile(filePath);
        const isNameTaken = this.storage.listProfiles().some(
          (p) => p.name.toLowerCase() === profileName.toLowerCase()
        );

        const modalRes = await this.ui.askPassword('verify_import', {
          isImport: true,
          showNameInput: isNameTaken,
          defaultName: isNameTaken ? this.storage.suggestProfileName(profileName) : profileName,
          showDpapiCheckbox: this.session.isDpapiAvailable()
        });

        if (!modalRes || !modalRes.password) return;

        const imported = this.storage.importProfile(filePath, modalRes.password, {
          customName: isNameTaken ? modalRes.customName : profileName,
          useDpapi: modalRes.useDpapi
        });

        if (modalRes.useDpapi) {
          await this.session.saveDpapiSecret(imported.id, imported.password);
        }

        this.refreshProfilesList(imported.id);
        this.enterVault(imported.id, imported.name, imported.key, imported.useDpapi);
        this.ui.showToast(this.i18n.t('toast_profile_imported'));
      } catch (err) {
        this.popups.openError(`${this.i18n.t('err_import_prefix')}: ${this.session.storageError(err)}`);
      }
    });
  }

  enterVault(profileId, profileName, key, useDpapi = false) {
    this.session.startSession(profileId, profileName, key, useDpapi);
    document.getElementById('vault-profile-title').textContent = profileName;
    document.getElementById('vault-profile-title').title = profileName;
    this.reloadVaultEntries();
    this.ui.showSection('vault');
  }

  reloadVaultEntries() {
    if (!this.session.activeProfileId) return;
    this.cachedEntries = this.storage.getEntries(
      this.session.activeProfileId,
      this.session.activeKey
    );
    this.renderFilteredEntries();
  }

  renderFilteredEntries() {
    const query = document.getElementById('input-search').value.trim().toLowerCase();
    const filtered = query
      ? this.cachedEntries.filter((item) => item.service.toLowerCase().includes(query))
      : this.cachedEntries;

    const emptyKey = query ? 'empty_search' : 'empty_vault';

    this.ui.renderEntries(filtered, {
      'copy-login': async (entry) => {
        if (!(await this.session.ensureAuthorized())) return;
        this.session.copySecret(entry.login, this.i18n.t('toast_login_copied'));
      },
      'copy-pass': async (entry) => {
        if (!(await this.session.ensureAuthorized())) return;
        this.session.copySecret(entry.password, this.i18n.t('toast_pass_copied'));
      },
      'reveal': async (entry, card) => {
        if (!(await this.session.ensureAuthorized())) return;
        this.ui.showCardCredentials(card, entry.login, entry.password);
      },
      'note': async (entry) => {
        if (!(await this.session.ensureAuthorized())) return;
        this.popups.openNote(entry.service, entry.note);
      },
      'edit': async (entry) => {
        if (!(await this.session.ensureAuthorized())) return;
        this.openEntryForm(entry);
      },
      'up': async (entry) => {
        if (!(await this.session.ensureAuthorized())) return;
        this.moveEntry(entry.id, -1);
      },
      'down': async (entry) => {
        if (!(await this.session.ensureAuthorized())) return;
        this.moveEntry(entry.id, 1);
      },
      'delete': async (entry) => {
        if (!(await this.session.ensureAuthorized(true, 'verify_delete_entry'))) return;
        this.storage.softDeleteEntry(this.session.activeProfileId, entry.id);
        this.reloadVaultEntries();
        this.ui.showToast(this.i18n.t('toast_moved_trash'));
      }
    }, emptyKey, { showMove: !query });
  }

  moveEntry(entryId, direction) {
    const ids = this.cachedEntries.map((e) => e.id);
    const idx = ids.indexOf(entryId);
    const targetIdx = idx + direction;
    if (idx === -1 || targetIdx < 0 || targetIdx >= ids.length) return;

    [ids[idx], ids[targetIdx]] = [ids[targetIdx], ids[idx]];
    this.storage.updateOrder(this.session.activeProfileId, ids);
    this.reloadVaultEntries();
  }

  bindVaultEvents() {
    const searchInput = document.getElementById('input-search');
    const clearSearchBtn = document.getElementById('btn-clear-search');

    searchInput.addEventListener('input', () => {
      clearSearchBtn.classList.toggle('is-visible', searchInput.value.length > 0);
      this.renderFilteredEntries();
    });

    clearSearchBtn.addEventListener('click', () => {
      searchInput.value = '';
      clearSearchBtn.classList.remove('is-visible');
      searchInput.focus();
      this.renderFilteredEntries();
    });

    document.getElementById('btn-add-entry').addEventListener('click', async () => {
      if (!(await this.session.ensureAuthorized())) return;
      this.openEntryForm(null);
    });

    document.getElementById('btn-logout').addEventListener('click', () => {
      this.logout();
    });

    document.getElementById('act-open-trash').addEventListener('click', async () => {
      if (!(await this.session.ensureAuthorized())) return;
      this.openTrashSection();
    });

    document.getElementById('act-export-profile').addEventListener('click', async () => {
      if (!this.session.activeProfileId) return;

      // Export re-derives the export key from the master password, so the
      // plaintext password must be requested (ensureAuthorized is not enough).
      // The modal keeps the idle timer paused via ui.onModalOpen/onModalClose.
      const pass = await this.ui.askPassword('verify_export');
      if (!pass) return;

      // A session could have expired while the modal was open.
      if (!this.session.activeProfileId) {
        this.ui.showToast(this.i18n.t('toast_auto_logout'), 3000);
        return;
      }
      this.session.touch();

      const safeName = this.session.activeProfileName.replace(/[^a-zA-Zа-яА-Я0-9_-]/g, '_') || 'profile';
      this.pickFile({ saveAs: `${safeName}.cpk`, accept: '.cpk', pauseIdleWhileOpen: true }, (targetPath) => {
        try {
          this.storage.exportProfile(this.session.activeProfileId, pass, targetPath);
          this.session.touch();
          this.ui.showToast(this.i18n.t('toast_profile_exported'));
        } catch (err) {
          this.popups.openError(`${this.i18n.t('err_export_prefix')}: ${this.session.storageError(err)}`);
        }
      });
    });

    document.getElementById('act-change-pass').addEventListener('click', async () => {
      if (!(await this.session.ensureAuthorized())) return;
      document.getElementById('form-change-pass').reset();
      this.ui.showSection('change-password');
    });

    document.getElementById('act-delete-profile').addEventListener('click', async () => {
      const pass = await this.ui.askPassword('verify_delete_profile');
      if (!pass) return;

      try {
        const checkKey = this.storage.unlockProfile(this.session.activeProfileId, pass);
        this.crypto.wipeKey(checkKey);

        const idToDelete = this.session.activeProfileId;
        this.session.endSession();
        this.session.removeDpapiSecret(idToDelete);
        this.storage.deleteProfile(idToDelete);

        this.ui.showSection('welcome');
        this.refreshProfilesList();
      } catch (err) {
        this.ui.showToast(this.session.storageError(err));
      }
    });
  }

  openTrashSection() {
    const items = this.storage.getTrashEntries(
      this.session.activeProfileId,
      this.session.activeKey
    ).map((item) => ({
      ...item,
      deletedInfo: this.i18n.t('trash_days_left')
    }));

    this.ui.renderTrash(items, {
      restore: (item) => {
        this.storage.restoreEntry(this.session.activeProfileId, item.id);
        this.reloadVaultEntries();
        this.openTrashSection();
        this.ui.showToast(this.i18n.t('toast_restored'));
      },
      purge: async (item) => {
        if (!(await this.session.ensureAuthorized(true, 'verify_delete_entry'))) return;
        this.storage.purgeEntry(this.session.activeProfileId, item.id);
        this.openTrashSection();
        this.ui.showToast(this.i18n.t('toast_purged'));
      }
    });

    this.ui.showSection('trash');
  }

  openEntryForm(entry = null) {
    this.editingEntryId = entry ? entry.id : null;
    const titleEl = document.getElementById('entry-form-title');
    titleEl.textContent = this.i18n.t(entry ? 'entry_edit_title' : 'entry_add_title');

    document.getElementById('input-entry-service').value = entry ? entry.service : '';
    document.getElementById('input-entry-login').value = entry ? entry.login : '';
    document.getElementById('input-entry-pass').value = entry ? entry.password : '';
    document.getElementById('input-entry-note').value = entry ? entry.note : '';

    // Полное восстановление состояния ссылок и поля — форма не должна
    // помнить ничего с прошлого открытия.
    const passLinks = document.getElementById('pass-links');
    if (passLinks) passLinks.style.display = entry ? 'none' : 'flex';

    const clearLink = document.querySelector('[data-action="clear-pass"]');
    clearLink?.classList.remove('is-visible');

    const passInput = document.getElementById('input-entry-pass');
    passInput.type = 'password'; // генерация могла оставить поле раскрытым
    const eyeBtn = document.querySelector('[data-toggle-pass="input-entry-pass"]');
    if (eyeBtn) eyeBtn.style.opacity = '0.6';

    this.ui.showSection('entry-form');
  }

  bindEntryFormEvents() {
    const passInput = document.getElementById('input-entry-pass');
    const clearLink = document.querySelector('[data-action="clear-pass"]');
    const eyeBtn = document.querySelector('[data-toggle-pass="input-entry-pass"]');

    document.addEventListener('click', (e) => {
      const gen = e.target.closest('[data-action="generate-pass"]');
      if (gen) {
        passInput.value = this.crypto.generatePassword();
        passInput.type = 'text'; // поле раскрывается, как договаривались
        if (eyeBtn) eyeBtn.style.opacity = '1'; // глазик в состояние «показано»
        clearLink?.classList.add('is-visible');
        return;
      }

      if (e.target.closest('[data-action="clear-pass"]')) {
        passInput.value = '';
        passInput.focus();
        clearLink?.classList.remove('is-visible');
      }
    });

    passInput.addEventListener('input', () => {
      clearLink?.classList.toggle('is-visible', passInput.value.length > 0);
    });

    document.getElementById('form-entry').addEventListener('submit', (e) => {
      e.preventDefault();
      const data = {
        service: document.getElementById('input-entry-service').value.trim(),
        login: document.getElementById('input-entry-login').value.trim(),
        password: document.getElementById('input-entry-pass').value,
        note: document.getElementById('input-entry-note').value
      };

      if (this.editingEntryId) {
        this.storage.updateEntry(
          this.session.activeProfileId,
          this.session.activeKey,
          this.editingEntryId,
          data
        );
      } else {
        this.storage.addEntry(
          this.session.activeProfileId,
          this.session.activeKey,
          data
        );
      }

      this.session.touch();
      this.reloadVaultEntries();
      this.ui.showToast(this.i18n.t('toast_entry_saved'));
      this.ui.showSection('vault');
    });
  }

  bindChangePassEvents() {
    document.getElementById('form-change-pass').addEventListener('submit', async (e) => {
      e.preventDefault();
      const oldPass = document.getElementById('input-old-pass').value;
      const newPass1 = document.getElementById('input-new-pass').value;
      const newPass2 = document.getElementById('input-new-pass2').value;

      if (newPass1 !== newPass2) {
        this.ui.showToast(this.i18n.t('err_pass_mismatch'));
        return;
      }

      try {
        const newKey = this.storage.changeMasterPassword(
          this.session.activeProfileId,
          oldPass,
          newPass1
        );

        this.crypto.wipeKey(this.session.activeKey);
        this.session.activeKey = newKey;
        if (this.selectedProfile?.useDpapi) {
          await this.session.saveDpapiSecret(this.session.activeProfileId, newPass1);
        }

        this.session.touch();
        e.target.reset();
        this.ui.showToast(this.i18n.t('toast_pass_changed'));
        this.ui.showSection('vault');
      } catch (err) {
        this.ui.showToast(this.session.storageError(err));
      }
    });
  }

  pickFile({ saveAs = null, accept = '', pauseIdleWhileOpen = false }, callback) {
    const input = document.createElement('input');
    input.type = 'file';
    if (accept) input.accept = accept;
    if (saveAs) input.setAttribute('nwsaveas', saveAs);

    // The native dialog can stay on screen longer than the idle timeout. Pause
    // the idle logout while it is open (with a safety cap, because a cancelled
    // dialog never fires "change") and resume once a file is chosen.
    if (pauseIdleWhileOpen) {
      this.session.pauseIdle(this.session.IDLE_LOGOUT_MS * 2);
    }

    input.addEventListener('change', () => {
      if (pauseIdleWhileOpen) this.session.resumeIdle();
      const file = input.files && input.files.item(0);
      if (file && file.path) {
        callback(file.path);
      }
    });
    input.click();
  }

  initStartScreen() {
    const dpapiRow = document.getElementById('dpapi-option-row');
    dpapiRow.style.display = this.session.isDpapiAvailable() ? 'flex' : 'none';
    this.refreshProfilesList();
  }

  bindNewProfileEvents() {
    document.getElementById('form-new-profile').addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('input-new-profile-name').value.trim();
      const pass1 = document.getElementById('input-new-profile-pass').value;
      const pass2 = document.getElementById('input-new-profile-pass2').value;
      const useDpapi = document.getElementById('check-use-dpapi').checked;

      if (!name) {
        this.ui.showToast(this.i18n.t('err_name_empty'));
        return;
      }

      if (pass1 !== pass2) {
        this.ui.showToast(this.i18n.t('err_pass_mismatch'));
        return;
      }

      const exists = this.storage.listProfiles().some(
        (p) => p.name.toLowerCase() === name.toLowerCase()
      );
      if (exists) {
        this.ui.showToast(this.i18n.t('err_name_taken'));
        return;
      }

      try {
        const { id, key } = this.storage.createProfile(name, pass1, useDpapi);
        if (useDpapi) {
          await this.session.saveDpapiSecret(id, pass1);
        }
        e.target.reset();
        this.ui.showToast(this.i18n.t('toast_profile_created'));
        this.enterVault(id, name, key, useDpapi);
      } catch (err) {
        this.popups.openError(err.message);
      }
    });

    document.getElementById('btn-import-profile-new')?.addEventListener('click', () => this.startImportFlow());
  }
}

const app = new App();