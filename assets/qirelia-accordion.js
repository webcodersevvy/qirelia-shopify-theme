/**
 * <qirelia-accordion> — Progressive enhancement for native <details> accordions.
 * Respects prefers-reduced-motion automatically.
 */
(() => {
  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)');

  class QireliaAccordion extends HTMLElement {
    connectedCallback() {
      this.details = this.querySelector('details');
      this.summary = this.querySelector('summary');
      this.body = this.querySelector('.q-accordion__body');
      if (!this.details || !this.summary || !this.body || REDUCED_MOTION.matches) return;

      this.animation = null;
      this.summary.addEventListener('click', (e) => {
        e.preventDefault();
        if (this.details.open) this.close();
        else this.open();
      });
    }

    open() {
      this.animation?.cancel();
      this.details.open = true;
      const targetHeight = this.body.scrollHeight;
      this.animation = this.body.animate(
        [
          { height: '0px', opacity: 0, overflow: 'hidden' },
          { height: `${targetHeight}px`, opacity: 1, overflow: 'hidden' }
        ],
        { duration: 240, easing: 'cubic-bezier(0.2, 0, 0, 1)' }
      );
      this.animation.onfinish = () => {
        this.animation = null;
      };
    }

    close() {
      this.animation?.cancel();
      const startHeight = this.body.scrollHeight;
      this.animation = this.body.animate(
        [
          { height: `${startHeight}px`, opacity: 1, overflow: 'hidden' },
          { height: '0px', opacity: 0, overflow: 'hidden' }
        ],
        { duration: 200, easing: 'cubic-bezier(0.2, 0, 0, 1)' }
      );
      this.animation.onfinish = () => {
        this.details.open = false;
        this.animation = null;
      };
    }
  }

  if (!customElements.get('qirelia-accordion')) {
    customElements.define('qirelia-accordion', QireliaAccordion);
  }
})();
