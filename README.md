<h1 align="center" style="position: relative;">
  <br>
    <img src="./assets/shoppy-x-ray.svg" alt="Dhaka Shopify Theme logo" width="200">
  <br>
  Dhaka — Shopify Theme
</h1>

A minimal, modular Shopify Online Store 2.0 theme (**Dhaka**), built on top of the [Shopify Skeleton Theme](https://github.com/Shopify/skeleton-theme) with maintainability, performance, and Shopify's theme development best practices in mind.

<p align="center">
  <a href="./LICENSE.md"><img src="https://img.shields.io/badge/License-MIT-green.svg" alt="License"></a>
  <img src="https://img.shields.io/badge/Shopify-Online%20Store%202.0-96bf48.svg" alt="Shopify Online Store 2.0">
  <img src="https://img.shields.io/badge/Liquid-Theme-blue.svg" alt="Liquid Theme">
</p>

## Overview

Dhaka is structured around Shopify's modern theme architecture using JSON templates, modular sections, reusable theme blocks, and Liquid snippets, with component-scoped CSS and JavaScript via `{% stylesheet %}` and `{% javascript %}`.

### Key Features

- **Online Store 2.0 Ready** — JSON templates across core storefront pages (`index`, `product`, `collection`, `list-collections`, `cart`, `page`, `blog`, `article`, `search`, `password`, `404`).
- **Modular Sections & Blocks** — Includes header/footer section groups, customizable sections (`custom-section`, `hello-world`, `product`, `collection`, `cart`, etc.), and reusable theme blocks (`group`, `text`).
- **Component-Scoped Assets** — Separates essential global styles into `assets/critical.css` while keeping section/block styling modular.
- **Theme Check Configured** — Pre-configured with `.theme-check.yml` (`theme-check:recommended`) to enforce Shopify Liquid and schema best practices.
- **Localization Ready** — Supports theme and schema translations via `locales/en.default.json` and `locales/en.default.schema.json`.

## Getting Started

### Prerequisites

Ensure you have the latest [Shopify CLI](https://shopify.dev/docs/api/shopify-cli) installed to preview, pull, push, and lint the theme:

```bash
npm install -g @shopify/cli @shopify/theme
```

If you use VS Code:

- [Shopify Liquid VS Code Extension](https://shopify.dev/docs/storefronts/themes/tools/shopify-liquid-vscode) — syntax highlighting, linting, inline documentation, and auto-completion for Liquid templates.

### Clone

```bash
git clone https://github.com/gmabdurrahim/Dhaka.git
cd Dhaka
```

### Local Development & Preview

Start a local development server and preview the theme on a Shopify development store:

```bash
shopify theme dev --store your-store.myshopify.com
```

Run Theme Check to validate Liquid templates, schemas, and performance rules:

```bash
shopify theme check
```

## Theme Architecture

```text
.
├── assets          # Static assets (critical.css, SVG icons, images)
├── blocks          # Reusable, nestable, customizable theme blocks
├── config          # Global theme settings schema and saved settings data
├── layout          # Top-level wrappers (theme.liquid, password.liquid)
├── locales         # Translation files for storefront and theme editor
├── sections        # Modular full-width page components and section groups
├── snippets        # Reusable Liquid fragments rendered via {% render %}
└── templates       # JSON templates and gift_card.liquid defining page layouts
```

To learn more, refer to the [Shopify theme architecture documentation](https://shopify.dev/docs/storefronts/themes/architecture).

### Templates

[Templates](https://shopify.dev/docs/storefronts/themes/architecture/templates#template-types) control what is rendered on each page type using [JSON templates](https://shopify.dev/docs/storefronts/themes/architecture/templates/json-templates) so merchants can customize layouts directly from the Shopify theme editor.

### Sections & Blocks

- **[Sections](https://shopify.dev/docs/storefronts/themes/architecture/sections)** are Liquid files with a `{% schema %}` tag exposing merchant-configurable settings and blocks.
- **[Blocks](https://shopify.dev/docs/storefronts/themes/architecture/blocks)** break sections into smaller, nestable, reusable components with their own `{% schema %}` definitions.

### Schemas & Styling Conventions

- **Single property settings**: Bind settings that control a single CSS property to CSS custom properties:

  ```liquid
  <div class="collection" style="--gap: {{ block.settings.gap }}px">
    ...
  </div>

  {% stylesheet %}
    .collection {
      gap: var(--gap);
    }
  {% endstylesheet %}
  ```

- **Multiple property settings**: Use modifier CSS classes driven by `select` settings for multi-property layout variations.
- **Critical CSS**: Keep only essential above-the-fold styles in `assets/critical.css`, and scope component styles inside `{% stylesheet %}` tags.

## Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](./CONTRIBUTING.md) and our [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) before opening a pull request.

## License

This project is open-sourced under the [MIT License](./LICENSE.md).
