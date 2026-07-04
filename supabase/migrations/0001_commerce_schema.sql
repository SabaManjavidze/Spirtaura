-- ═══════════════════════════════════════════════════════════════════════════
-- SPIRTAURA 2.0 — commerce schema (milestone 2)
-- Apply with: supabase db push   (or paste into the dashboard SQL editor)
-- ═══════════════════════════════════════════════════════════════════════════

-- ─── Enums ──────────────────────────────────────────────────────────────────

create type product_category as enum
  ('chacha', 'vodka', 'gin', 'absinthe', 'versus', 'gift', 'accessory');

create type order_status    as enum ('pending', 'paid', 'fulfilled', 'cancelled');
create type payment_method  as enum ('tbc_ipay', 'bank_transfer', 'cod');
create type cart_status     as enum ('open', 'converted', 'abandoned');
create type discount_kind   as enum ('first_order', 'repeat_customer', 'manual');
create type cross_sell_kind as enum ('cross_sell', 'fbt');
create type user_role       as enum ('customer', 'admin');

-- ─── Shared trigger: keep updated_at current ───────────────────────────────

create function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ─── Catalog ────────────────────────────────────────────────────────────────

-- Mirrors the typed shape of content/products.ts so the seed is mechanical.
-- name / short_description / long_description are {"ka": "...", "en": "..."}.
create table public.products (
  id                uuid primary key default gen_random_uuid(),
  slug              text not null unique,
  category          product_category not null,
  name              jsonb not null,
  short_description jsonb not null default '{"ka": "", "en": ""}',
  long_description  jsonb,
  abv               numeric(4,1),
  image             text not null,
  is_bundle         boolean not null default false,
  active            boolean not null default true,
  sort              integer not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create trigger products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- Price and stock live on variants (spec: "variant/size").
-- price_gel NULL means the owner has not set a price yet; the storefront
-- hides the buy button for such variants instead of showing a fake price.
create table public.product_variants (
  id                   uuid primary key default gen_random_uuid(),
  product_id           uuid not null references public.products(id) on delete cascade,
  sku                  text unique,
  size_ml              integer,
  price_gel            numeric(10,2) check (price_gel is null or price_gel >= 0),
  compare_at_price_gel numeric(10,2) check (compare_at_price_gel is null or compare_at_price_gel >= 0),
  stock_qty            integer not null default 0 check (stock_qty >= 0),
  is_default           boolean not null default false,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

create index product_variants_product_idx on public.product_variants(product_id);

create trigger product_variants_updated_at
  before update on public.product_variants
  for each row execute function public.set_updated_at();

-- Components of a bundle product (e.g. the Tasting Trio gift set).
create table public.bundle_items (
  bundle_product_id    uuid not null references public.products(id) on delete cascade,
  component_variant_id uuid not null references public.product_variants(id) on delete restrict,
  qty                  integer not null default 1 check (qty > 0),
  primary key (bundle_product_id, component_variant_id)
);

-- Cross-sell ("you may also like") and FBT ("frequently bought together").
create table public.cross_sells (
  product_id         uuid not null references public.products(id) on delete cascade,
  related_product_id uuid not null references public.products(id) on delete cascade,
  kind               cross_sell_kind not null default 'cross_sell',
  sort               integer not null default 0,
  primary key (product_id, related_product_id, kind),
  check (product_id <> related_product_id)
);

-- The ONLY legal data source for countdown timers / limited-batch UI (§2:
-- scarcity must be real). No row => no countdown rendered.
create table public.limited_batches (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid not null references public.products(id) on delete cascade,
  label         jsonb not null,          -- {"ka": "...", "en": "..."}
  ends_at       timestamptz not null,
  qty_total     integer check (qty_total is null or qty_total > 0),
  qty_remaining integer check (qty_remaining is null or qty_remaining >= 0),
  active        boolean not null default true,
  created_at    timestamptz not null default now()
);

create index limited_batches_product_idx on public.limited_batches(product_id);

-- ─── Customers ──────────────────────────────────────────────────────────────

create table public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  email      text,
  full_name  text,
  phone      text,
  role       user_role not null default 'customer',
  created_at timestamptz not null default now()
);

-- Auto-create a profile row on signup.
create function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─── Discounts / email capture (CRO, §5) ───────────────────────────────────

create table public.discount_codes (
  code             text primary key,
  kind             discount_kind not null,
  percent_off      numeric(5,2) check (percent_off is null or (percent_off > 0 and percent_off <= 100)),
  amount_off_gel   numeric(10,2) check (amount_off_gel is null or amount_off_gel > 0),
  min_subtotal_gel numeric(10,2),
  expires_at       timestamptz,
  max_uses         integer,
  used_count       integer not null default 0,
  active           boolean not null default true,
  created_at       timestamptz not null default now(),
  check (percent_off is not null or amount_off_gel is not null)
);

-- Emails captured by the exit-intent / scroll-depth first-order offer.
create table public.email_captures (
  id            uuid primary key default gen_random_uuid(),
  email         text not null unique,
  source        text not null,           -- 'exit_intent' | 'scroll_depth' | ...
  discount_code text references public.discount_codes(code),
  created_at    timestamptz not null default now()
);

-- ─── Carts ──────────────────────────────────────────────────────────────────

-- DB carts are for logged-in users (guests use localStorage, merged on login).
-- email + abandoned_email_sent_at drive the ~1h abandoned-cart nudge.
create table public.carts (
  id                      uuid primary key default gen_random_uuid(),
  user_id                 uuid references auth.users(id) on delete cascade,
  email                   text,
  status                  cart_status not null default 'open',
  abandoned_email_sent_at timestamptz,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

create unique index one_open_cart_per_user
  on public.carts(user_id) where (status = 'open' and user_id is not null);

create trigger carts_updated_at
  before update on public.carts
  for each row execute function public.set_updated_at();

create table public.cart_items (
  id         uuid primary key default gen_random_uuid(),
  cart_id    uuid not null references public.carts(id) on delete cascade,
  variant_id uuid not null references public.product_variants(id) on delete cascade,
  qty        integer not null check (qty > 0),
  created_at timestamptz not null default now(),
  unique (cart_id, variant_id)
);

-- ─── Orders ─────────────────────────────────────────────────────────────────

create sequence public.order_number_seq start 1001;

create table public.orders (
  id               uuid primary key default gen_random_uuid(),
  order_number     text not null unique
                     default ('SP-' || nextval('public.order_number_seq')),
  user_id          uuid references auth.users(id) on delete set null,
  email            text not null,
  phone            text not null,
  customer_name    text not null,
  shipping_address text not null,
  city             text not null,
  region           text,
  shipping_zone    text not null,        -- slug into content/shipping.ts
  shipping_fee_gel numeric(10,2) not null default 0,
  subtotal_gel     numeric(10,2) not null,
  discount_gel     numeric(10,2) not null default 0,
  total_gel        numeric(10,2) not null,
  discount_code    text references public.discount_codes(code),
  payment_method   payment_method not null,
  status           order_status not null default 'pending',
  -- Legal requirement (§2): checkout cannot create an order without an
  -- explicit legal-drinking-age confirmation. Enforced at the DB level.
  age_confirmed    boolean not null check (age_confirmed),
  is_gift          boolean not null default false,
  gift_message     text,
  customer_note    text,
  tbc_payment_id   text,
  created_at       timestamptz not null default now(),
  paid_at          timestamptz,
  fulfilled_at     timestamptz,
  cancelled_at     timestamptz
);

create index orders_user_idx on public.orders(user_id);
create index orders_status_idx on public.orders(status);

-- Snapshot of what was bought at the price it was bought for.
create table public.order_items (
  id             uuid primary key default gen_random_uuid(),
  order_id       uuid not null references public.orders(id) on delete cascade,
  variant_id     uuid references public.product_variants(id) on delete set null,
  product_slug   text not null,
  product_name   jsonb not null,
  size_ml        integer,
  unit_price_gel numeric(10,2) not null,
  qty            integer not null check (qty > 0)
);

create index order_items_order_idx on public.order_items(order_id);

-- ─── Reviews (§5: real review system, moderated) ────────────────────────────

create table public.reviews (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products(id) on delete cascade,
  user_id     uuid references auth.users(id) on delete set null,
  author_name text not null,
  rating      integer not null check (rating between 1 and 5),
  body        text,
  approved    boolean not null default false,
  created_at  timestamptz not null default now()
);

create index reviews_product_idx on public.reviews(product_id);

-- ═══════════════════════════════════════════════════════════════════════════
-- Row Level Security
--
-- Writes that need trust (orders, payments, stock decrement, email capture,
-- discount validation) go through server routes using the SERVICE ROLE key,
-- which bypasses RLS. Policies below only define what browsers may do with
-- the anon/authenticated keys.
-- ═══════════════════════════════════════════════════════════════════════════

create function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

alter table public.products        enable row level security;
alter table public.product_variants enable row level security;
alter table public.bundle_items    enable row level security;
alter table public.cross_sells     enable row level security;
alter table public.limited_batches enable row level security;
alter table public.profiles        enable row level security;
alter table public.discount_codes  enable row level security;
alter table public.email_captures  enable row level security;
alter table public.carts           enable row level security;
alter table public.cart_items      enable row level security;
alter table public.orders          enable row level security;
alter table public.order_items     enable row level security;
alter table public.reviews         enable row level security;

-- Catalog: public read (inactive products only visible to admins).
create policy "products readable" on public.products
  for select using (active or public.is_admin());
create policy "products admin write" on public.products
  for all using (public.is_admin()) with check (public.is_admin());

create policy "variants readable" on public.product_variants
  for select using (true);
create policy "variants admin write" on public.product_variants
  for all using (public.is_admin()) with check (public.is_admin());

create policy "bundle items readable" on public.bundle_items
  for select using (true);
create policy "bundle items admin write" on public.bundle_items
  for all using (public.is_admin()) with check (public.is_admin());

create policy "cross sells readable" on public.cross_sells
  for select using (true);
create policy "cross sells admin write" on public.cross_sells
  for all using (public.is_admin()) with check (public.is_admin());

create policy "active batches readable" on public.limited_batches
  for select using (active or public.is_admin());
create policy "batches admin write" on public.limited_batches
  for all using (public.is_admin()) with check (public.is_admin());

-- Profiles: own row (admins can read all).
create policy "profiles read own" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
create policy "profiles update own" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid() and role = 'customer');
-- role escalation only via service role / SQL, never from the browser

-- Discount codes: never readable from the browser (validated server-side).
create policy "discount codes admin" on public.discount_codes
  for all using (public.is_admin()) with check (public.is_admin());

-- Email captures: server-side inserts only; admins may review.
create policy "email captures admin read" on public.email_captures
  for select using (public.is_admin());

-- Carts: owner CRUD (logged-in users only; guest carts never touch the DB).
create policy "carts owner" on public.carts
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid());

create policy "cart items owner" on public.cart_items
  for all using (
    exists (select 1 from public.carts c
            where c.id = cart_id and (c.user_id = auth.uid() or public.is_admin()))
  )
  with check (
    exists (select 1 from public.carts c
            where c.id = cart_id and c.user_id = auth.uid())
  );

-- Orders: customers read their own; creation happens server-side only.
create policy "orders read own" on public.orders
  for select using (user_id = auth.uid() or public.is_admin());
create policy "orders admin update" on public.orders
  for update using (public.is_admin()) with check (public.is_admin());

create policy "order items read own" on public.order_items
  for select using (
    exists (select 1 from public.orders o
            where o.id = order_id and (o.user_id = auth.uid() or public.is_admin()))
  );

-- Reviews: everyone reads approved ones; authors see their own;
-- logged-in users may submit (always lands unapproved); admins moderate.
create policy "reviews read approved" on public.reviews
  for select using (approved or user_id = auth.uid() or public.is_admin());
create policy "reviews insert own" on public.reviews
  for insert with check (user_id = auth.uid() and approved = false);
create policy "reviews admin write" on public.reviews
  for update using (public.is_admin()) with check (public.is_admin());
create policy "reviews admin delete" on public.reviews
  for delete using (public.is_admin());
