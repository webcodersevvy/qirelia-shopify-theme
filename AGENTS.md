# AGENTS.md

Instructions for AI coding agents working in the **QIRÉLIA** Shopify Online Store 2.0 theme (`v2.0.0`). Follow these rules strictly to preserve architectural consistency, design parity, performance, and zero-offense Theme Check compliance.

---

## 1. Quick Orientation

- **Theme name & version:** `QIRÉLIA` `2.0.0` (Shopify Online Store 2.0).
- **Stack:** Liquid, semantic HTML5, CSS custom properties, vanilla ES6+ Web Components. **No build step, no bundler, no npm runtime dependencies, no JS frameworks.**
- **Storefront model:** Dynamic Shopify data first (collections, products, menus, pages, localization, `qirelia.*` metafields). Minimal hardcoded copy — put UI strings in `locales/en.default.json`.
- **Target standard:** Comply with [Shopify Theme Store requirements](https://shopify.dev/docs/storefronts/themes/store/requirements), Sidekick compatibility, native Theme Editor editability, and `@app` block support.

---

## 2. File Layout & Ownership

| Directory | Purpose | Conventions |
| :--- | :--- | :--- |
| `assets/tokens.css` | Design tokens, color vars, fluid typography scale, buttons, forms, badges, z-index layers | Add new tokens here before referencing them in `base.css` |
| `assets/base.css` | Global reset, header/drawers, sections, pages, responsive breakpoints | Strictly **mobile-first** (`base` → `@media (min-width: 810px)` → `@media (min-width: 1200px)`) |
| `assets/qirelia-*.js` | One focused ES6+ file per Web Component / shared store | Keep modular; never merge back into a monolithic JS bundle |
| `blocks/*.liquid` | Reusable OS 2.0 Theme Blocks (including nested groups like `group-product-accordion.liquid`) | Include `{{ block.shopify_attributes }}` on the root element |
| `config/` | `settings_schema.json` & `settings_data.json` | Maintain `color_schemes` (`scheme-1`, `scheme-2`, `scheme-3`) and typography settings |
| `layout/theme.liquid` | Global HTML shell | Keep `tokens.css`, `base.css`, JSON-LD (`structured-data`), and deferred core scripts intact |
| `locales/en.default.json` | All static UI copy & accessibility labels | Always add translation keys instead of hardcoding UI text in Liquid |
| `sections/*.liquid` | Page & global sections + `header-group.json` / `footer-group.json` | Use `{% schema %}` with clear merchant-friendly labels, `color_scheme`, and `visible_if` where appropriate |
| `snippets/*.liquid` | Reusable partials (`media-image`, `fragrance-card`, `cart-drawer-body`, `breadcrumbs`, `meta-tags`, `structured-data`, `theme-tokens`) | Document parameters with `{% doc %}...{% enddoc %}` |
| `templates/*.json` | JSON templates & `customers/*.liquid` / `gift_card.liquid` | Prefer configuring sections/blocks in JSON over duplicating Liquid templates |

---

## 3. Non-Negotiable Architecture Rules

1. **Mobile-First CSS Only:**
   - Base styles target **Phone** (`< 810px`, reference `390px`).
   - Tablet rules live inside `@media (min-width: 810px)`.
   - Desktop rules live inside `@media (min-width: 1200px)`.
   - **Never add `max-width` media queries.**
2. **One JS File per Web Component:**
   - Every custom element (`<qirelia-*>`) lives in its own `assets/qirelia-<name>.js` file.
   - Guard registration with `if (!customElements.get('qirelia-...'))`.
   - Clean up listeners/timers in `disconnectedCallback()` (use `AbortController` where helpful for Theme Editor section reloads).
3. **Strict Architectural Design Language:**
   - `0px` border radius everywhere (`--q-radius: 0px`).
   - `1px` hairline borders (`--q-hairline`, `--q-hairline-strong`, `--q-hairline-ink`).
   - Palette limited to light/dark neutral scales plus sparse functional accents (`--q-bright-01`, `--q-bright-02`, `--q-bright-03`).
   - Use `.q-*` BEM naming for all classes.
4. **Preserve Existing Merchant & Compliance Contracts:**
   - Keep Theme Editor Brand Logo / Wordmark text style controls in `sections/header.liquid` and `sections/footer.liquid`.
   - Keep the ON/OFF `enabled` toggle in `sections/announcement-bar.liquid`.
   - **Never** add fake credit-card input fields to storefront pages — payment flows must use native Shopify Checkout and `shop.enabled_payment_types` for PCI-DSS compliance.
   - Keep `main-product.liquid` and other key sections open to `{ "type": "@theme" }` and `{ "type": "@app" }` blocks.
5. **Performance & Assets:**
   - Always render images through `snippets/media-image.liquid` so responsive `srcset`, `sizes`, `loading`, and `width`/`height` are handled properly.
   - Do not introduce blocking scripts, external CSS/JS CDNs, or unreferenced assets.
   - Respect `prefers-reduced-motion: reduce` in both CSS and JS animations.

---

## 4. Layering & Layout-Shift Contract

### Z-Index Stack (`assets/tokens.css`)

Keep `#qirelia-drawer-backdrop` strictly behind **all** navigation and drawer layers:

- `--q-z-backdrop: 10` — dimmed backdrop overlay
- `--q-z-drawer: 20` — mega & mobile drawers (closed/transitioning)
- `--q-z-drawer-active: 25` — active mega & mobile drawers
- `--q-z-nav: 30` — sticky header rail
- `--q-z-bag-drawer: 40` — vertical top-right bag drawer (`position: fixed; top: 0; right: 0;`)
- `--q-z-header: 100` — sticky `.q-header-section` stacking context
- `--q-z-skip: 300` — skip-to-content link

### Zero Layout-Shift Rules

- Always lock/unlock scroll via `QireliaHeader.prototype.setScrollLock(locked)` so `--q-scrollbar-compensation` matches the viewport scrollbar width (`window.innerWidth - document.documentElement.clientWidth`).
- Do **not** apply Tablet `height: 72px` to `.q-header.is-drawer-open .q-header__rail` — keep it scoped to `.q-header.is-menu-open .q-header__rail` so opening the bag drawer never shifts the page vertically.
- Always pass `{ preventScroll: true }` when focusing into or restoring focus from drawers.

---

## 5. Key Component Contracts

- **`<qirelia-header>` (`assets/qirelia-header.js`):**
  - `data-is-cart-page` (from Liquid `request.page_type == 'cart'`) plus normalized pathname check in `isCartPage()`.
  - When the cart page is active, clicking `BAG` must **never** open or close `#QireliaBagDrawer`, and `openDrawer('bag')` / `toggleDrawer('bag')` return early.
  - Updates `[data-menu-label]` between `header.menu_label` (`MENU`) and `header.close_label` (`CLOSE`) on Tablet.
- **Bag Drawer (`sections/header.liquid`, `snippets/cart-drawer-body.liquid`, `sections/cart-drawer.liquid`):**
  - Always vertical, pinned top-right (`max-width: 440px`, `height: 100dvh`), sliding horizontally with `translateX(100%)` ↔ `translateX(0)`.
  - Uses `window.QireliaCartStore` (bundled Section Rendering API with `sections=cart-drawer`). Do not revert to full-page reloads or waterfall fetches.
- **Product Accordions (`blocks/group-product-accordion.liquid`, `blocks/product-accordion.liquid`, `assets/qirelia-accordion.js`):**
  - In `templates/product.json`, keep `product-accordion` blocks nested inside `group-product-accordion` (`gap: 0`).
  - Animate using CSS Grid `grid-template-rows: 0fr` ↔ `1fr` with `overflow: hidden; min-height: 0;` on `.q-accordion__content` and `padding-bottom: 20px; display: flow-root;` on `.q-accordion__inner`.
  - Keep `details.open = false` **inside** `finishClose()` while `.is-closing` still pins `0fr` to prevent 1-frame close flashes.
  - Keep `.q-accordion-group--flush` border logic (single `border-top` per row, `border-bottom` on the group only).

---

## 6. Verification Checklist (Before Finishing Any Change)

Run both Theme Check passes and verify zero offenses:

```bash
shopify theme check --fail-level warning
shopify theme check -C theme-check:all --fail-level style
```

For CSS changes, also confirm no desktop-first media queries were introduced:

```bash
# PowerShell
Select-String -Path assets\*.css -Pattern 'max-width\s*:'
```

*(Only layout properties like `max-width: 520px;` are allowed — zero `@media (... max-width ...)` rules.)*

---

## 7. Git & Shopify Deployment Safety

- Never commit secrets, API tokens, or store credentials.
- Confirm with the user before overwriting a **live** Shopify theme (`shopify theme push --live`) or performing destructive git operations (`push --force`, deleting branches).
- Prefer pushing to an unpublished preview theme first when previewing risky visual changes.
- On Windows sandboxes, if `git add` / `git commit` fails on `.git/index.lock` or `git push` / `shopify theme` fails on network access, run only the blocked command outside the sandbox.
