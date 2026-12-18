/**
 * <qirelia-header> — Sticky architectural header with accessible Mega, Bag, and Mobile drawers.
 * Matches Framer breakpoints: desktop >= 1200px (hover mega drawer), tablet/phone < 1200px.
 */
(() => {
  const DESKTOP_MQ = window.matchMedia('(min-width: 1200px)');
  const FOCUSABLE_SELECTOR =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  class QireliaHeader extends HTMLElement {
    connectedCallback() {
      this.megaBtn = this.querySelector('[data-mega-trigger]');
      this.megaDrawer = this.querySelector('[data-drawer="mega"]');
      this.bagTriggers = [...this.querySelectorAll('[data-bag-trigger]')];
      this.bagDrawer = this.querySelector('[data-drawer="bag"]');
      this.menuTrigger = this.querySelector('[data-menu-trigger]');
      this.menuLabel = this.querySelector('[data-menu-label]');
      this.mobileDrawer = this.querySelector('[data-drawer="mobile"]');
      this.backdrop = this.querySelector('[data-backdrop]');
      this.activeDrawer = null;
      this.lastFocused = null;
      this.hoverTimer = null;

      this.bindEvents();
    }

    disconnectedCallback() {
      clearTimeout(this.hoverTimer);
      document.removeEventListener('keydown', this.onKeyDown);
      window.removeEventListener('qirelia:cart-updated', this.onCartUpdated);
      this.setScrollLock(false);
    }

    bindEvents() {
      if (this.megaBtn && this.megaDrawer) {
        const hoverScope = this.megaBtn.closest('[data-mega-hover-scope]') || this.megaBtn;
        hoverScope.addEventListener('mouseenter', () => {
          if (DESKTOP_MQ.matches) {
            clearTimeout(this.hoverTimer);
            this.openDrawer('mega', { moveFocus: false });
          }
        });
        this.addEventListener('mouseleave', () => {
          if (DESKTOP_MQ.matches && this.activeDrawer === 'mega') {
            this.hoverTimer = setTimeout(() => this.closeAll({ restoreFocus: false }), 160);
          }
        });
        this.megaDrawer.addEventListener('mouseenter', () => clearTimeout(this.hoverTimer));
        this.megaBtn.addEventListener('click', (e) => {
          e.preventDefault();
          this.toggleDrawer('mega');
        });
      }

      this.bagTriggers.forEach((btn) => {
        btn.addEventListener('click', (e) => {
          if (this.isCartPage()) {
            e.preventDefault();
            return;
          }
          if (this.dataset.cartType === 'drawer' && this.bagDrawer) {
            e.preventDefault();
            this.toggleDrawer('bag');
          }
        });
      });

      if (this.menuTrigger && this.mobileDrawer) {
        this.menuTrigger.addEventListener('click', () => {
          if (this.activeDrawer === 'mobile' || this.activeDrawer === 'mega') {
            this.closeAll();
          } else {
            this.openDrawer('mobile');
          }
        });
      }

      this.addEventListener('click', (e) => {
        if (e.target.closest('[data-open-mobile-mega]')) {
          this.openDrawer('mega');
        } else if (e.target.closest('[data-back-to-menu]')) {
          this.openDrawer('mobile');
        } else if (e.target.closest('[data-close-drawers]')) {
          this.closeAll();
        }
      });

      if (this.backdrop) {
        this.backdrop.addEventListener('click', () => this.closeAll());
      }

      this.onKeyDown = (e) => {
        if (!this.activeDrawer) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          this.closeAll();
          return;
        }
        if (e.key === 'Tab') {
          this.trapFocus(e);
        }
      };

      this.onCartUpdated = (e) => {
        const detail = e.detail || {};
        if (typeof detail.count === 'number') {
          this.updateBagCount(detail.count);
        }
        if (detail.drawerHtml) {
          const mount = this.querySelector('[data-cart-drawer-mount]');
          if (mount) mount.innerHTML = detail.drawerHtml;
        }
        if (detail.openDrawer && this.dataset.cartType === 'drawer' && this.bagDrawer) {
          this.openDrawer('bag');
        }
      };

      document.addEventListener('keydown', this.onKeyDown);
      window.addEventListener('qirelia:cart-updated', this.onCartUpdated);

      DESKTOP_MQ.addEventListener('change', () => {
        if (DESKTOP_MQ.matches && this.activeDrawer === 'mobile') {
          this.closeAll({ restoreFocus: false });
        }
      });
    }

    isCartPage() {
      if (this.dataset.isCartPage === 'true') return true;
      const normalize = (p) => (p || '').replace(/\/+$/, '') || '/';
      const cartPath = normalize(window.QireliaRoutes?.cartUrl || '/cart');
      return normalize(window.location.pathname) === cartPath;
    }

    getActiveDrawerEl() {
      return [this.megaDrawer, this.bagDrawer, this.mobileDrawer].find(
        (d) => d && d.dataset.drawer === this.activeDrawer
      );
    }

    trapFocus(e) {
      const panel = this.getActiveDrawerEl();
      if (!panel || this.activeDrawer === 'mega' && DESKTOP_MQ.matches) return;
      const focusables = [...panel.querySelectorAll(FOCUSABLE_SELECTOR)].filter(
        (el) => el.offsetParent !== null
      );
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    toggleDrawer(name) {
      if (name === 'bag' && this.isCartPage()) return;
      if (this.activeDrawer === name) this.closeAll();
      else this.openDrawer(name);
    }

    setScrollLock(locked) {
      if (locked) {
        if (!document.body.classList.contains('q-scroll-locked')) {
          const scrollbarWidth = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
          document.documentElement.style.setProperty('--q-scrollbar-compensation', `${scrollbarWidth}px`);
          document.body.classList.add('q-scroll-locked');
        }
      } else {
        document.body.classList.remove('q-scroll-locked');
        document.documentElement.style.removeProperty('--q-scrollbar-compensation');
      }
    }

    openDrawer(name, { moveFocus = true } = {}) {
      if (name === 'bag' && this.isCartPage()) return;
      if (!this.activeDrawer) {
        this.lastFocused = document.activeElement;
      }
      const isMenuOpen = name === 'mobile' || name === 'mega';
      this.activeDrawer = name;
      this.classList.add('is-drawer-open');
      this.classList.toggle('is-menu-open', isMenuOpen);
      [this.megaDrawer, this.bagDrawer, this.mobileDrawer].forEach((d) => {
        if (!d) return;
        const isOpen = d.dataset.drawer === name;
        d.classList.toggle('is-open', isOpen);
        d.setAttribute('aria-hidden', String(!isOpen));
      });

      if (this.backdrop) this.backdrop.classList.add('is-visible');
      if (this.megaBtn) this.megaBtn.setAttribute('aria-expanded', String(name === 'mega'));
      if (this.menuTrigger) {
        this.menuTrigger.setAttribute('aria-expanded', String(isMenuOpen));
        if (this.menuLabel) {
          this.menuLabel.textContent = isMenuOpen
            ? this.menuLabel.dataset.closeLabel || 'CLOSE'
            : this.menuLabel.dataset.openLabel || 'MENU';
        }
      }
      this.bagTriggers.forEach((b) => b.setAttribute('aria-expanded', String(name === 'bag')));

      const shouldLock = !DESKTOP_MQ.matches || name === 'bag';
      this.setScrollLock(shouldLock);

      if (moveFocus) {
        const panel = this.getActiveDrawerEl();
        const firstFocusable = panel?.querySelector(FOCUSABLE_SELECTOR);
        if (firstFocusable) firstFocusable.focus({ preventScroll: true });
      }
    }

    closeAll({ restoreFocus = true } = {}) {
      this.activeDrawer = null;
      this.classList.remove('is-drawer-open');
      this.classList.remove('is-menu-open');
      [this.megaDrawer, this.bagDrawer, this.mobileDrawer].forEach((d) => {
        if (!d) return;
        d.classList.remove('is-open');
        d.setAttribute('aria-hidden', 'true');
      });

      if (this.backdrop) this.backdrop.classList.remove('is-visible');
      if (this.megaBtn) this.megaBtn.setAttribute('aria-expanded', 'false');
      if (this.menuTrigger) {
        this.menuTrigger.setAttribute('aria-expanded', 'false');
        if (this.menuLabel) {
          this.menuLabel.textContent = this.menuLabel.dataset.openLabel || 'MENU';
        }
      }
      this.bagTriggers.forEach((b) => b.setAttribute('aria-expanded', 'false'));
      this.setScrollLock(false);

      if (restoreFocus && this.lastFocused && typeof this.lastFocused.focus === 'function') {
        this.lastFocused.focus({ preventScroll: true });
        this.lastFocused = null;
      }
    }

    updateBagCount(count) {
      this.querySelectorAll('[data-bag-count]').forEach((el) => {
        el.textContent = `(${count})`;
      });
    }
  }

  if (!customElements.get('qirelia-header')) {
    customElements.define('qirelia-header', QireliaHeader);
  }
})();
