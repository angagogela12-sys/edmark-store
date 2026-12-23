# Rooted Wellness store

A Next.js shop with a database (Supabase), PayFast and EFT payment, and a private page at `/admin` for orders, products, prices, photos and stock.

## Before opening

1. **Database.** Create a Supabase project and run `supabase/schema.sql` in its SQL editor. It is safe to run twice.
2. **Settings.** Copy `.env.example` to `.env.local` and fill it in. Set the same values where the site is hosted. The repository is public, so never commit real values.
3. **Products.** Sign in at `/admin`, set real names, prices and photos, and hide anything you don't sell. The starting products and prices are samples. A product with no price can't be bought.
4. **PayFast.** Keep `PAYFAST_SANDBOX=true`, place a test order on the hosted site, and check that it turns to "Paid" by itself. Only then set it to `false`.
5. **EFT and email.** Fill in `EFT_DETAILS` and the Resend settings, then place one EFT order to check both.

## Good to know

- Stock is held when an order is placed. Cancelling the order in `/admin` puts it back, so cancel PayFast orders that were never paid.
- Prices come from the database, never from the customer's browser.
- The photos in `public/photos` are Creative Commons and need the credits on `/photo-credits`.
- The moving green liquid is `public/motion/ink.js`. Slow devices, and people who switch motion off, see a still picture.

Run it with `npm install` and `npm run dev`.
