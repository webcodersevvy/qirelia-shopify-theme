/**
 * <qirelia-predictive-search> — Debounced AbortController predictive search component.
 */
(() => {
  class QireliaPredictiveSearch extends HTMLElement {
    connectedCallback() {
      this.input = this.querySelector('input[type="search"]');
      this.results = this.querySelector('[data-predictive-results]');
      this.timer = null;
      this.controller = null;

      if (!this.input || !this.results) return;

      this.input.setAttribute('aria-expanded', 'false');
      this.input.setAttribute('aria-autocomplete', 'list');

      this.input.addEventListener('input', () => this.onInput());
      this.input.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') this.clearResults();
      });
    }

    disconnectedCallback() {
      clearTimeout(this.timer);
      this.controller?.abort();
    }

    clearResults() {
      this.results.innerHTML = '';
      this.results.hidden = true;
      this.input.setAttribute('aria-expanded', 'false');
    }

    onInput() {
      clearTimeout(this.timer);
      const q = this.input.value.trim();
      if (q.length < 2) {
        this.controller?.abort();
        this.clearResults();
        return;
      }

      this.timer = window.setTimeout(async () => {
        this.controller?.abort();
        this.controller = new AbortController();

        try {
          const url = `${window.QireliaRoutes.predictiveSearchUrl}?q=${encodeURIComponent(q)}&section_id=predictive-search`;
          const res = await fetch(url, { signal: this.controller.signal });
          if (!res.ok) throw new Error('Search request failed');
          const html = await res.text();
          this.results.innerHTML = html;
          this.results.hidden = false;
          this.input.setAttribute('aria-expanded', 'true');
        } catch (err) {
          if (err.name !== 'AbortError') {
            this.results.hidden = true;
            this.input.setAttribute('aria-expanded', 'false');
          }
        }
      }, 220);
    }
  }

  if (!customElements.get('qirelia-predictive-search')) {
    customElements.define('qirelia-predictive-search', QireliaPredictiveSearch);
  }
})();
