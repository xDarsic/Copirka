import translations from '../locales/translations.mjs';
import EULAcontroller from './EULAcontroller.js';

class I18n {
  constructor() {
    this.dictionaries = translations;

    this.languages = [
      { code: 'ru', label: 'Русский' },
      { code: 'en', label: 'English' },
      { code: 'zh', label: '中文' },
      { code: 'es', label: 'Español' },
      { code: 'hi', label: 'हिन्दी' },
      { code: 'ar', label: 'العربية' },
      { code: 'pt', label: 'Português' },
      { code: 'de', label: 'Deutsch' },
      { code: 'fr', label: 'Français' },
      { code: 'ja', label: '日本語' }
    ];

    this.currentLang = this.detectInitialLanguage();
    this.initElements();
    this.renderLanguageMenu();
    this.apply();
  }

  detectInitialLanguage() {
    const saved = localStorage.getItem('copirka_lang');
    if (saved && this.dictionaries[saved]) {
      return saved;
    }

    const sysCode = (navigator.language || 'en').slice(0, 2).toLowerCase();
    const initial = this.dictionaries[sysCode] ? sysCode : 'en';
    localStorage.setItem('copirka_lang', initial);
    return initial;
  }

  initElements() {
    this.btnLang = document.getElementById('btn-lang');
    this.menuLang = document.getElementById('menu-lang');
  }

  renderLanguageMenu() {
    if (!this.menuLang) return;
    this.menuLang.innerHTML = '';

    this.languages.forEach((lang) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'dropdown__item';
      const isCurrent = lang.code === this.currentLang;
      item.textContent = isCurrent ? `✓ ${lang.label}` : lang.label;

      item.addEventListener('click', () => {
        this.setLanguage(lang.code);
        this.menuLang.classList.remove('is-open');
      });

      this.menuLang.appendChild(item);
    });
  }

  setLanguage(lang) {
    if (!this.dictionaries[lang]) return;
    this.currentLang = lang;
    localStorage.setItem('copirka_lang', lang);
    this.renderLanguageMenu();
    this.apply();
    document.documentElement.lang = lang;

    if (this.onLanguageChanged) this.onLanguageChanged();
  }

  t(key) {
    if (key === 'terms_full_text') {
      return new EULAcontroller(this.currentLang).getEULA();
    }
    return this.dictionaries[this.currentLang]?.[key] || this.dictionaries.en?.[key] || key;
  }

  apply() {
    document.documentElement.lang = this.currentLang;

    if (this.btnLang) {
      this.btnLang.textContent = `${this.currentLang.toUpperCase()} ▾`;
    }

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = this.t(el.dataset.i18n);
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.placeholder = this.t(el.dataset.i18nPlaceholder);
    });

    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      el.title = this.t(el.dataset.i18nTitle);
    });
  }

}

export default I18n;
