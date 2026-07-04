# Supabase setup

The commerce backend (products, inventory, carts, orders, customers, reviews,
admin roles) lives in a Supabase project. The site builds and runs without one
— commerce features just stay disabled — but you need it for anything §4+.

## 1. Create the project

1. https://supabase.com → New project (free tier is fine).
2. Project Settings → API → copy into `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL` — the Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — the `anon` `public` key
   - `SUPABASE_SERVICE_ROLE_KEY` — the `service_role` key (server-only secret)

## 2. Apply the schema

Either with the Supabase CLI:

```sh
npx supabase link --project-ref <your-project-ref>
npx supabase db push          # applies supabase/migrations/*.sql
```

…or paste `migrations/0001_commerce_schema.sql` into the dashboard
SQL editor and run it.

## 3. Seed the catalog

Run `seed.sql` in the SQL editor (or `psql`). It migrates the 7 products from
`content/products.ts` plus the Tasting Trio bundle and a gift-box accessory.

> **TODO (owner):** every price, size, and stock quantity in `seed.sql` is a
> placeholder. Set real values before launch (SQL or the `/admin` area).

## 4. Create the first admin

Sign up through the site (or Dashboard → Authentication → Add user), then:

```sql
update public.profiles set role = 'admin' where email = 'you@example.com';
```

Role escalation is deliberately impossible from the browser — RLS only allows
it via SQL / service role.

## Notes

- All browser access goes through RLS policies defined in the migration.
  Trusted writes (order creation, stock decrement, discount validation,
  payment webhooks) run server-side with the service-role key.
- `orders.age_confirmed` has a DB-level `CHECK` — an order without an explicit
  legal-drinking-age confirmation cannot exist.
- Countdown/scarcity UI reads `limited_batches` — never insert fake rows.
