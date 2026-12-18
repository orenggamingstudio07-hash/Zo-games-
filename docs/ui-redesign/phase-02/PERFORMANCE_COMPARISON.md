# Phase 2 — Homepage Performance Comparison

## 1. Production Bundle Size (`vite build`)

| Artifact | Phase 1 | Phase 2 | Delta |
| :--- | :--- | :--- | :--- |
| `dist/assets/index-*.js` | `501.80 kB` (`158.14 kB` gzip) | `515.36 kB` (`160.97 kB` gzip) | `+13.56 kB` (`+2.83 kB` gzip) |
| `dist/assets/index-*.css` | `60.93 kB` (`11.00 kB` gzip) | `58.17 kB` (`10.65 kB` gzip) | **`-2.76 kB`** (`-0.35 kB` gzip) |

## 2. Homepage Runtime Metrics (`/`)

| Viewport | Phase 0 Load / LCP / CLS | Phase 2 Load / LCP / CLS | Image Payload | Console / Net Errors |
| :--- | :--- | :--- | :--- | :--- |
| Mobile `375×812` | `815ms` / `484ms` / `0.2093` | `939ms` / `548ms` / `0.2275` | `5,588 KB` | `0` / `0` |
| Desktop `1440×900` | `884ms` / `908ms` / `0.3242` | `917ms` / `824ms` / **`0.2451`** | `5,588 KB` | `0` / `0` |

- Zero new console errors, zero failed network requests. Homepage image optimization and skeleton-to-hero CLS elimination are scheduled for Phases 3 & 4.
