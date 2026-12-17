-- Add the Emerald Green collection and sync all five green-dial watches.
-- Safe to run once after migrations 001-004. Existing prices and stock are preserved.

alter table public.products
  drop constraint if exists products_collection_check;

alter table public.products
  add constraint products_collection_check
  check (collection in ('gold', 'rose', 'silver', 'green'));

insert into public.products
  (id, code, name, mrp, price, stock, discount, featured, active,
   images, specs, description, collection, gender)
values
  ('romex-14', 'R-14', 'Hume Gold Green', 6000, 6000, 0, 0, false, true,
   '["assets/images/new-products/watch-5-2.webp","assets/images/new-products/watch-5-1.webp"]'::jsonb,
   '{"Dial":"Green sunray","Strap":"Gold-tone bracelet","Movement":"Quartz"}'::jsonb,
   'A deep green sunray dial with a polished gold-tone bracelet.',
   'green', 'women'),
  ('romex-17', 'R-17', 'Hume Green Classic', 5800, 5800, 0, 0, false, true,
   '["assets/images/new-products/watch-8-1.webp","assets/images/new-products/watch-8-2.webp"]'::jsonb,
   '{"Dial":"Green","Strap":"Gold-tone bracelet","Movement":"Quartz"}'::jsonb,
   'A clean green dial paired with a bright gold-tone bracelet.',
   'green', 'women'),
  ('romex-18', 'R-18', 'Romex Green Crystal', 3800, 3800, 0, 0, false, true,
   '["assets/images/new-products/watch-9-1.webp"]'::jsonb,
   '{"Dial":"Green with crystal markers","Strap":"Gold-tone bracelet","Movement":"Quartz"}'::jsonb,
   'A rich green dial with crystal hour markers and a gold-tone bracelet.',
   'green', 'women'),
  ('romex-22', 'R-22', 'Geneva Green Square', 6000, 6000, 0, 0, false, true,
   '["assets/images/new-products/watch-13-1.webp","assets/images/new-products/watch-13-2.webp"]'::jsonb,
   '{"Dial":"Green","Case":"Square","Strap":"Gold-tone bracelet","Movement":"Quartz"}'::jsonb,
   'A square green dial with a matching gold-tone bracelet.',
   'green', 'women'),
  ('romex-24', 'R-24', 'Romex Emerald Classic', 4000, 4000, 0, 0, false, true,
   '["assets/images/new-products/watch-15-1.webp","assets/images/new-products/watch-15-2.webp"]'::jsonb,
   '{"Dial":"Green sunray","Strap":"Gold-tone bracelet","Movement":"Quartz"}'::jsonb,
   'A simple green sunray dial finished with a curved gold-tone bracelet.',
   'green', 'women')
on conflict (id) do update set
  code = excluded.code,
  name = excluded.name,
  images = excluded.images,
  specs = excluded.specs,
  description = excluded.description,
  collection = excluded.collection,
  gender = excluded.gender,
  active = true,
  updated_at = now();

create index if not exists products_collection_idx
  on public.products (collection)
  where active = true;
