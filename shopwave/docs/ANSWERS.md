# Architecture and answers

## 1. Architecture

```
UI (pages + components)
   |
   |-- server state  -> TanStack Query (cache, dedupe, polling)
   |-- cart state    -> useReducer + two contexts (state / actions)
   |-- local UI state -> useState inside the component
   |
API layer (src/api) -> REST calls + a realtime channel
```

Rule of thumb: server data lives in the query cache, only things the user owns (the cart) live in our own store. Pages are split by route, shared UI lives in `components`.

## 2. Reusable components
`ProductCard`, `ProductImage`, `PriceBlock`, `StockBadge`, `Stars`, `Modal`, `Tabs`, `QtyStepper` and `VirtualGrid` take plain props and know nothing about the API. `Modal` powers both the quick view and the cart drawer, `VirtualGrid` takes a `renderItem` function so it can show any item type.

## 3. Rendering performance
- `ProductCard` is wrapped in `memo`, and `onAdd` is a stable `useCallback`, so a price change on one product only re-renders that card.
- Cart context is split in two: components that only need `addItem` (cards) don't re-render when the cart changes.
- The search input uses `useDeferredValue` so typing stays smooth while the list filters.

## 4. State management
No big global store. Query cache for server data, a small reducer for the cart and a tiny context for the wishlist (both persisted in localStorage), the URL for filters (category, search, sort, stock) so results can be shared and the back button works, local state for everything else.

## 5. Caching and deduplication
React Query gives one in-flight request per query key. If 20 components ask for product 7 at the same moment, one request goes out (there is a test for this). `staleTime` controls how long cached data counts as fresh.

## 6. Virtualization
`VirtualGrid` renders only the rows near the viewport (plus a small overscan) out of 1200 products. Items are absolutely positioned inside a container with the full height, so the scrollbar still behaves normally.

## 7. Rendering strategy
The app is a client-rendered SPA with route-level code splitting, skeleton loaders, lazy-loaded images with fixed sizes, a `preconnect` to the image host, and a lightweight loading shell in `index.html`. For a real public store with SEO needs I would move product and listing pages to Next.js: server-render (or ISR) the page, ship the product JSON in the HTML, and hydrate on the client. The React Query setup here carries over directly (`dehydrate` / `HydrationBoundary`).

## 8. Responsive
Grid column count is computed from the container width. The header search wraps below the logo on phones, the product page, checkout and quick view stack to one column, and the filters become a vertical list. Dark mode follows the system setting and can be toggled.

## 9. Accessibility
Skip link, landmarks, focus-trapped dialogs that close on Escape and return focus, keyboard-friendly tabs (arrow keys), `aria-pressed` on toggles, (`header`, `nav`, `main`), labelled form fields, visible focus ring, `aria-live` regions for price/stock changes and cart messages, `aria-posinset` / `aria-setsize` on virtualized items, descriptive button labels, and `prefers-reduced-motion` support.

## 10. Testing
Vitest + Testing Library. Covers the cart reducer, product card behaviour, virtualization, and the query logic (dedupe, conditional fetch, stale-response protection). Run with `npm test`.

---

## Critical challenge: 10,000 people looking at a product that just changed price

The goal is accurate data without calling the API on every click. This project does it in layers:

1. **Push for the hot path.** A realtime channel (WebSocket/SSE in production, a timer here) sends `{id, price, stock, version}` when something changes. We write it straight into the query cache with `setQueryData`, so every component showing that product updates with zero extra requests.
2. **Short-lived polling as a safety net.** The product page polls every 15s, only while the tab is visible, and refetches on window focus. If the push connection drops, users still recover quickly.
3. **Conditional requests.** The poll sends the version it already has. If nothing changed, the server answers "not modified" with no body (like an `ETag` / `304`). Cheap for the server and for 10,000 users.
4. **Right HTTP caching.** On the real backend, product JSON should use `Cache-Control: no-cache` (or a few seconds of `max-age` with `stale-while-revalidate`) plus an `ETag`, so the browser always validates instead of serving old data. Long-lived caching is only for static assets with hashed filenames.
5. **Version checks stop stale overwrites.** Updates only apply if their `version` is newer. A slow response can't overwrite a newer pushed price.
6. **Checkout never trusts the cache.** The checkout page uses `staleTime: 0` and refetches on mount. The order request includes the price the user saw; the server rejects it if the price changed, and the UI shows the new total. The server is always the source of truth for money.
7. **Server side:** put a CDN with short TTLs in front of the product API and use request collapsing, so 10,000 viewers become a handful of origin requests.

---

## Advanced concepts

**Reconciliation.** When state changes, React builds a new virtual tree and diffs it against the previous one. Different element type means rebuild that subtree; same type means update props. Lists use `key` to match items between renders, which is why we key products by id and never by array index.

**Hydration.** After server-rendered HTML arrives, React attaches event handlers and state to the existing DOM instead of recreating it. The client's first render must match the server HTML, otherwise you get a hydration mismatch (for example from `Date.now()` or `localStorage` read during render).

**Memoization.** `memo` skips re-rendering a component if props are the same, `useMemo` caches a computed value, `useCallback` keeps a function reference stable. They only help when props are actually stable, and they cost a bit themselves, so use them where renders are measurably expensive (like the product card list), not everywhere.

**Code splitting.** Breaking the bundle into several files so the browser downloads only what a page needs. Here: vendor chunks via Vite config and one chunk per route.

**Lazy loading.** Loading code or content only when needed. `React.lazy` + `Suspense` load the product, cart and checkout pages on demand, and the recommendations block loads after the main product content.

**Race conditions.** Two async things finish in the wrong order, such as a slow old response arriving after a newer one. Handled by React Query (it ignores outdated queries when the key changes), by version comparisons before writing to the cache, and by disabling the order button while a mutation is running.

**Optimistic updates.** Update the UI immediately, then confirm with the server and roll back on failure. The cart does this: the item appears instantly, and if the stock check fails the quantity is reverted and a message is announced.

**Core Web Vitals.**
- LCP (loading): keep the main content light, split code, size images properly, preload what's above the fold.
- INP (interactivity): keep handlers fast, virtualize big lists, defer non-urgent work (`useDeferredValue`).
- CLS (visual stability): reserve space for content (fixed card heights, fixed image sizes) so nothing jumps while data loads.
