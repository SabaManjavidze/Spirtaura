-- Atomic stock adjustment helpers used by order placement (service role).
-- decrement_stock returns false (and changes nothing) when stock is
-- insufficient, so placeOrder can compensate already-decremented items.

create function public.decrement_stock(v_variant_id uuid, v_qty integer)
returns boolean language plpgsql as $$
begin
  update public.product_variants
     set stock_qty = stock_qty - v_qty
   where id = v_variant_id
     and stock_qty >= v_qty;
  return found;
end $$;

create function public.restore_stock(v_variant_id uuid, v_qty integer)
returns void language plpgsql as $$
begin
  update public.product_variants
     set stock_qty = stock_qty + v_qty
   where id = v_variant_id;
end $$;
