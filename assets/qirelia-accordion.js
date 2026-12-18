/**
 * <qirelia-accordion> — Smooth CSS-grid progress enhancement for native <details> accordions.
 * Handles mid-animation reversal, eliminates padding snaps, and prevents 1-frame close flashes.
 * Respects prefers-reduced-motion automatically.
 */
(() => {
  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)');
  const CLOSE_FALLBACK_MS = 320;

  class QireliaAccordion extends HTMLElement {
    connectedCallback() {
      this.abortController?.abort();
      this.abortController = new AbortController();
      const { signal } = this.abortController;

      this.details = this.querySelector('details');
      this.summary = this.querySelector('summary');
      this.body = this.querySelector('.q-accordion__body');
      this.closeTimer = null;
      this.isClosing = false;

      if (!this.details || !this.summary || !this.body) return;

      this.summary.addEventListener(
        'click',
        (e) => {
          if (REDUCED_MOTION.matches) return;
          e.preventDefault();
          if (this.details.open && !this.isClosing) this.close();
          else this.open();
        },
        { signal }
      );

      this.body.addEventListener(
        'transitionend',
        (e) => {
          if (e.target !== this.body || e.propertyName !== 'grid-template-rows') return;
          if (this.isClosing) this.finishClose();
        },
        { signal }
      );
    }

    disconnectedCallback() {
      clearTimeout(this.closeTimer);
      this.abortController?.abort();
    }

    open() {
      clearTimeout(this.closeTimer);

      if (this.isClosing) {
        this.isClosing = false;
        this.details.classList.remove('is-closing');
        return;
      }

      if (this.details.open) return;

      // Keep frame 0 collapsed so the browser smoothly transitions 0fr -> 1fr.
      this.details.classList.add('is-closing');
      this.details.open = true;
      void this.body.offsetHeight;
      this.details.classList.remove('is-closing');
    }

    close() {
      if (!this.details.open || this.isClosing) return;

      clearTimeout(this.closeTimer);
      this.isClosing = true;
      this.details.classList.add('is-closing');

      // Fallback ensures <details> closes even if transitionend is skipped.
      this.closeTimer = setTimeout(() => {
        if (this.isClosing) this.finishClose();
      }, CLOSE_FALLBACK_MS);
    }

    finishClose() {
      clearTimeout(this.closeTimer);
      this.closeTimer = null;
      this.isClosing = false;
      // Close <details> while .is-closing still holds 0fr to prevent a 1-frame flash.
      this.details.open = false;
      this.details.classList.remove('is-closing');
    }
  }

  if (!customElements.get('qirelia-accordion')) {
    customElements.define('qirelia-accordion', QireliaAccordion);
  }
})();
