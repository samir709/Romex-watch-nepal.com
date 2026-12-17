# ROMEX Watch Nepal — Setup

## 1. Database

The project uses Supabase for the product catalog and authenticated admin access.

Run these migrations in Supabase SQL Editor in order:

1. `supabase/migrations/001_romex_v2.sql`
2. `supabase/migrations/002_romex_catalog_taxonomy.sql`
3. `supabase/migrations/003_romex_womens_whatsapp.sql`
4. `supabase/migrations/004_add_six_new_watches.sql`
5. `supabase/migrations/005_emerald_green_collection.sql`

Migration 003 makes the current catalog women-only and disables the old promotion records.

## 2. Website configuration

Set the Supabase URL and publishable key in `assets/js/config.js`. The publishable key is intended for the browser; server secrets must never be placed in that file.

## 3. Customer ordering

The current storefront does not use an online payment gateway.

Customers click **Buy now on WhatsApp** on a product page. The generated WhatsApp message includes:

- Watch name
- Product code
- Current selling price
- Quantity
- Product page URL
- Product image URL

The customer and ROMEX team can then confirm availability, delivery details and payment/QR instructions directly in WhatsApp.

A normal WhatsApp click-to-chat link cannot automatically attach an image file. The image URL is therefore included in the message; on a public website WhatsApp may also show a link preview.

## 4. Admin

Open `admin.html` and sign in using the Supabase Auth admin account.

The dashboard lets you manage:

- Watches
- Collection
- MRP
- Discount percentage
- Automatically calculated selling price
- Stock
- Product images
- Product descriptions
- Active/archive state

The catalog is women-only, so new products are automatically saved with `gender = women`.

For pricing:

- Enter MRP and `0%` discount → customer price equals MRP and no MRP is crossed out.
- Enter MRP and a percentage → selling price is calculated automatically from MRP and the percentage.

## 5. Main pages

- `index.html` — ROMEX women’s storefront
- `product.html` — individual watch page and WhatsApp Buy Now
- `collection.html` — Royal Gold, Rose Classic, Silver Classic and Emerald Green collections
- `cart.html` — optional multi-watch selection with WhatsApp ordering
- `checkout.html` — legacy route that now redirects the customer toward WhatsApp ordering
- `admin.html` — authenticated owner dashboard
- `about.html`, `warranty.html`, `faqs.html`, `privacy.html`, `terms.html`, `shipping.html` — company/legal information

## 6. Customer reviews

The review section uses the Firebase Firestore live-listener mechanism. Configure `assets/js/firebase-config.js` when the Firebase review project is ready.

## 7. Hosting

The `romex-site` folder is a static frontend and can be hosted on GitHub Pages or another static host. Supabase remains responsible for the product/admin data.


## 8. Six additional watches

The six watches supplied on 2026-12-13 are included as products R-10 through R-15.
Their prices are Rs. 4,500, Rs. 4,000, Rs. 5,000, Rs. 3,800, Rs. 6,000 and
Rs. 6,500 respectively. Their photos are stored under
`assets/images/new-products/`.

Run `supabase/migrations/004_add_six_new_watches.sql` in the Supabase SQL Editor
to publish the products to the live catalog. Stock is initialized to zero because
stock quantities were not provided; update each product's stock in the Admin
dashboard before taking orders.


## 9. Emerald Green collection

The Emerald Green collection contains R-14, R-17, R-18, R-22 and R-24. Run
`supabase/migrations/005_emerald_green_collection.sql` in the Supabase SQL
Editor to allow the green collection value and sync these five watches to the
live product catalog. The ROMEX Admin collection selector includes Emerald Green.
