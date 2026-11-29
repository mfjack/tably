create or replace function public.rename_order_customer(
  p_order_id uuid,
  p_customer_name text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
  v_customer_name text;
begin
  select * into v_order from public.orders where id = p_order_id for update;

  if not found or not public.is_member(v_order.organization_id) then
    raise exception 'order not found' using errcode = 'P0002';
  end if;

  if v_order.paid_at is not null or v_order.status = 'canceled' then
    raise exception 'order is closed' using errcode = 'TB003';
  end if;

  if nullif(trim(p_customer_name), '') is null or length(trim(p_customer_name)) > 60 then
    raise exception 'invalid customer name' using errcode = '22023';
  end if;

  v_customer_name := public.build_table_customer_name(v_order.table_number, p_customer_name);

  if lower(v_customer_name) <> lower(coalesce(v_order.customer_name, ''))
     and public.is_customer_name_in_use(v_order.organization_id, v_customer_name) then
    raise exception 'customer name already in use' using errcode = 'TB002';
  end if;

  update public.orders
     set customer_name = v_customer_name
   where id = p_order_id;
end;
$$;

revoke execute on function public.rename_order_customer from public, anon;
grant execute on function public.rename_order_customer to authenticated;
