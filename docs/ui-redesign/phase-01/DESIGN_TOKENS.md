# Phase 1 — Design Tokens Reference

Single source of truth defined as CSS custom properties in [index.css](file:///e:/Zo-games-/frontend/src/index.css) and mapped into Tailwind theme tokens in [tailwind.config.js](file:///e:/Zo-games-/frontend/tailwind.config.js).

## 1. Core & Derived Color Tokens

| Semantic Token | CSS Variable | Hex / Value | Tailwind Class | Usage |
| :--- | :--- | :--- | :--- | :--- |
| Background | `--zo-bg` | `#F4F6FA` | `bg-zo-bg` | Default Cloud White page background |
| Surface | `--zo-surface` | `#FFFFFF` | `bg-zo-surface` | Primary cards, inputs, modals |
| Surface Muted | `--zo-surface-muted` | `#EEF2F7` | `bg-zo-surfaceMuted` | Subtle secondary wells, artwork placeholders |
| Midnight Navy | `--zo-navy` | `#0D192B` | `bg-zo-navy` | Branded headers, wallet summary, competitive blocks |
| Primary Action | `--zo-primary` | `#2454D6` | `bg-zo-primary` | Primary CTAs, selected nav, focus accents |
| Primary Hover | `--zo-primary-hover` | `#1D45B8` | `hover:bg-zo-primaryHover` | Hover state for primary actions |
| Primary Pressed | `--zo-primary-pressed` | `#163694` | `active:bg-zo-primaryPressed` | Active/pressed state |
| Selected Background | `--zo-selected-bg` | `#EBF1FD` | `bg-zo-selected` | Selected nav item / active well |
| Emerald | `--zo-emerald` | `#087D59` | `bg-zo-emerald` | Success / positive / join actions |
| Muted Gold | `--zo-gold` | `#D4A64E` | `text-zo-gold` / `bg-zo-gold` | Restrained rank & achievement accents |
| Primary Text | `--zo-text` | `#101828` | `text-zo-text` | Headings & primary copy |
| Secondary Text | `--zo-text-muted` | `#667085` | `text-zo-textMuted` | Descriptions, captions, labels |
| Subtle Border | `--zo-border` | `#E2E8F0` | `border-zo-border` | 1px card & input borders |
| Disabled Background | `--zo-disabled-bg` | `#E9EEF5` | `bg-zo-disabledBg` | Disabled buttons/inputs |
| Disabled Text | `--zo-disabled-text` | `#94A3B8` | `text-zo-disabledText` | Disabled labels |
| Focus Ring | `--zo-focus-ring` | `rgba(36, 84, 214, 0.35)` | `zo-focus-ring` | Keyboard `focus-visible` indicator |
| Error / Warning / Info | `--zo-error`, `--zo-warning`, `--zo-info` | `#DC2626`, `#B45309`, `#2454D6` | `text-zo-error`, etc. | Semantic feedback states |
| Overlay | `--zo-overlay` | `rgba(13, 25, 43, 0.62)` | `bg-zo-overlay` | Modal backdrop |
| Skeleton | `--zo-skeleton` | `#E2E8F0` | `bg-zo-skeleton` | Loading placeholders |

## 2. Spacing, Radius, Elevation & Motion
- **Spacing Scale (`tailwind.config.js`)**: `4, 8, 12, 16, 20, 24, 32, 40, 48px` (`1` to `12`).
- **Radius Tokens**: `rounded-zo-sm` (`6px`), `rounded-zo-md` (`8px`), `rounded-zo-std` (`12px`), `rounded-zo-lg` (`16px`), `rounded-zo-hero` (`20px`), `rounded-full` (`9999px`).
- **Elevation Tokens**: `shadow-zo-surface`, `shadow-zo-elevated`, `shadow-zo-nav`, `shadow-zo-modal`.
- **Motion Tokens**: `duration-zo-fast` (`120ms`), `duration-zo-std` (`180ms`), `duration-zo-panel` (`240ms`), `duration-zo-slow` (`300ms`) with `ease-zo-ease` (`cubic-bezier(0.22, 1, 0.36, 1)`) and `@media (prefers-reduced-motion: reduce)`.
- **Legacy Compatibility**: Existing `pv.*` tokens remain in `tailwind.config.js` until Phase 2–4 migrate legacy pages (`MainLayout`, `HomePage`, `FeaturePages`, `PlayGamePage`).
