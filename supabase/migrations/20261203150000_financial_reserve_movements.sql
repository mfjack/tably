create type public.financial_reserve_movement_kind as enum ('initial', 'deposit', 'withdrawal', 'yield');

create table public.financial_reserve_movements (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  reserve_id uuid not null references public.financial_reserves (id) on delete cascade,
  kind public.financial_reserve_movement_kind not null,
  amount numeric(12, 2) not null check (amount > 0),
  moved_on date not null,
  note text check (note is null or char_length(note) <= 300),
  created_by_name text,
  created_at timestamptz not null default now(),
  check (kind <> 'withdrawal' or nullif(trim(note), '') is not null)
);

create index financial_reserve_movements_reserve_id_idx on public.financial_reserve_movements (reserve_id);
create index financial_reserve_movements_organization_id_idx on public.financial_reserve_movements (organization_id);

alter table public.financial_reserve_movements enable row level security;

create policy "financial_reserve_movements: managers all" on public.financial_reserve_movements
  for all to authenticated
  using (public.has_role(organization_id, array['owner', 'manager']::public.member_role[]))
  with check (public.has_role(organization_id, array['owner', 'manager']::public.member_role[]));

create function public.stamp_financial_reserve_movement()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.created_by_name := public.current_operator_name(new.organization_id);
  return new;
end;
$$;

revoke execute on function public.stamp_financial_reserve_movement from public, anon, authenticated;

create trigger financial_reserve_movements_stamp
  before insert on public.financial_reserve_movements
  for each row execute function public.stamp_financial_reserve_movement();

insert into public.financial_reserve_movements (organization_id, reserve_id, kind, amount, moved_on, note)
select organization_id, id, 'initial', amount, (created_at at time zone 'America/Sao_Paulo')::date, 'Valor inicial'
  from public.financial_reserves
 where amount > 0;

alter table public.financial_reserves drop column amount;

create or replace function public.get_reserve_movement_signed_amount(
  p_kind public.financial_reserve_movement_kind,
  p_amount numeric
)
returns numeric
language sql
immutable
set search_path = ''
as $$
  select case when p_kind = 'withdrawal' then -p_amount else p_amount end;
$$;

create or replace function public.get_reported_balance(p_organization_id uuid)
returns numeric
language sql
stable
set search_path = ''
as $$
  with organization as (
    select o.balance_started_at as started_at,
           (o.balance_started_at at time zone o.timezone)::date as started_on,
           public.organization_today(o.id) as today
      from public.organizations o
     where o.id = p_organization_id
  )
  select coalesce((
      select sum(
        case
          when organization.started_at is null then a.opening_balance
          else public.get_financial_account_balance(a.id, organization.today)
        end
      )
        from public.financial_accounts a
       where a.organization_id = p_organization_id
         and not a.is_archived
    ), 0)
    - coalesce((
      select sum(case when m.kind = 'deposit' then m.amount else -m.amount end)
        from public.financial_reserve_movements m
       where m.organization_id = p_organization_id
         and m.kind in ('deposit', 'withdrawal')
         and organization.started_at is not null
         and m.moved_on <= organization.today
         and (
           m.moved_on > organization.started_on
           or (m.moved_on = organization.started_on and m.created_at >= organization.started_at)
         )
    ), 0)
    from organization;
$$;

create or replace function public.get_financial_overview(p_organization_id uuid, p_from date, p_to date)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
declare
  v_today date := public.organization_today(p_organization_id);
  v_overdue_cutoff date;
begin
  if not public.has_role(p_organization_id, array['owner', 'manager']::public.member_role[]) then
    raise exception 'not allowed' using errcode = '42501';
  end if;

  v_overdue_cutoff := case when v_today between p_from and p_to then v_today else p_from end;

  return jsonb_build_object(
    'today', v_today,
    'firstMonthKey', to_char(least(
      v_today,
      (select min(due_date) from public.financial_entries where organization_id = p_organization_id),
      (select min(paid_at) from public.financial_entries where organization_id = p_organization_id)
    ), 'YYYY-MM'),
    'reportedBalance', public.get_reported_balance(p_organization_id),
    'balanceUpdatedAt', (select balance_started_at from public.organizations where id = p_organization_id),
    'reservesTotal', coalesce((
      select sum(public.get_reserve_movement_signed_amount(kind, amount)) from public.financial_reserve_movements where organization_id = p_organization_id
    ), 0),
    'periodExpense', coalesce((
      select sum(paid_amount) from public.financial_entries
       where organization_id = p_organization_id and kind = 'expense'
         and paid_at between p_from and p_to
         and counts_in_balance
    ), 0),
    'periodPaidCount', (
      select count(*) from public.financial_entries
       where organization_id = p_organization_id and kind = 'expense'
         and paid_at between p_from and p_to
         and counts_in_balance
    ),
    'overduePayables', (
      select jsonb_build_object('count', count(*), 'amount', coalesce(sum(amount), 0))
        from public.financial_entries
       where organization_id = p_organization_id and kind = 'expense'
         and paid_at is null and due_date < v_overdue_cutoff
    ),
    'monthPayables', (
      select jsonb_build_object('count', count(*), 'amount', coalesce(sum(amount), 0))
        from public.financial_entries
       where organization_id = p_organization_id and kind = 'expense'
         and paid_at is null and due_date between p_from and p_to
    ),
    'monthFixedExpenses', (
      select jsonb_build_object(
        'count', count(*),
        'amount', coalesce(sum(amount), 0),
        'paidAmount', coalesce(sum(paid_amount) filter (where paid_at is not null), 0),
        'openCount', count(*) filter (where paid_at is null)
      )
        from public.financial_entries
       where organization_id = p_organization_id and kind = 'expense'
         and recurrence_id is not null and due_date between p_from and p_to
    )
  );
end;
$function$;
