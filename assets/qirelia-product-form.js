/**
 * <qirelia-product-form> — Format selector radiogroup + bundled Section Rendering API Add to Bag.
 */
(() => {
  class QireliaProductForm extends HTMLElement {
    connectedCallback() {
      this.form = this.querySelector('form[action*="/cart/add"]');
      this.variantInput = this.querySelector('input[name="id"]');
      this.submitBtn = this.querySelector('[data-add-to-bag]');
      this.submitText = this.querySelector('[data-add-to-bag-label]');
      this.errorEl = this.querySelector('[data-form-error]');
      this.options = [...this.querySelectorAll('[data-variant-option]')];
      this.variants = this.parseVariants();

      this.options.forEach((btn, idx) => {
        btn.addEventListener('click', () => this.selectVariant(btn));
        btn.addEventListener('keydown', (e) => this.onOptionKeydown(e, idx));
      });

      if (this.form) {
        this.form.addEventListener('submit', (e) => this.onSubmit(e));
      }
    }

    parseVariants() {
      const jsonEl = this.querySelector('[data-variants-json]');
      if (!jsonEl) return [];
      try {
        return JSON.parse(jsonEl.textContent);
      } catch {
        return [];
      }
    }

    onOptionKeydown(e, idx) {
      if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
      e.preventDefault();
      const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
      const enabled = this.options.filter((o) => !o.disabled);
      if (enabled.length === 0) return;
      const curPos = enabled.indexOf(this.options[idx]);
      const next = enabled[(curPos + dir + enabled.length) % enabled.length];
      next.focus();
      this.selectVariant(next);
    }

    selectVariant(btn) {
      const id = Number(btn.dataset.variantId);
      const variant = this.variants.find((v) => v.id === id);
      if (!variant) return;

      this.options.forEach((el) => {
        const active = el === btn;
        el.classList.toggle('is-selected', active);
        el.setAttribute('aria-checked', String(active));
      });

      if (this.variantInput) this.variantInput.value = String(variant.id);

      const priceDisplay = document.querySelector('[data-pdp-price]');
      if (priceDisplay && btn.dataset.variantPrice) {
        priceDisplay.textContent = btn.dataset.variantPrice;
      }

      if (this.submitBtn && this.submitText) {
        this.submitBtn.disabled = !variant.available;
        this.submitText.textContent = variant.available
          ? btn.dataset.ctaLabel || `${this.dataset.addLabel} — ${btn.dataset.variantShortPrice}`
          : this.dataset.soldOutLabel;
      }

      const url = new URL(window.location.href);
      url.searchParams.set('variant', String(variant.id));
      window.history.replaceState({}, '', url.toString());
    }

    async onSubmit(e) {
      e.preventDefault();
      if (!this.form || !this.submitBtn) return;

      if (this.errorEl) {
        this.errorEl.hidden = true;
        this.errorEl.textContent = '';
      }

      const prevLabel = this.submitText?.textContent ?? '';
      this.submitBtn.disabled = true;

      try {
        const formData = new FormData(this.form);
        if (window.QireliaCartStore) {
          await window.QireliaCartStore.addItem(formData, { openDrawer: true });
        } else {
          this.form.submit();
          return;
        }

        if (this.submitText && this.dataset.addedLabel) {
          this.submitText.textContent = this.dataset.addedLabel;
          window.setTimeout(() => {
            if (this.submitText) this.submitText.textContent = prevLabel;
          }, 1600);
        }
      } catch (err) {
        if (this.errorEl) {
          this.errorEl.textContent = err.message || this.dataset.errorLabel;
          this.errorEl.hidden = false;
        }
      } finally {
        this.submitBtn.disabled = false;
      }
    }
  }

  if (!customElements.get('qirelia-product-form')) {
    customElements.define('qirelia-product-form', QireliaProductForm);
  }
})();
