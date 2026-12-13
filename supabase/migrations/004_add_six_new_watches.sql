-- Add the six new ROMEX watches supplied on 2026-12-13.
-- Stock is initialized to 0 because quantities were not provided.
-- Update stock from the ROMEX Admin dashboard before accepting orders.

insert into public.products
  (id,code,name,mrp,price,stock,discount,featured,active,images,specs,description,collection,gender)
values
('romex-10','R-10','Romex Silver Blue Dial',4500,4500,0,0,false,true,'["assets/images/new-products/watch-1-1.webp", "assets/images/new-products/watch-1-2.webp", "assets/images/new-products/watch-1-3.webp"]'::jsonb,'{}'::jsonb,'A polished silver-tone bracelet paired with a deep blue dial.','silver','women'),
('romex-11','R-11','Romex Gold Champagne Dial',4000,4000,0,0,false,true,'["assets/images/new-products/watch-2-1.webp", "assets/images/new-products/watch-2-2.webp"]'::jsonb,'{}'::jsonb,'A gold-tone bracelet and warm champagne dial create a classic look.','gold','women'),
('romex-12','R-12','Romex Two-Tone White Dial',5000,5000,0,0,false,true,'["assets/images/new-products/watch-3-1.webp", "assets/images/new-products/watch-3-2.webp", "assets/images/new-products/watch-3-3.webp"]'::jsonb,'{}'::jsonb,'A two-tone bracelet paired with a clean white dial.','gold','women'),
('romex-13','R-13','Romex Silver Pink Dial',3800,3800,0,0,false,true,'["assets/images/new-products/watch-4-1.webp", "assets/images/new-products/watch-4-2.webp", "assets/images/new-products/watch-4-3.webp"]'::jsonb,'{}'::jsonb,'A silver-tone bracelet with a vivid pink dial.','silver','women'),
('romex-14','R-14','Romex Gold Green Dial',6000,6000,0,0,false,true,'["assets/images/new-products/watch-5-1.webp", "assets/images/new-products/watch-5-2.webp"]'::jsonb,'{}'::jsonb,'A gold-tone bracelet paired with a distinctive green dial.','gold','women'),
('romex-15','R-15','Romex Two-Tone Classic Dial',6500,6500,0,0,false,true,'["assets/images/new-products/watch-6-1.webp", "assets/images/new-products/watch-6-2.webp"]'::jsonb,'{}'::jsonb,'A two-tone bracelet and light dial for a versatile everyday style.','gold','women')
on conflict (id) do update set
  code=excluded.code,
  name=excluded.name,
  mrp=excluded.mrp,
  price=excluded.price,
  discount=0,
  featured=false,
  active=true,
  images=excluded.images,
  specs=excluded.specs,
  description=excluded.description,
  collection=excluded.collection,
  gender=excluded.gender,
  updated_at=now();
