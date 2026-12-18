# Phase 3 — Performance Comparison

## 1. Production Bundle Size (`vite build`)

| Artifact | Phase 2 | Phase 3 | Delta |
| :--- | :--- | :--- | :--- |
| `dist/assets/index-*.js` | `515.36 kB` (`160.97 kB` gzip) | **`409.15 kB`** (`124.84 kB` gzip) | **`-106.21 kB`** (`-36.13 kB` gzip) |
| `dist/assets/index-*.css` | `58.17 kB` (`10.65 kB` gzip) | **`53.25 kB`** (`10.10 kB` gzip) | **`-4.92 kB`** (`-0.55 kB` gzip) |

- Removing `framer-motion` from `HomePage.jsx` eliminated `~106 kB` of production JS.

## 2. Homepage Runtime Metrics (`/`)

| Viewport | Phase 2 Load / LCP / CLS | Phase 3 Load / LCP / CLS | Image Payload |
| :--- | :--- | :--- | :--- |
| Mobile `375×812` | `939ms` / `548ms` / `0.2275` | `917ms` / **`440ms`** / **`0.0000`** | `3,271 KB` (`8` images, down from `5,588 KB` / `16` images, **`-41.5%`**) |
| Desktop `1440×900` | `917ms` / `824ms` / `0.2451` | `903ms` / **`532ms`** / **`0.0179`** | `3,271 KB` (`8` images, **`-41.5%`**) |

- **CLS Target (`<= 0.1`)**: **Met** (`0.0000` mobile, `0.0179` desktop).
- **Image Payload Note**: Initial homepage image transfer dropped by `41.5%` (`5,588 KB` -> `3,271 KB`), but remains above the `1.5 MB` ideal target because the underlying `banner.jpg` files in `public/games/*/banner.jpg` and `public/banners/` are `360–564 KB` each. Converting these to WebP/AVIF is scheduled for Phase 4.
