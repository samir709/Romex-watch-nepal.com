# ROMEX Watch Nepal — Setup

## 1. Database

The project uses Supabase for the product catalog and authenticated admin access.

Run these migrations in Supabase SQL Editor in order:

1. `supabase/migrations/001_romex_v2.sql`
2. `supabase/migrations/002_romex_catalog_taxonomy.sql`
3. `supabase/migrations/003_romex_womens_whatsapp.sql`
4. `supabase/migrations/004_add_six_new_watches.sql`

Migration 003 makes the current catalog women-only and disables the old promotion records.

## 2. Website configuration

Set the Supabase URL and publishable key in `assets/js/config.js`. The publishable key is intended for the browser; server secrets must never be placed in that file.

