# Phase 1 — Performance Comparison (Before vs. After)

## 1. Production Bundle Size (`vite build`)

| Artifact | Phase 0 Baseline | Phase 1 After | Delta |
| :--- | :--- | :--- | :--- |
| `dist/index.html` | `0.79 kB` (`0.46 kB` gzip) | `0.80 kB` (`0.46 kB` gzip) | `+0.01 kB` |
| `dist/assets/index-*.css` | `49.57 kB` (`8.73 kB` gzip) | `60.93 kB` (`11.00 kB` gzip) | `+11.36 kB` (`+2.27 kB` gzip) |
| `dist/assets/index-*.js` | `501.50 kB` (`158.00 kB` gzip) | `501.80 kB` (`158.14 kB` gzip) | **`+0.30 kB`** (`+0.14 kB` gzip) |

- **Note**: `DesignSystemPreview.jsx` is lazy-loaded under `import.meta.env.DEV` and excluded from `dist/` (`0` bytes in production).

## 2. Runtime Web Vitals (Vite Dev Server)

| Route & Viewport | Phase 0 Load / LCP / CLS | Phase 1 Load / LCP / CLS | Image Payload |
| :--- | :--- | :--- | :--- |
| `/` Mobile `375×812` | `815ms` / `484ms` / `0.2093` | `981ms` / `596ms` / `0.2215` | `5,588 KB` (unchanged) |
| `/` Desktop `1440×900` | `884ms` / `908ms` / `0.3242` | `909ms` / `736ms` / **`0.1050`** | `5,588 KB` (unchanged) |
| `/dev/design-system` Mobile `375×812` | — | `930ms` / `356ms` / **`0.0000`** | `0 KB` |

- The new **ZO Fusion** design system preview achieves **`0.0000` CLS** on mobile (`375×812`). Homepage image/CLS optimization (`< 0.1` target) is scheduled for Phase 2 & Phase 4.
