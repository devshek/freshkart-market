# FreshKart Market

FreshKart delivery platform
Build
- Replace the template home page with a polished, mobile-first FreshKart storefront, using a forest-green and lime palette, curated food photography, product categories, and realistic sample products.
- Add working product browsing, cart, guest checkout, confirmation, and order tracking. Persist cart and locally placed demo orders in browser storage.
- Add distinct admin and delivery sign-in screens and responsive mock dashboards, with separate demo access and frontend-only role gates.
- Keep mock data and API-ready service interfaces separate from page presentation; do not add Cloud, a database, or a separate backend.
- Add separate routes, app-specific page metadata, and focused tests for cart/order behavior; validate the main guest purchase and dashboard access flows.
Technical details
- Preserve TanStack Start file-based routing and existing shadcn controls; define the visual system in `src/styles.css`.
- Use localStorage only for the requested frontend prototype (cart, demo orders, and demo portal session); keep mock services swappable for a future REST API.
- Record the initial app structure in `AGENTS.md` and maintain a lean root `roadmap.md` until implementation is complete.

Locked:
- Existing codebase from freshkart-order-orbit-main.zip with TanStack Start file-based routes and forest-green/lime theme in `src/styles.css`.
- Routes:
  - `/` (`src/routes/index.tsx`): Mobile-first FreshKart storefront with top banner, location selector, hero, freshness guarantees, categories, bestsellers, benefits, how-it-works, Chennai delivery zones, FAQ, footer.
  - `/products` (`src/routes/products.tsx`): Filterable catalog with search, category pills, weight selector (250g, 500g, 1kg), dynamic price calculation.
  - `/cart` (`src/routes/cart.tsx`): Shopping basket, quantity adjustments, free delivery threshold indicator (free above ₹499), summary.
  - `/checkout` (`src/routes/checkout.tsx`): Pure guest checkout with name, phone, address, landmark, delivery notes, and Cash on Delivery.
  - `/order-confirmation` (`src/routes/order-confirmation.tsx`): Confirmation with generated order ID, 30-min delivery estimate, address summary, and tracking link.
  - `/track-order` (`src/routes/track-order.tsx`): 6-stage order tracking pipeline (Order Placed -> Confirmed -> Preparing -> Ready for Pickup -> Out for Delivery -> Delivered) with mobile lookup.
  - `/admin/login` & `/admin/dashboard` (`src/routes/admin/`): Admin demo portal (`admin@freshkart.in` / `admin123`) with role gate, KPI cards, order management, rider dispatch, cut inventory controls, and delivery area toggles.
  - `/delivery/login` & `/delivery/dashboard` (`src/routes/delivery/`): Delivery partner portal (`rider@freshkart.in` / `rider123`) with active/completed orders, customer call shortcut (`tel:`), Google Maps routing, and status advancement.
- Data service layer in `src/lib/shop.ts` separating API-ready mock services (`shopServices`) from UI components.
- Unit tests in `src/test/app-routing.test.tsx` verifying route matching, cart pricing, guest order placement, and staff auth gates.

Open:
- Ready to swap `src/lib/shop.ts` mock functions for REST API calls to a future Python Flask and MongoDB Atlas backend.

build a real working app, not a clickable prototype; the screen and kit files show layout, content and look (a wireframe's, structure only) and are never code to copy. The screens are the moments the user designed, not the whole product. Before building, walk through each flow as its user would and design what the pictures leave out, as a product designer would for this product: the steps a flow needs to finish and how the app responds to what the user does, including the moments its users will actually run into, like waiting on something or finding nothing yet. Add nothing a user of this product would never meet, and keep an app the user wants simple, simple. Never leave a step the product's core flows need as "coming soon", unless the brief says the user chose to. Where such a step needs an outside service, build every part up to it and say in your reply what's left to connect. Fill product gaps only, never a look the design set: an added step reuses the UI kit's tokens, chrome and parts and the nearest designed screen's layout, with no new visual direction. Look at every screen's picture before writing code; design.md says which picture or sheet holds each screen. Open the UI kit's shells and parts HTML for the header, tab bar, composer and components, not only its tokens. Use each finished screen's copy exactly as design.md lists it; never invent copy for one. A wireframe under design.md's Wireframes gives structure only: build it in the design's look, as design.md says. The screens' photos are placeholders for the mockups only: replace every photo design.md lists with the user's own upload for it, else as design.md says (a photo without people re-composed with imagegen--edit_image from it as a reference, a photo of people generated from its brief and never from the photo), and ship no set photo or its URL. For a design that came with no design.md, every photo on assets.lovable.dev or images.unsplash.com is a set photo: replace it with the user's own upload for it, else a new image generated for its slot, any person in it one who doesn't exist, never from the photo or a picture showing it. Build and check each screen at the canvas it was drawn at: phone 393×764, tablet landscape 1133×744, tablet portrait 744×1133, desktop 1280×832. After building, screenshot the app at those sizes and states, compare each finished screen with its picture, and fix every visual difference you didn't choose; check a wireframe's screen against its structure, never its grey look. End your reply with "Changed from the mockups": each deliberate change and why, and "Added beyond the mockups": each step, state or interaction you built that no screen shows.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/f89a1278-a909-4863-a9ec-51786a284dae).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
