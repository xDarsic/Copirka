class WindowController {
  constructor() {
    this.win = nw.Window.get();
    this.initElements();
    this.bindEvents();
    this.bindLinks();
  }

  initElements() {
    this.btnMinimize = document.getElementById('btn-minimize');
    this.btnClose = document.getElementById('btn-close');
  }

  bindEvents() {
    if (this.btnMinimize) {
      this.btnMinimize.addEventListener('click', () => this.win.minimize());
    }

    if (this.btnClose) {
      this.btnClose.addEventListener('click', () => this.win.close());
    }
  }

  bindLinks() {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href^="http"]');
      if (!link) return;

      const url = link.href;

      if (url.startsWith('https://')) {
        e.preventDefault();
        nw.Shell.openExternal(url);
      }
    });
  }
}

export default WindowController;
