class UIController {
  constructor(i18n) {
    this.i18n = i18n;
    this.toastTimer = null;
    // Optional hooks fired when the verification modal opens/closes. Used by
    // the app to pause the idle auto-logout while a blocking modal is shown.
    this.onModalOpen = null;
    this.onModalClose = null;
    this.initNavigation();
    this.initDropdowns();
    this.initPasswordToggles();
    this.initAutoHideReveals();
  }

  showSection(sectionId) {
    document.querySelectorAll('main > section').forEach((sec) => {
      sec.classList.toggle('active-section', sec.id === sectionId);
    });
    this.closeAllDropdowns();
  }

  initNavigation() {
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.showSection(btn.dataset.nav);
      });
    });
  }

  initPasswordToggles() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-toggle-pass]');
      if (!btn) return;
      const input = document.getElementById(btn.dataset.togglePass);
      if (!input) return;

      const isHidden = input.type === 'password';
      input.type = isHidden ? 'text' : 'password';
      btn.style.opacity = isHidden ? '1' : '0.6';
    });
  }

  initDropdowns() {
    document.addEventListener('click', (e) => {
      const toggleBtn = e.target.closest('[data-dropdown-toggle]');
      if (toggleBtn) {
        e.stopPropagation();
        const menu = toggleBtn.nextElementSibling;
        const wasOpen = menu.classList.contains('is-open');
        this.closeAllDropdowns();
        if (!wasOpen) menu.classList.add('is-open');
        return;
      }

      if (!e.target.closest('.dropdown__menu')) {
        this.closeAllDropdowns();
      }
    });

    const vaultMenuBtn = document.getElementById('btn-vault-menu');
    if (vaultMenuBtn) {
      vaultMenuBtn.dataset.dropdownToggle = 'true';
    }
  }

  closeAllDropdowns() {
    document.querySelectorAll('.dropdown__menu.is-open').forEach((menu) => {
      menu.classList.remove('is-open');
    });
  }

  showToast(text, duration = 2000) {
    const toast = document.getElementById('toast');
    if (!toast) return;

    toast.textContent = text;
    toast.classList.add('is-visible');

    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, duration);
  }

  renderProfilePills(profiles, activeId, onSelect) {
    const container = document.getElementById('profile-pills');
    if (!container) return;
    container.innerHTML = '';

    profiles.forEach((profile) => {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'profile-pill' + (profile.id === activeId ? ' is-active' : '');
      pill.textContent = profile.name;
      pill.title = profile.name;

      pill.addEventListener('click', () => {
        container.querySelectorAll('.profile-pill').forEach((p) => p.classList.remove('is-active'));
        pill.classList.add('is-active');
        onSelect(profile);
      });

      container.appendChild(pill);
    });
  }

  askPassword(customDescKey = 'verify_desc', options = {}) {
    return new Promise((resolve) => {
      const {
        showNameInput = false,
        defaultName = '',
        showDpapiCheckbox = false
      } = options;

      const modal = document.getElementById('modal-verify');
      const desc = document.getElementById('modal-verify-desc');
      const input = document.getElementById('input-verify-pass');
      const nameGroup = document.getElementById('modal-import-name-group');
      const nameInput = document.getElementById('input-modal-profile-name');
      const dpapiRow = document.getElementById('modal-import-dpapi-row');
      const dpapiCheck = document.getElementById('check-modal-dpapi');
      const btnOk = document.getElementById('btn-verify-ok');
      const btnCancel = document.getElementById('btn-verify-cancel');

      desc.textContent = this.i18n.t(customDescKey);
      input.value = '';
      input.type = 'password';

      nameGroup.style.display = showNameInput ? 'flex' : 'none';
      nameInput.value = defaultName;

      dpapiRow.style.display = showDpapiCheckbox ? 'flex' : 'none';
      dpapiCheck.checked = false;

      modal.classList.add('is-open');
      if (showNameInput) {
        nameInput.focus();
      } else {
        input.focus();
      }

      if (this.onModalOpen) this.onModalOpen();

      const cleanup = (result) => {
        if (this.onModalClose) this.onModalClose();
        modal.classList.remove('is-open');
        nameGroup.style.display = 'none';
        dpapiRow.style.display = 'none';
        btnOk.removeEventListener('click', onConfirm);
        btnCancel.removeEventListener('click', onCancel);
        input.removeEventListener('keydown', onKey);
        nameInput.removeEventListener('keydown', onKey);
        resolve(result);
      };

      const onConfirm = () => {
        if (!options.isImport) {
          cleanup(input.value);
          return;
        }
        cleanup({
          password: input.value,
          customName: nameInput.value.trim(),
          useDpapi: dpapiCheck.checked
        });
      };

      const onCancel = () => cleanup(null);
      const onKey = (e) => {
        if (e.key === 'Enter') onConfirm();
        if (e.key === 'Escape') onCancel();
      };

      btnOk.addEventListener('click', onConfirm);
      btnCancel.addEventListener('click', onCancel);
      input.addEventListener('keydown', onKey);
      nameInput.addEventListener('keydown', onKey);
    });
  }

  renderEntries(entries, handlers, emptyKey = 'empty_vault', options = {}) {
    const list = document.getElementById('vault-list');
    const showMove = options.showMove !== false;
    list.innerHTML = '';

    if (entries.length === 0) {
      list.innerHTML = `<div class="empty-state">${this.i18n.t(emptyKey)}</div>`;
      return;
    }

    entries.forEach((entry, index) => {
      const card = document.createElement('div');
      card.className = 'entry-card';

      const noteBtnHtml = entry.hasNote
        ? `<button class="sub-btn sub-btn--icon" data-action="note" title="${this.i18n.t('tip_open_note')}">📑</button>`
        : '';

      card.innerHTML = `
        <div class="entry-card__top">
          <div class="entry-card__name" title="${this.escapeHtml(entry.service)}">${this.escapeHtml(entry.service)}</div>
          <div class="entry-card__tools">
            ${noteBtnHtml}
            <div class="dropdown">
              <button class="sub-btn sub-btn--icon" data-dropdown-toggle="true">⋮</button>
              <div class="dropdown__menu">
                <button class="dropdown__item" data-action="reveal">${this.i18n.t('act_reveal')}</button>
                <button class="dropdown__item" data-action="edit">${this.i18n.t('act_edit')}</button>
                ${showMove && index > 0 ? `<button class="dropdown__item" data-action="up">${this.i18n.t('act_move_up')}</button>` : ''}
                ${showMove && index < entries.length - 1 ? `<button class="dropdown__item" data-action="down">${this.i18n.t('act_move_down')}</button>` : ''}
                <button class="dropdown__item dropdown__item--danger" data-action="delete">${this.i18n.t('act_delete')}</button>
              </div>
            </div>
          </div>
        </div>
        <div class="entry-card__reveal"></div>
        <div class="entry-card__actions">
          <button class="btn btn--secondary" data-action="copy-login">${this.i18n.t('btn_copy_login')}</button>
          <button class="btn btn--secondary" data-action="copy-pass">${this.i18n.t('btn_copy_pass')}</button>
        </div>
      `;

      card.addEventListener('click', (e) => {
        const actionEl = e.target.closest('[data-action]');
        if (!actionEl) return;
        const action = actionEl.dataset.action;
        this.closeAllDropdowns();
        if (handlers[action]) {
          handlers[action](entry, card);
        }
      });

      list.appendChild(card);
    });
  }

  initAutoHideReveals() {
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-action="reveal"]')) return;

      const openBox = document.querySelector('.entry-card__reveal.is-visible');
      if (!openBox) return;

      const openCard = openBox.closest('.entry-card');
      const clickedCard = e.target.closest('.entry-card');
      const hasOpenMenu = document.querySelector('.dropdown__menu.is-open');

      if (clickedCard !== openCard || hasOpenMenu) {
        this.hideAllReveals();
      }
    });
  }

  hideAllReveals() {
    document.querySelectorAll('.entry-card__reveal.is-visible').forEach((box) => {
      box.classList.remove('is-visible');
      box.innerHTML = '';
    });
  }

  showCardCredentials(card, login, password) {
    this.hideAllReveals();
    const box = card.querySelector('.entry-card__reveal');
    if (!box) return;

    box.innerHTML = `
      <div class="entry-card__reveal-row">
        <span class="entry-card__reveal-label">${this.i18n.t('label_login')}:</span>
        <span class="entry-card__reveal-val" title="${this.escapeHtml(login)}">${this.escapeHtml(login)}</span>
      </div>
      <div class="entry-card__reveal-row">
        <span class="entry-card__reveal-label">${this.i18n.t('label_password')}:</span>
        <span class="entry-card__reveal-val" title="${this.escapeHtml(password)}">${this.escapeHtml(password)}</span>
      </div>
    `;
    box.classList.add('is-visible');
  }

  renderTrash(items, handlers) {
    const list = document.getElementById('trash-list');
    list.innerHTML = '';

    if (items.length === 0) {
      list.innerHTML = `<div class="empty-state">${this.i18n.t('empty_trash')}</div>`;
      return;
    }

    items.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'trash-card';
      row.innerHTML = `
        <div class="trash-card__info">
          <div class="entry-card__name" title="${this.escapeHtml(item.service)}">${this.escapeHtml(item.service)}</div>
          <div class="trash-card__meta">${this.escapeHtml(item.deletedInfo || '')}</div>
        </div>
        <div style="display: flex; gap: 4px; flex-shrink: 0;">
          <button class="sub-btn" data-action="restore">${this.i18n.t('act_restore')}</button>
          <button class="sub-btn sub-btn--icon" data-action="purge" title="${this.i18n.t('act_purge')}">✕</button>
        </div>
      `;

      row.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        if (handlers[btn.dataset.action]) {
          handlers[btn.dataset.action](item);
        }
      });

      list.appendChild(row);
    });
  }

  escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }
}

export default UIController;