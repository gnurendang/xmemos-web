# Design System & Anti-AI-Slop Rules (`docs/DESIGN_SYSTEM.md`)

## 1. Official Palette (Oceanic Sapphire Liquid Glass)

Derived directly from Xmemos's official `static/icon.svg`:

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--color-brand-abyss` | `#06287a` | Deep Abyss Navy gradient anchor |
| `--color-brand-sapphire` | `#0056d2` | Royal Sapphire midpoint, active links, `theme-color` |
| `--color-brand-azure` | `#0a84ff` | Primary Liquid Glass Blue accent, active tabs, focus rings |
| `--color-brand-cyan` | `#3ac0ff` | Specular icon badge highlight |
| `--color-canvas-outer` | `#eef4fb` | Outer page canvas around `.site-sheet` |
| `--color-surface-card` | `#f6f9fd` | Subtle feature card surface tint |
| `--color-ink-heading` | `#0f172a` | Primary headings (WCAG AAA) |
| `--color-ink-body` | `#475569` | Body prose (WCAG AA `>= 4.5:1`) |
| Trakteer CTA (Locked) | `#be1e2d` | Exclusively for `DonateSection.astro` |

**Forbidden Colors:** Never introduce purple/violet (`#7b1fa2`, `#5b3be8`, `indigo-*`, `purple-*`) or warm beige/terracotta accents.

## 2. Adaptive Hero Device Showcase (`HeroCarousel.astro`)

- **Mobile (`< 768px`):** Automatically renders a compact Android smartphone OLED frame (`max-w-[264px] sm:max-w-[284px]`, `rounded-[2.35rem]`, subtle hardware side buttons) with an edge-to-edge **Android Status Bar** (time, punch-hole camera cutout, Wi-Fi, 4-bar signal, horizontal battery indicator) and **Android Gesture Navigation Bar** (bottom pill handle), cycling through 4 real Xmemos Android WebP screens (`aspect-[442/908]`).
- **Desktop / Tablet (`>= 768px`):** Seamlessly transforms into a minimalist Laptop frame (`md:max-w-[480px] lg:max-w-[500px]`, top webcam dot, machined aluminum keyboard deck lip) cycling through 4 real Xmemos Desktop WebP screens (`md:aspect-[1680/1012]`).
- **Bandwidth Discipline:** Uses a single DOM carousel with HTML `<picture>` + `<source media>` art direction so mobile never downloads desktop screenshots and desktop never downloads mobile screenshots.

## 3. Structural & Anti-AI-Slop Invariants

1. **Zero Pre-Heading Eyebrows:** Every section opens directly with `<h1>` or `<h2>`.
2. **Zero Decorative Pills/Badges:** Reserve bordered/capsule shapes strictly for interactive controls.
3. **Explicit Transitions Only:** Never use `transition: all` or `transition-all`. Honor `prefers-reduced-motion`.
4. **Wave Seam-Cap Lock:** Keep the 2px white seam-cap strips in `WaveDivider.astro` so Android fractional-DPR displays never bleed a 1px blue line.
5. **Zero-CLS Mobile Menu:** `#xm-nav-toggle` stays frameless (44x44px tap target); `#xm-mobile-menu` stays out-of-flow (`absolute inset-x-4 top-full z-50`). Never add `contain: layout` to `.brand-gradient-bg`.
6. **Immutable Donate Component:** Keep `DonateSection.astro` markup, classes, and lossless `trakteer-qr.webp` untouched.
7. **Zero GitHub Clutter Outside Footer:** GitHub links live exclusively in `Footer.astro`.
