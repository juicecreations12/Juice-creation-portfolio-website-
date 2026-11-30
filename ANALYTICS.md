# Analytics & Privacy-Safe Lead Attribution Configuration

Juice Creation uses a **cookie-free, privacy-conscious telemetry setup** with zero personal information (PII) collected in page or interaction events.

## 1. Architecture Overview

- **First-Party Cookie-Free Adapter (`src/lib/analytics.ts`)**:
  - Automatically active with zero third-party setup required.
  - Sends lightweight non-PII event beacons via `navigator.sendBeacon` (with `fetch` `keepalive` fallback) to `/api/analytics` (mapped to `/.netlify/functions/analytics` on Netlify).
  - Strictly strips/rejects personal fields (`fullName`, `email`, `whatsappNumber`, message text) and sets **zero cookies**, `localStorage`, or `sessionStorage` keys.
- **Plausible Analytics Hook (Optional)**:
  - Activated automatically when `VITE_PLAUSIBLE_DOMAIN` is configured (for example, `juice-creation.netlify.app`).
  - Loads Plausible's cookieless `script.tagged-events.js` dynamically and forwards the exact same non-PII custom events.

## 2. Tracked Events & Non-PII Attribution

| Event | Trigger | Attributes Stored / Forwarded |
| --- | --- | --- |
| `page_view` | Initial page load or 404 route display | `route` (`/` or `/404`), `source` |
| `project_inspect` | Clicking a project card to open details | `target` (project ID), `source` |
| `project_filter` | Switching project filters | `target` (filter name), `source` |
| `live_site_click` | Clicking Visit Live Site (`LAUNDRY CO.`) | `target` (`laundry-co`), `source` |
| `whatsapp_click` | Clicking any WhatsApp CTA or direct link | `source` (`Contact`, `Modal`, `Experiment`, `FAQ`, `Footer`, `404`), `target` |
| `email_click` | Clicking any studio email link | `source` (`Contact`, `Footer`, `Form`), `target` |
| `social_click` | Clicking studio social profile links (Instagram, X) | `source` (`Contact`, `Footer`), `target` (`instagram`, `x`) |
| `faq_toggle` | Expanding/collapsing an FAQ item | `target` (FAQ ID), `source` (`FAQ`) |
| `form_submit_success` | Server-verified form delivery (`200 OK`) | `source`, `target` (project type) |
| `form_submit_fallback` | API unconfigured (`503`) or submission fallback | `source`, `target` (`not_configured` / `error`) |

## 3. Environment Variables

Set these in Netlify Environment Variables (never expose private API secrets under `VITE_*`):

```bash
# Public site origin (canonical SEO & attribution context)
VITE_SITE_URL="https://juice-creation.netlify.app"

# Optional: Enable Plausible cookieless dashboard reporting
VITE_PLAUSIBLE_DOMAIN="juice-creation.netlify.app"
```
