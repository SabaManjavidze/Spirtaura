-- ═══════════════════════════════════════════════════════════════════════════
-- SPIRTAURA 2.0 — seed data
-- Products migrated 1:1 from content/products.ts (same slugs, names, ABV,
-- images), plus the Tasting Trio bundle and a gift-box accessory (§5).
--
-- TODO (business owner): every price_gel / stock_qty / size_ml below is a
-- PLACEHOLDER. Replace with real prices, real bottle sizes, and real stock
-- before launch. Short/long descriptions are empty in content/products.ts
-- and remain empty here — fill via the admin area or SQL.
-- ═══════════════════════════════════════════════════════════════════════════

-- ─── Products (from content/products.ts) ────────────────────────────────────

insert into public.products (slug, category, name, short_description, abv, image, sort) values
  ('chacha-classic', 'chacha',
   '{"ka": "ჭაჭა", "en": "Classic Chacha"}',
   '{"ka": "", "en": ""}', 55, '/products/chacha.jpg', 10),
  ('vodka-wheat', 'vodka',
   '{"ka": "ხორბლის არაყი", "en": "Wheat Vodka"}',
   '{"ka": "", "en": ""}', 40, '/products/wheatvodka.jpg', 20),
  ('vodka-barley', 'vodka',
   '{"ka": "ქერის არაყი", "en": "Barley Vodka"}',
   '{"ka": "", "en": ""}', 40, '/products/barleyvodka.jpg', 30),
  ('vodka-corn', 'vodka',
   '{"ka": "სიმინდის არაყი", "en": "Corn Vodka"}',
   '{"ka": "", "en": ""}', 40, '/products/cornvodka.jpg', 40),
  ('gin-tbilisi', 'gin',
   '{"ka": "ჯინი", "en": "Gin"}',
   '{"ka": "", "en": ""}', 43, '/products/gin.png', 50),
  ('absinthe-green', 'absinthe',
   '{"ka": "აბსენტი", "en": "Absinthe"}',
   '{"ka": "", "en": ""}', 65, '/products/absinthe.png', 60),
  ('versus-premium-rye', 'versus',
   '{"ka": "პრემიუმ ჭვავის არაყი", "en": "Versus Premium Rye"}',
   '{"ka": "", "en": ""}', 40, '/products/versus.jpg', 70);

-- Gift-box accessory: cross-sell + post-purchase upsell candidate (§5).
-- TODO (owner): real photo, real name/description, real price.
insert into public.products (slug, category, name, short_description, image, sort) values
  ('gift-box', 'accessory',
   '{"ka": "სასაჩუქრე ყუთი", "en": "Gift Box"}',
   '{"ka": "", "en": ""}', '/products/placeholder.svg', 90);

-- Tasting Trio bundle (§5: curated gift set — chacha + vodka + gin).
insert into public.products (slug, category, name, short_description, image, is_bundle, sort) values
  ('tasting-trio', 'gift',
   '{"ka": "სადეგუსტაციო ტრიო", "en": "Tasting Trio"}',
   '{"ka": "", "en": ""}', '/products/placeholder.svg', true, 80);

-- ─── Variants (placeholder price/size/stock — TODO owner) ───────────────────

insert into public.product_variants (product_id, sku, size_ml, price_gel, stock_qty, is_default)
select p.id, v.sku, v.size_ml, v.price_gel, v.stock_qty, true
from (values
  -- slug                  sku            size_ml  price_gel  stock_qty
  ('chacha-classic',     'SP-CHA-500',    500,     45.00,     24),
  ('vodka-wheat',        'SP-VOW-500',    500,     35.00,     24),
  ('vodka-barley',       'SP-VOB-500',    500,     35.00,     24),
  ('vodka-corn',         'SP-VOC-500',    500,     35.00,     24),
  ('gin-tbilisi',        'SP-GIN-500',    500,     55.00,     24),
  ('absinthe-green',     'SP-ABS-500',    500,     75.00,     12),
  ('versus-premium-rye', 'SP-VER-500',    500,     65.00,     24),
  ('gift-box',           'SP-BOX-1',      null,    15.00,     50)
) as v(slug, sku, size_ml, price_gel, stock_qty)
join public.products p on p.slug = v.slug;

-- Bundle variant: compare_at shows the sum of components so the storefront
-- can render real savings. TODO (owner): real bundle price.
insert into public.product_variants (product_id, sku, price_gel, compare_at_price_gel, stock_qty, is_default)
select p.id, 'SP-TRIO-1', 115.00, 135.00, 12, true
from public.products p where p.slug = 'tasting-trio';

-- ─── Tasting Trio composition ───────────────────────────────────────────────

insert into public.bundle_items (bundle_product_id, component_variant_id, qty)
select b.id, pv.id, 1
from public.products b,
     public.product_variants pv
     join public.products c on c.id = pv.product_id
where b.slug = 'tasting-trio'
  and c.slug in ('chacha-classic', 'vodka-wheat', 'gin-tbilisi');

-- ─── Cross-sells / frequently-bought-together ───────────────────────────────

-- Every spirit suggests the gift box (cross-sell)…
insert into public.cross_sells (product_id, related_product_id, kind, sort)
select p.id, g.id, 'cross_sell', 0
from public.products p, public.products g
where g.slug = 'gift-box'
  and p.category in ('chacha', 'vodka', 'gin', 'absinthe', 'versus');

-- …and the Tasting Trio (frequently bought together).
insert into public.cross_sells (product_id, related_product_id, kind, sort)
select p.id, t.id, 'fbt', 0
from public.products p, public.products t
where t.slug = 'tasting-trio'
  and p.category in ('chacha', 'vodka', 'gin')
  and not p.is_bundle;

-- ─── Intentionally NOT seeded ───────────────────────────────────────────────
-- limited_batches : countdowns must reflect a real limited batch (§2) —
--                   create rows only when one actually exists.
-- reviews         : seeded honestly means written by real customers.
-- discount_codes  : generated by the app (first-order / repeat-customer).
