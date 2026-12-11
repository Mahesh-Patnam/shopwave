# Shopwave

A realistic e-commerce frontend: live prices and stock, cart drawer, quick view, wishlist, filters, product gallery, dark mode and a checkout flow. React + Vite, with a built-in mock API so no backend is needed.

## Run it

```bash
npm install
npm run dev
```

Open the link Vite prints (usually http://localhost:5173). You need an internet connection for the product photos (they come from loremflickr). If an image fails to load, a category placeholder shows instead.

```bash
npm test         # run the tests once
npm run build    # production build in /dist
npm run preview  # serve the build locally
```

## Things to try

- Browse the home page, filter by category, sort, drag the max price slider, search with the box in the header
- Hover a card and use Quick view, tap the heart to save items (header heart opens your wishlist)
- Add items: the toast confirms, the cart icon opens the drawer with the free-delivery progress bar
- Open a product: gallery thumbnails, quantity, PIN code delivery check, tabs for details, specs and reviews
- Click "simulate a backend price change" on a product page to see live price updates without a reload
- Toggle dark mode from the header

## Folders

- `src/api` - mock backend, query options, realtime sync
- `src/store` - cart and wishlist state
- `src/components` - reusable UI (cards, modal, tabs, grid, drawer...)
- `src/pages` - Home, ProductPage, CheckoutPage
- `src/hooks`, `src/utils` - small helpers
- `src/__tests__` - tests
- `docs/ANSWERS.md` - architecture and written answers

## Hosting on GitHub Pages

The app uses a hash router and a relative base path, so it works under a repo sub-path. Run `npm run build` and publish the `dist` folder.
