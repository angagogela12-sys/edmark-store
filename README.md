# Rooted Wellness store

A Next.js shop with a database (Supabase), PayFast payment, and a private page at `/admin` for orders, products, prices, photos and stock.

## Before opening

1. **Database.** Create a Supabase project and run `supabase/schema.sql` in its SQL editor. It is safe to run twice.
2. **Settings.** Copy `.env.example` to `.env.local` and fill it in. Set the same values where the site is hosted. The repository is public, so never commit real values.
3. **Products.** Sign in at `/admin`, set real names, prices and photos, and hide anything you don't sell. The starting products and prices are samples. A product with no price can't be bought.
4. **PayFast.** Keep `PAYFAST_SANDBOX=true`, place a test order on the hosted site, and check that it turns to "Paid" by itself. Only then set it to `false`.
5. **Email.** Fill in the Resend settings, then check that the PayFast test order sends both emails.

## Good to know

- Phone, WhatsApp, email and social links at the bottom of the page live in `lib/contact.ts`. Empty ones are not shown.
- Newsletter sign-ups are in the `shop_subscribers` table in Supabase. Nothing sends newsletters yet.
- Stock is held when an order is placed. Orders not paid within two hours are cancelled, and their stock put back, the next time someone orders.
- Shop pages are shared by all visitors and refreshed at most once a minute; saving a product refreshes them at once.
- PayFast is the only way to pay. There is no direct bank transfer, and only PayFast's own confirmation marks an order as paid.
- Prices come from the database, never from the customer's browser.
- The photos in `public/photos` are Creative Commons and need the credits on `/photo-credits`.
- The moving green liquid is `public/motion/ink.js`. Slow devices, and people who switch motion off, see a still picture.

Run it with `npm install` and `npm run dev`.
