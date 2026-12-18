# Phase 3.1 — Performance Comparison

| Metric | Phase 3 | Phase 3.1 | Target |
| :--- | :--- | :--- | :--- |
| **Production JS** | `409.15 kB` (`124.84 kB` gzip) | `410.37 kB` (`125.18 kB` gzip) | Maintained |
| **Production CSS** | `53.25 kB` (`10.10 kB` gzip) | `53.23 kB` (`10.04 kB` gzip) | Maintained |
| **Mobile `375×812` Load / LCP / CLS** | `917ms` / `440ms` / `0.0000` | **`855ms`** / **`392ms`** / **`0.0002`** | CLS `<= 0.1` (**Met**) |
| **Desktop `1440×900` Load / LCP / CLS** | `903ms` / `532ms` / `0.0179` | `946ms` / `700ms` / **`0.0380`** | CLS `<= 0.1` (**Met**) |
| **Image Payload** | `3,271 KB` | `3,271 KB` | `< 1.5 MB` deferred to Phase 4 WebP |
| **Console Errors** | `1` (React `fetchPriority` / `favicon`) | **`0`** (Playwright `consoleErrorsCount: 0`) | `0` (**Met**) |
