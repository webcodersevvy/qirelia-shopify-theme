/**
 * <qirelia-mega-menu> — Interactive collection preview switcher inside the Fragrances Mega Drawer.
 * Hover/focus previews on Desktop (>= 1200px); first tap previews, second tap navigates on touch devices.
 */
(() => {
  const DESKTOP_MQ = window.matchMedia('(min-width: 1200px)');

  class QireliaMegaMenu extends HTMLElement {
    connectedCallback() {
      this.rows = [...this.querySelectorAll('[data-mega-row]')];
      this.covers = [...this.querySelectorAll('[data-mega-cover]')];
      this.captions = [...this.querySelectorAll('[data-mega-caption]')];

      this.rows.forEach((row) => {
        const key = row.dataset.megaRow;
        row.addEventListener('mouseenter', () => this.activate(key));
        row.addEventListener('focus', () => this.activate(key));
        row.addEventListener('click', (e) => {
          if (!DESKTOP_MQ.matches && !row.classList.contains('is-active')) {
            e.preventDefault();
            this.activate(key);
          }
        });
      });
    }

    activate(key) {
      this.rows.forEach((r) => r.classList.toggle('is-active', r.dataset.megaRow === key));
      this.covers.forEach((c) => c.classList.toggle('is-active', c.dataset.megaCover === key));
      this.captions.forEach((p) => p.classList.toggle('is-active', p.dataset.megaCaption === key));
    }
  }

  if (!customElements.get('qirelia-mega-menu')) {
    customElements.define('qirelia-mega-menu', QireliaMegaMenu);
  }
})();
