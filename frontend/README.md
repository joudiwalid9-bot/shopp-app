# Tag — shop frontend

A React (Vite) storefront + admin panel for the shop-app Express/MongoDB backend.

## Design

A boutique apparel identity ("Tag") built around a physical **hang-tag** motif: the
logo and every price is a little stamped tag with a punched hole, set in a mono
typeface. Sage-tinted paper, deep bottle green, a restrained brass accent.
Type is Fraunces (display) + Inter (UI) + Spline Sans Mono (prices/data).
Light and dark themes via CSS variables and `matchMedia`.

## Stack

- React 18 + Vite 5
- React Router (routing + `useParams`)
- Context API + `localStorage` (auth, cart, wishlist, theme)
- axios (API client with bearer-token interceptor)
- Recharts + Chart.js (admin dashboard charts)
- Plain CSS with custom properties (no UI framework)

## Prerequisites

The backend (in the parent folder) and its MongoDB must be running:

```bash
# from the project root (one level up)
docker compose up -d        # MongoDB
npm run dev                 # Express API on http://localhost:3000
```

## Install & run

```bash
npm install
npm run dev                 # http://localhost:5173
```

The dev server proxies `/api` and `/uploads` to the backend, so the app talks to
it same-origin (no CORS setup needed in development). If the backend runs on a
different origin, set it before starting:

```bash
# bash
VITE_API_TARGET=http://localhost:3100 npm run dev
```

## Production build

```bash
npm run build               # outputs to dist/
npm run preview
```

For a production build that calls a remote API (no dev proxy), set in `.env`:

```
VITE_API_URL=https://api.example.com/api
VITE_UPLOADS_URL=https://api.example.com
```

## Features wired to the backend

- **Auth** — register, login, logout, token persistence, auto-refresh via `/auth/me`,
  role-aware navigation, protected + admin-only routes.
- **Catalog** — product grid with pagination, category/subcategory filters, name
  search, newest-first; product detail (`/product/:id`) with stock/availability.
- **Ratings & comments** — rate 0–5 (registered), live average; paginated comments,
  post as a logged-in user.
- **Wishlist** — add/remove, dedicated page (registered users).
- **Cart** — add, view, clear, totals (registered users).
- **Checkout & orders** — place an order with a delivery address (cash only),
  paginated history (`/orders`), order detail with **PDF invoice download**,
  customer-side cancel (when allowed).
- **Admin** — dashboard (total sales, order counts, top sellers) with a Recharts
  bar chart and a Chart.js doughnut; product CRUD (with image upload) and
  category/subcategory management.

## Notes / limitations

- The backend cart exposes **add / view / clear** only (no per-line remove or
  quantity edit endpoint), so the cart page offers "Clear cart" rather than
  per-item removal. Add a `DELETE /api/cart/:itemId` (and a quantity update) on
  the backend if you want finer cart control, and I can wire it up.
- Product `size` is a single value per product (the backend model), so the detail
  page shows the piece's size rather than a size picker.
- Invoices are fetched as an authenticated blob and downloaded (the endpoint is
  owner/admin-only, so a plain link wouldn't carry the token).
