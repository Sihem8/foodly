# Foodly

Foodly is a responsive restaurant ordering experience built as a portfolio project. Customers can explore a live menu, add dishes to a persistent cart, enter delivery details, and submit an order. A protected admin area is included for restaurant operations.

## Features

- Live restaurant menu powered by Supabase, with demo dishes shown if the menu cannot load.
- Category browsing, search, product details, and cart quantity controls.
- Product serving sizes, category-matched add-ons, live price updates, and per-item preparation notes.
- A first-order `FOODLY20` offer with server-validated 20% discount.
- Homepage feature cards, a welcome offer panel, and a mobile app preview.
- Cart contents saved in the browser so they survive a refresh.
- Checkout with Tunisian phone number validation, governorate selection, delivery details, and cash on delivery.
- Order submission through the `place_foodly_order` Supabase RPC and an order confirmation page.
- French, English, and Arabic interface support, including right-to-left layout.
- Protected admin routes for managing restaurant orders and menu data.
- Responsive layouts for mobile, tablet, and desktop.

## Built with

- React 19 and Vite
- React Router
- Supabase JavaScript client
- Lucide React icons
- Plain CSS

## Run locally

1. Install Node.js and npm.
2. Install the project dependencies:

   ```sh
   npm install
   ```

3. Create a `.env` file in the project root with your Supabase project URL and public client key:

   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
   ```

   The app also accepts `VITE_SUPABASE_PUBLISHABLE_KEY` in place of `VITE_SUPABASE_ANON_KEY`.

4. Start the development server:

   ```sh
   npm run dev
   ```

5. Create a production build with `npm run build`, or preview one with `npm run preview`.

## Supabase setup

The client expects these public tables and fields:

- `restaurants`: `id`, `slug` (the restaurant slug is `foodly`).
- `categories`: `id`, `restaurant_id`, `name`, `name_fr`, `name_ar`, `sort_order`, `is_active`.
- `products`: `id`, `restaurant_id`, `category_id`, names and descriptions, `price`, `image_url`, `is_available`, and `created_at`.

Public visitors need `SELECT` privileges and suitable row-level security policies for the restaurant, active categories, and available products. Checkout calls a Postgres RPC named `place_foodly_order`. Apply `supabase/migrations/20261207_order_item_customizations.sql` in the Supabase SQL Editor to validate serving sizes and add-ons, calculate their price adjustments on the server, save per-item preparation notes, and apply the first-order `FOODLY20` discount. Add-ons are enabled for burger, pizza, pasta, and sandwich categories. Review the SQL before applying it and back up important data first.

The admin menu editor requires `supabase/migrations/20261207_admin_menu_management.sql`. It keeps public menu access read-only and permits `owner` and `admin` profiles to add, edit, and hide FOODLY products. Run `supabase/migrations/20261207_foodly_order_tracking.sql` to enable customer order tracking. Optional sample dishes with image URLs are in `supabase/seed_foodly_products.sql`.

Set the same `VITE_` variables in **Vercel → Project Settings → Environment Variables** for each deployment environment, then redeploy. Vite embeds these values during the build. Only use the Supabase public/anon key in this browser app; never expose a service-role key.

## Project structure

```text
src/
  components/   Shared navigation, product, and route components
  context/      Language and cart state
  data/         Demo products and interface translations
  lib/          Supabase client configuration
  pages/        Storefront, cart, checkout, confirmation, and admin pages
  styles/       Global responsive styles
```

