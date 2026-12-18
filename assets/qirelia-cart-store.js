/**
 * QIRÉLIA Cart Store — Lightweight shared helper using Shopify's Section Rendering API.
 * Bundles cart drawer / cart page HTML updates into a single POST request (no waterfall).
 */
(() => {
  const DRAWER_SECTION_ID = 'cart-drawer';
  const parser = new DOMParser();

  const extractSectionInner = (html, selector) => {
    if (!html) return '';
    const doc = parser.parseFromString(html, 'text/html');
    return doc.querySelector(selector)?.innerHTML ?? '';
  };

  const fetchCartCount = async () => {
    const res = await fetch(`${window.QireliaRoutes.cartUrl}.js`, {
      headers: { Accept: 'application/json' }
    });
    if (!res.ok) return null;
    const cart = await res.json();
    return typeof cart.item_count === 'number' ? cart.item_count : null;
  };

  const emitCartUpdate = ({ count, drawerHtml, cartPageHtml, openDrawer = false }) => {
    window.dispatchEvent(
      new CustomEvent('qirelia:cart-updated', {
        detail: { count, drawerHtml, cartPageHtml, openDrawer }
      })
    );
  };

  const addItem = async (formData, { openDrawer = true } = {}) => {
    formData.set('sections', DRAWER_SECTION_ID);
    formData.set('sections_url', window.location.pathname);

    const res = await fetch(`${window.QireliaRoutes.cartAddUrl}.js`, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: formData
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.description || data.message || 'Unable to add item to bag.');
    }

    const drawerHtml = extractSectionInner(
      data.sections?.[DRAWER_SECTION_ID],
      '[data-cart-drawer-section]'
    );
    const count = await fetchCartCount();
    emitCartUpdate({ count, drawerHtml, openDrawer });
    return data;
  };

  const changeLine = async (id, quantity, { cartSectionId = null } = {}) => {
    const sectionIds = cartSectionId ? `${DRAWER_SECTION_ID},${cartSectionId}` : DRAWER_SECTION_ID;

    const res = await fetch(`${window.QireliaRoutes.cartChangeUrl}.js`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        id,
        quantity,
        sections: sectionIds,
        sections_url: window.location.pathname
      })
    });

    if (!res.ok) {
      throw new Error('Unable to update shopping bag.');
    }

    const data = await res.json();
    const drawerHtml = extractSectionInner(
      data.sections?.[DRAWER_SECTION_ID],
      '[data-cart-drawer-section]'
    );
    const cartPageHtml = cartSectionId
      ? extractSectionInner(data.sections?.[cartSectionId], 'qirelia-cart')
      : '';

    emitCartUpdate({
      count: typeof data.item_count === 'number' ? data.item_count : null,
      drawerHtml,
      cartPageHtml,
      openDrawer: false
    });
    return data;
  };

  window.QireliaCartStore = { addItem, changeLine, emitCartUpdate };
})();
