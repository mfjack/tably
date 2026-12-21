create function public.release_queue_number_on_cancel()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.organizations
     set last_queue_number = last_queue_number - 1
   where id = new.organization_id
     and last_queue_number = new.queue_number;
  return null;
end;
$$;

revoke execute on function public.release_queue_number_on_cancel from public, anon, authenticated;

create trigger orders_release_queue_number_on_cancel
  after update of status on public.orders
  for each row
  when (old.status <> 'canceled' and new.status = 'canceled' and new.queue_number is not null)
  execute function public.release_queue_number_on_cancel();

create function public.release_order_queue_number(p_organization_id uuid, p_queue_number integer)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_member(p_organization_id) then
    raise exception 'not a member of this organization' using errcode = '42501';
  end if;

  update public.organizations
     set last_queue_number = last_queue_number - 1
   where id = p_organization_id
     and last_queue_number = p_queue_number
     and not exists (
       select 1
         from public.orders
        where organization_id = p_organization_id
          and queue_number = p_queue_number
          and status <> 'canceled'
          and created_at >= coalesce((
            select max(closed_at)
              from public.cash_sessions
             where organization_id = p_organization_id
          ), '-infinity'::timestamptz)
     );
end;
$$;

revoke execute on function public.release_order_queue_number from public, anon;
grant execute on function public.release_order_queue_number to authenticated;
