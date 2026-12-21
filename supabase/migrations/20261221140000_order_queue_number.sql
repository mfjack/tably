alter table public.organizations
  add column last_queue_number integer not null default 0;

alter table public.orders
  add column queue_number integer check (queue_number > 0);

create function public.assign_order_queue_number()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.organizations
     set last_queue_number = last_queue_number + 1
   where id = new.organization_id
  returning last_queue_number into new.queue_number;
  return new;
end;
$$;

revoke execute on function public.assign_order_queue_number from public, anon, authenticated;

create trigger orders_assign_queue_number
  before insert on public.orders
  for each row execute function public.assign_order_queue_number();

create function public.reset_queue_number_on_cash_close()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.organizations
     set last_queue_number = 0
   where id = new.organization_id;
  return null;
end;
$$;

revoke execute on function public.reset_queue_number_on_cash_close from public, anon, authenticated;

create trigger cash_sessions_reset_queue_number
  after update of closed_at on public.cash_sessions
  for each row
  when (old.closed_at is null and new.closed_at is not null)
  execute function public.reset_queue_number_on_cash_close();

with open_sessions as (
  select distinct on (organization_id) organization_id, opened_at
    from public.cash_sessions
   where closed_at is null
   order by organization_id, opened_at desc
),
numbered as (
  select o.id, o.organization_id,
         row_number() over (partition by o.organization_id order by o.created_at, o.number) as queue_number
    from public.orders o
    join open_sessions s on s.organization_id = o.organization_id
   where o.created_at >= s.opened_at
)
update public.orders o
   set queue_number = numbered.queue_number
  from numbered
 where numbered.id = o.id;

update public.organizations org
   set last_queue_number = numbered.last_number
  from (
    select organization_id, max(queue_number) as last_number
      from public.orders
     where queue_number is not null
     group by organization_id
  ) numbered
 where numbered.organization_id = org.id;
