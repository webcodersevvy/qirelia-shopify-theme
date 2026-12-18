<div align="center">

# Q I R É L I A

**Architectural Luxury Fragrance — Shopify Online Store 2.0 Theme**

*Presence, without noise.*

![Shopify OS 2.0](https://img.shields.io/badge/Shopify-OS%202.0-141414?style=flat-square&labelColor=F7F6F4)
![Version](https://img.shields.io/badge/Version-2.0.0-141414?style=flat-square&labelColor=F7F6F4)
![Theme Check](https://img.shields.io/badge/Theme%20Check-0%20Offenses-3E5C49?style=flat-square&labelColor=F7F6F4)
![Architecture](https://img.shields.io/badge/Layout-Mobile--First-141414?style=flat-square&labelColor=F7F6F4)
![JavaScript](https://img.shields.io/badge/JS-Vanilla%20Web%20Components-141414?style=flat-square&labelColor=F7F6F4)

A lightweight, zero-build, mobile-first Shopify theme engineered for editorial clarity, high-contrast typography, dynamic storefront data, and smooth Theme Editor customization.

[Preview](#visual-preview) · [Features](#features) · [Design System](#design-system) · [Architecture](#architecture) · [Web Components](#modular-web-components) · [Metafields](#metafields-reference) · [Development](#local-development) · [AI Agents Guide](./AGENTS.md)

</div>

---

## Visual Preview

### Homepage — Architectural Hero
![QIRÉLIA Homepage — Architectural Hero](./docs/preview-home.jpg)

### Product Detail Page — SILICE
![QIRÉLIA Product Detail Page — SILICE](./docs/preview-pdp.jpg)

---

## Overview

**QIRÉLIA** is a custom Shopify Online Store 2.0 theme designed with strict architectural restraint: pure `#FFFFFF` canvas, `0px` border radii, `1px` mineral hairlines, fluid editorial typography, and modular ES6+ Web Components with zero third-party JavaScript frameworks or bundler overhead.

Every section, navigation menu, product specification, olfactory pyramid, collection cover, and announcement bar is wired to native Shopify backend data, metafields, and Theme Editor controls.

---

## Features

- **Mobile-First Responsive Architecture** — Base styles crafted for Phone (`< 810px`), progressively enhanced for Tablet (`min-width: 810px`) and Desktop (`min-width: 1200px`). Zero `max-width` media queries.
- **Modular ES6+ Web Components** — Each interactive feature lives in its own focused file under `assets/`, loaded only where needed via `defer`.
- **Vertical Top-Right Bag Drawer** — Slide-over cart drawer pinned to the viewport top-right (`max-width: 440px`, `100dvh`), powered by Shopify's bundled Section Rendering API, with:
  - Dynamic scrollbar-width compensation (zero horizontal layout shift when locking page scroll).
  - Independent vertical scrolling for line items with pinned header and checkout summary.
  - Automatic cart-page guard (clicking `BAG` while on `/cart` does not open or toggle the drawer).
- **Editorial Announcement Bar** — Dedicated `sections/announcement-bar.liquid` placed in the header section group with a one-click Theme Editor ON/OFF toggle (`enabled`), optional link, obsidian dark mode or color scheme selector, font size, and letter spacing controls.
- **Composable Theme Blocks (`group-product-accordion`)** — Nested OS 2.0 theme block grouping `product-accordion` rows at `gap: 0px` with single `1px` hairlines and silky CSS Grid (`0fr` ↔ `1fr`) open/close animations that support mid-flight reversal and zero close flicker.
- **Editable Brand Wordmark** — Full Theme Editor controls for header and footer wordmark font family, desktop/mobile size, weight, letter spacing, case transform, color, or optional logo image.
- **Fragrances Mega Menu** — Live collection-driven mega drawer with hover/tap image crossfading, active amber hairline indicators, and dedicated mobile drill-in navigation.
- **Dynamic Metafields & Native Compatibility** — Full support for Shopify Markets, customer accounts, predictive search, dynamic checkout buttons, app blocks (`@app`), Sidekick, and `qirelia.*` metafields.
- **SEO & Accessibility** — Semantic HTML5, `snippets/structured-data.liquid` JSON-LD schema, `snippets/meta-tags.liquid`, keyboard-accessible focus trapping, skip links, and full `prefers-reduced-motion` support.
- **Strict Code Quality** — Passes both `theme-check:recommended` and `theme-check:all` (`--fail-level style`) with **0 offenses**.
- **PCI-DSS Compliant Payments** — Payment & Billing page uses `shop.enabled_payment_types` and redirects securely to native Shopify Checkout without collecting card details in theme pages.

---

## Design System

### Color Scale

| Role | Token | Hex | Usage |
| :--- | :--- | :--- | :--- |
| Canvas | `--q-light-01` | `#FFFFFF` | Primary page background |
| Surface | `--q-light-02` | `#F7F6F4` | Cards, panels, newsletter band |
| Reserve Tint | `--q-light-03` | `#EFECE8` | Highlighted panels, badges |
| Hairline | `--q-light-04` | `#E5E2DC` | Primary `1px` dividers & borders |
| Strong Hairline | `--q-light-05` | `#D4CFC7` | Inputs, secondary outlines |
| Primary Ink | `--q-dark-01` | `#141414` | Headings, primary buttons, announcement bar |
| Hover Ink | `--q-dark-02` | `#292826` | Button hover state |
| Body Ink | `--q-dark-03` | `#4A4845` | Long-form editorial copy |
| Muted Ink | `--q-dark-04` | `#6E6B66` | Captions, footer links, metadata |
| Placeholder Ink | `--q-dark-05` | `#8F8B85` | Form placeholders, inactive steps |
| Smoked Umber | `--q-neutral-03` | `#6A6156` | Reserve labels & eyebrows |
| Amber Accent | `--q-bright-01` | `#C9A96E` | Active bars, crest, focus accents (`< 1%`) |
| Botanical Sage | `--q-bright-02` | `#3E5C49` | Catalogue titles, success / delivered states |
| Burnt Sienna | `--q-bright-03` | `#9E362F` | Reserve edition stamp text, error states |

### Typography

| Role | Font | Fluid / Fixed Size | Weight |
| :--- | :--- | :--- | :--- |
| Display XL | Bodoni Moda | `38px → 72px` (`clamp`) | `400` |
| H1 Editorial | Bodoni Moda | `34px → 64px` (`clamp`) | `400` |
| H2 Section | Bodoni Moda | `28px → 48px` (`clamp`) | `400` |
| H3 Subhead | Bodoni Moda | `22px → 32px` (`clamp`) | `400` |
| Clause Heading | Bodoni Moda | `24px` | `400` |
| H4 Interface | Satoshi | `18px` | `500` |
| Body Default | Satoshi *(self-hosted `.woff2`)* | `15px` | `400` |
| Body Small | Satoshi | `13px` | `400` |
| UI Label | Satoshi | `12px` (`0.1em` uppercase) | `500` |
| Mono Spec | Azeret Mono | `10px` (`0.08em` uppercase) | `400` |

### Breakpoints

```css
/* Base:    Phone   (< 810px, reference 390px) */
@media (min-width: 810px)  { /* Tablet:  810px – 1199.98px */ }
@media (min-width: 1200px) { /* Desktop: 1200px+ */ }
```

### Stacking Layers (`z-index`)

| Layer | Token | Value | Purpose |
| :--- | :--- | :---: | :--- |
| Backdrop | `--q-z-backdrop` | `10` | Dimmed overlay behind all nav & drawers |
| Drawer | `--q-z-drawer` | `20` | Closed/transitioning mega & mobile drawers |
| Active Drawer | `--q-z-drawer-active` | `25` | Open mega & mobile drawers |
| Navigation Rail | `--q-z-nav` | `30` | Sticky header bar |
| Bag Drawer | `--q-z-bag-drawer` | `40` | Vertical top-right cart slide-over |
| Header Context | `--q-z-header` | `100` | Sticky header section container |
| Skip Link | `--q-z-skip` | `300` | Keyboard skip-to-content link |

---

## Architecture

```text
qirelia-shopify-theme/
├── assets/
│   ├── tokens.css                 # Design tokens, fluid type scale, buttons, forms, z-index layers
│   ├── base.css                   # Mobile-first layout, chrome, sections, pages & responsive rules
│   ├── qirelia-*.js               # 7 modular ES6+ Web Component & store scripts
│   ├── satoshi-*.woff2            # Self-hosted Satoshi Regular & Medium fonts
│   └── qirelia-*.png              # Editorial campaign & fallback photography
├── blocks/                        # 10 OS 2.0 theme blocks (incl. group-product-accordion)
├── config/
│   ├── settings_schema.json       # Theme Editor global settings (Colors, Typography, Layout, House)
│   └── settings_data.json         # Default color schemes & storefront presets
├── layout/
│   └── theme.liquid               # Core HTML5 document shell
├── locales/
│   └── en.default.json            # Full storefront translation dictionary
├── sections/                      # 34 Liquid sections + header-group.json & footer-group.json
├── snippets/                      # 7 reusable Liquid snippets (cards, media, SEO, tokens, cart body)
├── templates/                     # JSON templates (Home, Collections, Shop All, PDP, About,
│                                  #   Contact, Format Guide, Terms, Disclaimer, Payments, Cart,
│                                  #   Blog, Search, 404, Password, Customers/*)
├── .theme-check.yml               # Extends theme-check:recommended
├── AGENTS.md                      # Coding & architecture guidelines for AI coding agents
└── README.md                      # You are here
```

---

## Modular Web Components

| File | Custom Element / Global | Responsibility |
| :--- | :--- | :--- |
| `assets/qirelia-cart-store.js` | `window.QireliaCartStore` | Shared cart helper using bundled Shopify Section Rendering API (`addItem`, `changeLine`, `emitCartUpdate`) |
| `assets/qirelia-header.js` | `<qirelia-header>` | Sticky header, mega/mobile/bag drawers, scrollbar compensation, focus trapping, `MENU`/`CLOSE` label swap, active cart-page guard |
| `assets/qirelia-mega-menu.js` | `<qirelia-mega-menu>` | Hover/tap collection cover image crossfading inside the Fragrances mega menu |
| `assets/qirelia-cart.js` | `<qirelia-cart>` | Quantity stepper & line removal for both the vertical bag drawer and `/cart` page |
| `assets/qirelia-product-form.js` | `<qirelia-product-form>` | Keyboard-accessible format radiogroup (`50 ml` / `100 ml`), live price/URL sync, and AJAX Add to Bag |
| `assets/qirelia-accordion.js` | `<qirelia-accordion>` | Smooth CSS Grid (`0fr` ↔ `1fr`) progressive enhancement for native `<details>` accordions |
| `assets/qirelia-predictive-search.js` | `<qirelia-predictive-search>` | Debounced live search suggestions via Shopify's Predictive Search API |

---

## Metafields Reference

### Product Metafields (`namespace: qirelia`)

| Key | Used In | Description |
| :--- | :--- | :--- |
| `edition_stamp` | `fragrance-card.liquid` | Limited batch or edition label (e.g. `EDITION NO. 014 / 050`) |
| `card_short_meta` | `fragrance-card.liquid` | Concise card metadata line (fallback: `product.type`) |
| `formats_meta` | `fragrance-card.liquid` | Format summary shown on collection catalogue cards |
| `sensory_lead` | `fragrance-card.liquid`, `product-identity.liquid` | Short editorial fragrance summary |
| `collection_label` | `product-identity.liquid`, `main-cart.liquid` | Collection eyebrow label |
| `reference` | `product-identity.liquid` | Archive SKU/reference code (fallback: `variant.sku`) |
| `concentration` | `product-identity.liquid`, `cart-drawer-body.liquid` | Oil concentration (e.g. `20% Eau de Parfum`, `30% Extrait`) |
| `olfactory_family` | `product-identity.liquid` | Fragrance family (fallback: `product.type`) |
| `top_notes` / `heart_notes` / `base_notes` | `product-olfactory-matrix.liquid` | Three-tier olfactory pyramid |
| `single_format_stamp` | `product-format-selector.liquid` | Secondary badge shown for single-variant Reserve editions |
| `story_wear_summary` | `product-accordion.liquid` | Story & wear accordion content (fallback: `product.description`) |
| `inci_care` | `product-accordion.liquid` | Ingredients (INCI) & preservation care copy |
| `shipping_note` | `product-accordion.liquid` | Product shipping note (fallback: `shop.shipping_policy.body`) |

### Collection Metafields (`namespace: qirelia`)

| Key | Used In | Description |
| :--- | :--- | :--- |
| `eyebrow_label` | `main-list-collections.liquid`, `main-collection.liquid` | Collection eyebrow text |
| `short_spec` | `featured-collection-grid.liquid` | Header concentration label on homepage grids |
| `spec_summary` | `main-collection.liquid` | Specification summary on collection catalogue pages |
| `mega_spec` | Optional | Optional spec metadata reserved for mega menu extensions |

---

## Local Development

### Prerequisites
- [Shopify CLI](https://shopify.dev/docs/api/shopify-cli) installed and authenticated against your store.

### Common Commands

```bash
# Preview locally against your Shopify store
shopify theme dev --store your-store.myshopify.com

# Run recommended Shopify Theme Check
shopify theme check --fail-level warning

# Run strict Theme Check (all rules, style level)
shopify theme check -C theme-check:all --fail-level style

# Push to an unpublished preview theme
shopify theme push --unpublished --theme "QIRÉLIA Preview"

# Pull latest Theme Editor changes from Shopify
shopify theme pull
```

No `npm install` or build pipeline is required — the theme ships pure Liquid, HTML5, CSS, and ES6+ JavaScript directly to Shopify's CDN.

---

## Disclaimer

QIRÉLIA is a fictional, non-commercial luxury fragrance concept brand created for design, art direction, and Shopify e-commerce engineering portfolio demonstration by **Sewak Singh (Millé Studio)**. No real physical products are manufactured, sold, or fulfilled. See `/pages/disclaimer` for full project and AI content disclosures.

---

<div align="center">

<sub>Built with Shopify Online Store 2.0 · [Repository](https://github.com/webcodersevvy/qirelia-shopify-theme) · [Agent Guidelines](./AGENTS.md)</sub>

</div>
