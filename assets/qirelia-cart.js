/**
 * <qirelia-cart> — Quantity stepper and line removal via bundled Section Rendering API.
 */
(() => {
  class QireliaCartController extends HTMLElement {
    connectedCallback() {
      this.isBusy = false;
      this.addEventListener('click', (e) => {
        if (this.isBusy) return;
        const dec = e.target.closest('[data-qty-dec]');
        const inc = e.target.closest('[data-qty-inc]');
        const rem = e.target.closest('[data-qty-remove]');

        if (dec) {
          this.updateLine(dec.dataset.lineKey, Math.max(0, Number(dec.dataset.qty) - 1));
        } else if (inc) {
          this.updateLine(inc.dataset.lineKey, Number(inc.dataset.qty) + 1);
        } else if (rem) {
          this.updateLine(rem.dataset.lineKey, 0);
        }
      });
    }

    async updateLine(key, quantity) {
      if (!key || !window.QireliaCartStore) return;
      this.isBusy = true;
      this.setAttribute('aria-busy', 'true');

      const cartSectionId = this.dataset.cartPage !== undefined ? this.dataset.sectionId : null;

      try {
        const result = await window.QireliaCartStore.changeLine(key, quantity, { cartSectionId });
        if (cartSectionId && result.sections?.[cartSectionId]) {
          const doc = new DOMParser().parseFromString(result.sections[cartSectionId], 'text/html');
          const nextRoot = doc.querySelector('qirelia-cart');
          if (nextRoot) this.innerHTML = nextRoot.innerHTML;
        }
      } catch {
        window.location.reload();
      } finally {
        this.isBusy = false;
        this.removeAttribute('aria-busy');
      }
    }
  }

  if (!customElements.get('qirelia-cart')) {
    customElements.define('qirelia-cart', QireliaCartController);
  }
})();
