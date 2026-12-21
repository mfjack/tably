create type public.expense_payment_method as enum ('pix', 'boleto', 'debit_card', 'credit_card', 'bank_transfer', 'cash');

create table public.credit_cards (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 40),
  closing_day smallint not null check (closing_day between 1 and 31),
  due_day smallint not null check (due_day between 1 and 31),
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index credit_cards_organization_id_idx on public.credit_cards (organization_id);

create trigger credit_cards_updated_at
  before update on public.credit_cards
  for each row execute function public.set_updated_at();

alter table public.credit_cards enable row level security;

create policy "credit_cards: managers all" on public.credit_cards
  for all to authenticated
  using (public.has_role(organization_id, array['owner', 'manager']::public.member_role[]))
  with check (public.has_role(organization_id, array['owner', 'manager']::public.member_role[]));

create policy "credit_cards: module access" on public.credit_cards
  as restrictive
  for all
  to authenticated
  using (public.has_any_module_access(organization_id, '{finance}'::public.app_module[]))
  with check (public.has_any_module_access(organization_id, '{finance}'::public.app_module[]));

alter table public.financial_entries
  add column payment_method public.expense_payment_method,
  add column credit_card_id uuid references public.credit_cards (id) on delete restrict,
  add column card_installment_count smallint check (card_installment_count between 1 and 24),
  add column invoice_closing_date date,
  add constraint financial_entries_payment_method_paid check (payment_method is null or paid_at is not null),
  add constraint financial_entries_credit_card_check check (
    case
      when invoice_closing_date is not null then
        credit_card_id is not null
        and kind = 'expense'
        and payment_method is distinct from 'credit_card'
        and card_installment_count is null
      when payment_method = 'credit_card' then
        credit_card_id is not null and card_installment_count is not null and kind = 'expense'
      else credit_card_id is null and card_installment_count is null
    end
  );

create index financial_entries_credit_card_id_idx on public.financial_entries (credit_card_id);

create unique index financial_entries_credit_card_invoice_unique
  on public.financial_entries (credit_card_id, invoice_closing_date)
  where invoice_closing_date is not null;

create table public.credit_card_charges (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  entry_id uuid not null references public.financial_entries (id) on delete cascade,
  credit_card_id uuid not null references public.credit_cards (id) on delete cascade,
  closing_date date not null,
  installment_number smallint not null check (installment_number >= 1),
  amount numeric(12, 2) not null check (amount > 0),
  unique (entry_id, installment_number)
);

create index credit_card_charges_invoice_idx on public.credit_card_charges (credit_card_id, closing_date);
create index credit_card_charges_organization_id_idx on public.credit_card_charges (organization_id);

alter table public.credit_card_charges enable row level security;

create policy "credit_card_charges: managers read" on public.credit_card_charges
  for select to authenticated
  using (
    public.has_role(organization_id, array['owner', 'manager']::public.member_role[])
    and public.has_any_module_access(organization_id, '{finance}'::public.app_module[])
  );

create function public.get_credit_card_closing_in_month(p_closing_day smallint, p_month date)
returns date
language sql
immutable
set search_path = ''
as $$
  select date_trunc('month', p_month)::date
    + (least(
        p_closing_day::integer,
        extract(day from date_trunc('month', p_month) + interval '1 month' - interval '1 day')::integer
      ) - 1);
$$;

create function public.get_credit_card_closing_date(p_closing_day smallint, p_purchased_on date)
returns date
language sql
immutable
set search_path = ''
as $$
  select case
    when p_purchased_on < public.get_credit_card_closing_in_month(p_closing_day, p_purchased_on)
      then public.get_credit_card_closing_in_month(p_closing_day, p_purchased_on)
    else public.get_credit_card_closing_in_month(p_closing_day, (p_purchased_on + interval '1 month')::date)
  end;
$$;

create function public.get_credit_card_due_date(p_due_day smallint, p_closing_date date)
returns date
language sql
immutable
set search_path = ''
as $$
  select case
    when public.get_credit_card_closing_in_month(p_due_day, p_closing_date) > p_closing_date
      then public.get_credit_card_closing_in_month(p_due_day, p_closing_date)
    else public.get_credit_card_closing_in_month(p_due_day, (p_closing_date + interval '1 month')::date)
  end;
$$;

create function public.sync_credit_card_invoice(p_credit_card_id uuid, p_closing_date date)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_card public.credit_cards;
  v_total numeric(12, 2);
begin
  select * into v_card from public.credit_cards where id = p_credit_card_id;
  if not found then
    return;
  end if;

  select coalesce(sum(amount), 0) into v_total
    from public.credit_card_charges
   where credit_card_id = p_credit_card_id
     and closing_date = p_closing_date;

  if v_total = 0 then
    delete from public.financial_entries
     where credit_card_id = p_credit_card_id
       and invoice_closing_date = p_closing_date
       and paid_at is null;
    return;
  end if;

  insert into public.financial_entries (
    organization_id, kind, description, amount, due_date, credit_card_id, invoice_closing_date
  )
  values (
    v_card.organization_id,
    'expense',
    'Fatura ' || v_card.name,
    v_total,
    public.get_credit_card_due_date(v_card.due_day, p_closing_date),
    p_credit_card_id,
    p_closing_date
  )
  on conflict (credit_card_id, invoice_closing_date) where invoice_closing_date is not null
  do update set amount = excluded.amount, description = excluded.description;
end;
$$;

revoke execute on function public.sync_credit_card_invoice from public, anon, authenticated;

create function public.clear_financial_entry_payment_details()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.paid_at is null then
    new.payment_method := null;
    if new.invoice_closing_date is null then
      new.credit_card_id := null;
      new.card_installment_count := null;
    end if;
  elsif new.payment_method is distinct from 'credit_card' and new.invoice_closing_date is null then
    new.credit_card_id := null;
    new.card_installment_count := null;
  end if;
  return new;
end;
$$;

create trigger financial_entries_clear_payment_details
  before insert or update on public.financial_entries
  for each row execute function public.clear_financial_entry_payment_details();

create function public.remove_credit_card_charges(p_entry_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_invoice record;
begin
  for v_invoice in
    delete from public.credit_card_charges
     where entry_id = p_entry_id
    returning credit_card_id, closing_date
  loop
    perform public.sync_credit_card_invoice(v_invoice.credit_card_id, v_invoice.closing_date);
  end loop;
end;
$$;

revoke execute on function public.remove_credit_card_charges from public, anon, authenticated;

create function public.sync_financial_entry_card_charges()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_card public.credit_cards;
  v_first_closing date;
  v_count integer;
  v_base numeric(12, 2);
  v_number integer;
  v_closing date;
begin
  if tg_op = 'UPDATE'
     and old.payment_method is not distinct from new.payment_method
     and old.credit_card_id is not distinct from new.credit_card_id
     and old.card_installment_count is not distinct from new.card_installment_count
     and old.paid_at is not distinct from new.paid_at
     and old.paid_amount is not distinct from new.paid_amount then
    return null;
  end if;

  if tg_op = 'UPDATE' and old.payment_method = 'credit_card' then
    perform public.remove_credit_card_charges(old.id);
  end if;

  if new.payment_method is distinct from 'credit_card' or new.paid_at is null then
    return null;
  end if;

  select * into v_card from public.credit_cards where id = new.credit_card_id;
  v_first_closing := public.get_credit_card_closing_date(v_card.closing_day, new.paid_at);
  v_count := new.card_installment_count;
  v_base := trunc(new.paid_amount / v_count, 2);

  for v_number in 1..v_count loop
    v_closing := public.get_credit_card_closing_in_month(
      v_card.closing_day,
      (v_first_closing + make_interval(months => v_number - 1))::date
    );
    insert into public.credit_card_charges (
      organization_id, entry_id, credit_card_id, closing_date, installment_number, amount
    )
    select new.organization_id, new.id, new.credit_card_id, v_closing, v_number,
           case when v_number = v_count then new.paid_amount - v_base * (v_count - 1) else v_base end
     where (case when v_number = v_count then new.paid_amount - v_base * (v_count - 1) else v_base end) > 0;
    perform public.sync_credit_card_invoice(new.credit_card_id, v_closing);
  end loop;

  return null;
end;
$$;

create trigger financial_entries_sync_card_charges
  after insert or update on public.financial_entries
  for each row execute function public.sync_financial_entry_card_charges();

create function public.release_financial_entry_card_charges()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.invoice_closing_date is not null
     and exists (
       select 1 from public.credit_card_charges
        where credit_card_id = old.credit_card_id
          and closing_date = old.invoice_closing_date
     )
     and exists (select 1 from public.organizations where id = old.organization_id) then
    raise exception 'invoice has charges' using errcode = 'TB060';
  end if;

  if old.payment_method = 'credit_card' then
    perform public.remove_credit_card_charges(old.id);
  end if;

  return old;
end;
$$;

create trigger financial_entries_release_card_charges
  before delete on public.financial_entries
  for each row execute function public.release_financial_entry_card_charges();

create or replace function public.get_financial_account_balance(p_account_id uuid, p_today date)
returns numeric
language sql
stable
set search_path = ''
as $$
  with account as (
    select a.id, a.opening_balance,
           o.balance_started_at as started_at,
           (o.balance_started_at at time zone o.timezone)::date as started_on
      from public.financial_accounts as a
      join public.organizations as o on o.id = a.organization_id
     where a.id = p_account_id
  )
  select account.opening_balance
    + coalesce((
        select sum(case when e.kind = 'income' then e.paid_amount else -e.paid_amount end)
          from public.financial_entries as e
         where e.account_id = account.id
           and e.paid_at is not null
           and e.paid_at <= p_today
           and e.counts_in_balance
           and e.payment_method is distinct from 'credit_card'
           and e.payment_method is distinct from 'cash'
           and (
             account.started_on is null
             or e.paid_at > account.started_on
             or (e.paid_at = account.started_on and e.updated_at >= account.started_at)
           )
      ), 0)
    + coalesce((
        select sum(t.amount)
          from public.financial_transfers as t
         where t.to_account_id = account.id
           and t.transferred_on <= p_today
           and (
             account.started_on is null
             or t.transferred_on > account.started_on
             or (t.transferred_on = account.started_on and t.created_at >= account.started_at)
           )
      ), 0)
    - coalesce((
        select sum(t.amount)
          from public.financial_transfers as t
         where t.from_account_id = account.id
           and t.transferred_on <= p_today
           and (
             account.started_on is null
             or t.transferred_on > account.started_on
             or (t.transferred_on = account.started_on and t.created_at >= account.started_at)
           )
      ), 0)
    from account;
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
    'periodSales', public.get_sales_receipts(p_organization_id, p_from, least(p_to, v_today)),
    'pendingSales', coalesce((public.get_pending_receivables(p_organization_id, v_today)->>'amount')::numeric, 0),
    'periodExpense', coalesce((
      select sum(paid_amount) from public.financial_entries
       where organization_id = p_organization_id and kind = 'expense'
         and paid_at between p_from and p_to
         and counts_in_balance
         and payment_method is distinct from 'credit_card'
    ), 0),
    'periodPaidCount', (
      select count(*) from public.financial_entries
       where organization_id = p_organization_id and kind = 'expense'
         and paid_at between p_from and p_to
         and counts_in_balance
         and payment_method is distinct from 'credit_card'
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

create or replace function public.get_financial_analysis(p_organization_id uuid, p_from date, p_to date, p_horizon_days integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
declare
  v_today date := public.organization_today(p_organization_id);
  v_timezone text;
  v_average_window_days constant integer := 28;
  v_open_weekdays integer[] := public.get_open_weekdays(p_organization_id);
begin
  if not public.has_role(p_organization_id, array['owner', 'manager']::public.member_role[]) then
    raise exception 'not allowed' using errcode = '42501';
  end if;

  if p_horizon_days not between 1 and 180 then
    raise exception 'invalid horizon' using errcode = '22023';
  end if;

  select timezone into v_timezone from public.organizations where id = p_organization_id;

  return jsonb_build_object(
    'today', v_today,
    'sales', (
      with month_orders as (
        select o.id, o.total
          from public.orders o
         where o.organization_id = p_organization_id
           and o.status <> 'canceled'
           and o.paid_at is not null
           and (o.paid_at at time zone v_timezone)::date between p_from and p_to
      )
      select jsonb_build_object(
        'revenue', coalesce((select sum(total) from month_orders), 0)
          - coalesce((
            select sum(op.amount)
              from public.order_payments op
              join month_orders mo on mo.id = op.order_id
             where op.method in ('customer_account', 'cash')
          ), 0)
          + coalesce((
            select sum(e.amount)
              from public.account_entries e
             where e.organization_id = p_organization_id
               and e.kind = 'payment'
               and e.payment_method <> 'cash'
               and (e.created_at at time zone v_timezone)::date between p_from and p_to
          ), 0),
        'orderCount', (select count(*) from month_orders),
        'cost', coalesce((
          select sum(oi.quantity * oi.unit_cost)
            from public.order_items oi
            join month_orders mo on mo.id = oi.order_id
        ), 0),
        'itemsWithoutCost', (
          select count(*)
            from public.order_items oi
            join month_orders mo on mo.id = oi.order_id
           where coalesce(oi.unit_cost, 0) = 0
        )
      )
    ),
    'salesToday', coalesce((
      select sum(op.amount)
        from public.order_payments op
        join public.orders o on o.id = op.order_id
       where o.organization_id = p_organization_id
         and o.status <> 'canceled'
         and o.paid_at is not null
         and op.method not in ('customer_account', 'cash')
         and (o.paid_at at time zone v_timezone)::date = v_today
    ), 0) + coalesce((
      select sum(e.amount)
        from public.account_entries e
       where e.organization_id = p_organization_id
         and e.kind = 'payment'
         and e.payment_method <> 'cash'
         and (e.created_at at time zone v_timezone)::date = v_today
    ), 0),
    'openWeekdays', to_jsonb(v_open_weekdays),
    'averageDailySales', coalesce((
      select sum(sale.amount) / greatest((
          select count(*)
            from generate_series(min(sale.day), v_today - 1, interval '1 day') as day
           where cardinality(v_open_weekdays) = 0
              or extract(isodow from day)::integer = any (v_open_weekdays)
        ), 1)
        from (
          select op.amount, (o.paid_at at time zone v_timezone)::date as day
            from public.order_payments op
            join public.orders o on o.id = op.order_id
           where o.organization_id = p_organization_id
             and o.status <> 'canceled'
             and o.paid_at is not null
             and op.method not in ('customer_account', 'cash')
             and (o.paid_at at time zone v_timezone)::date between v_today - v_average_window_days and v_today - 1
        ) as sale
    ), 0),
    'expensesByCategory', coalesce((
      select jsonb_agg(jsonb_build_object('name', category_name, 'amount', amount) order by amount desc)
        from (
          select coalesce(c.name, 'Sem categoria') as category_name, sum(e.amount) as amount
            from public.financial_entries e
            left join public.financial_categories c on c.id = e.category_id
           where e.organization_id = p_organization_id
             and e.kind = 'expense'
             and e.due_date between p_from and p_to
             and (e.paid_at is null or e.counts_in_balance)
             and e.invoice_closing_date is null
           group by 1
        ) grouped
    ), '[]'::jsonb),
    'otherIncome', coalesce((
      select sum(e.amount)
        from public.financial_entries e
       where e.organization_id = p_organization_id
         and e.kind = 'income'
         and e.source = 'manual'
         and e.due_date between p_from and p_to
    ), 0),
    'balanceToday', public.get_reported_balance(p_organization_id),
    'scheduled', coalesce((
      select jsonb_agg(
        jsonb_build_object('date', due_date, 'income', income, 'expense', expense)
        order by due_date
      )
        from (
          select due_date,
                 coalesce(sum(amount) filter (where kind = 'income'), 0) as income,
                 coalesce(sum(amount) filter (where kind = 'expense'), 0) as expense
            from public.financial_entries
           where organization_id = p_organization_id
             and paid_at is null
             and due_date between v_today and v_today + p_horizon_days
           group by due_date
        ) daily
    ), '[]'::jsonb)
  );
end;
$function$;

CREATE OR REPLACE FUNCTION public.get_income_statement(p_organization_id uuid, p_from date, p_to date)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
declare
  v_timezone text;
begin
  if not public.has_role(p_organization_id, array['owner', 'manager']::public.member_role[]) then
    raise exception 'not allowed' using errcode = '42501';
  end if;

  select timezone into v_timezone from public.organizations where id = p_organization_id;

  return (
    with receipts as (
      select op.amount + op.surcharge as gross, op.fee_percent
        from public.order_payments op
        join public.orders o on o.id = op.order_id
       where op.organization_id = p_organization_id
         and op.method <> 'customer_account'
         and o.status <> 'canceled'
         and (op.created_at at time zone v_timezone)::date between p_from and p_to
      union all
      select ae.amount + ae.surcharge, ae.fee_percent
        from public.account_entries ae
       where ae.organization_id = p_organization_id
         and ae.kind = 'payment'
         and (ae.created_at at time zone v_timezone)::date between p_from and p_to
    ),
    month_orders as (
      select o.id
        from public.orders o
       where o.organization_id = p_organization_id
         and o.status <> 'canceled'
         and o.paid_at is not null
         and (o.paid_at at time zone v_timezone)::date between p_from and p_to
    ),
    category_totals as (
      select coalesce(c.name, 'Sem categoria') as name,
             e.kind,
             coalesce(c.dre_group, case when e.kind = 'income' then 'other_income' else 'administrative' end::public.dre_group) as dre_group,
             sum(e.amount) as amount
        from public.financial_entries e
        left join public.financial_categories c on c.id = e.category_id
       where e.organization_id = p_organization_id
         and e.due_date between p_from and p_to
         and e.counts_in_balance
         and e.invoice_closing_date is null
       group by 1, 2, 3
    )
    select jsonb_build_object(
      'grossSales', coalesce((select round(sum(gross), 2) from receipts), 0),
      'cardFees', coalesce((select round(sum(gross * fee_percent / 100), 2) from receipts), 0),
      'orderCount', (select count(*) from month_orders),
      'recipeCost', coalesce((
        select round(sum(oi.quantity * oi.unit_cost), 2)
          from public.order_items oi
          join month_orders mo on mo.id = oi.order_id
      ), 0),
      'stockLosses', coalesce((
        select round(sum(sl.quantity * sl.unit_cost), 2)
          from public.stock_losses sl
         where sl.organization_id = p_organization_id
           and sl.loss_date between p_from and p_to
      ), 0),
      'itemsWithoutCost', (
        select count(*)
          from public.order_items oi
          join month_orders mo on mo.id = oi.order_id
         where coalesce(oi.unit_cost, 0) = 0
      ),
      'categories', coalesce((
        select jsonb_agg(
          jsonb_build_object('name', name, 'kind', kind, 'group', dre_group, 'amount', amount)
          order by amount desc
        )
          from category_totals
      ), '[]'::jsonb)
    )
  );
end;
$function$;
