# AARAM — Wear Your Comfort

Official e-commerce storefront for **AARAM** — unisex everyday streetwear, heavyweight combed cotton T-shirts, and structured headwear.

## Tech Stack

- **Vite + React 18 + TypeScript**
- **Tailwind CSS** (custom sand/camel/brown theme tokens)
- **Framer Motion** (reveal animations, layout tabs, drawers)
- **React Router v6** (code-split routes)
- **Lenis** (smooth scrolling with `prefers-reduced-motion` support)
- **Lucide React** (stroke 1.5/1.75 icons)

## Routes

- `/` — Home (Hero, Trust Strip, Creative Collection, Where Style Meets Comfort, Trending Products, Brand Story & Mission/Vision, Why Choose AARAM, CTA Band)
- `/shop` — Filterable & sortable product catalog (`All`, `T-Shirts`, `Caps`)
- `/product/:slug` — Product detail gallery, hover zoom, swatches, sizes, quantity stepper, WhatsApp order & JSON-LD structured data
- `/about` — Brand story and fabric philosophy
- `/contact` — Validated inquiry form (WhatsApp / email) and direct support channels
- `/refund-policy`, `/terms`, `/privacy` — Long-form legal pages with sticky desktop table of contents

## Local Development

```bash
npm install
npm run dev
```

## Production Build & Preview

```bash
npm run build
npm run preview
```

## Contact

- **WhatsApp / Phone:** +91 8762765882
- **Email:** navonmesaecommerce@gmail.com
