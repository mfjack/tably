create or replace function public.get_balance_sales_receipts(p_organization_id uuid, p_today date)
returns numeric
language sql
stable
security definer
set search_path = ''
as $$
  with organization as (
    select o.timezone,
           o.balance_started_at as started_at,
           (o.balance_started_at at time zone o.timezone)::date as started_on,
           o.credit_card_settlement_days,
           o.debit_card_settlement_days
      from public.organizations o
     where o.id = p_organization_id
  ),
  receipts as (
    select op.method, op.amount, op.surcharge, op.fee_percent, op.created_at
      from public.order_payments op
      join public.orders o on o.id = op.order_id
     where op.organization_id = p_organization_id
       and op.method in ('credit_card', 'debit_card', 'pix')
       and o.status <> 'canceled'
    union all
    select ae.payment_method, ae.amount, ae.surcharge, ae.fee_percent, ae.created_at
      from public.account_entries ae
     where ae.organization_id = p_organization_id
       and ae.kind = 'payment'
       and ae.payment_method in ('credit_card', 'debit_card', 'pix')
  ),
  settled as (
    select r.amount, r.surcharge, r.fee_percent, r.created_at,
           public.add_business_days(
             (r.created_at at time zone organization.timezone)::date,
             case r.method
               when 'credit_card' then organization.credit_card_settlement_days
               when 'debit_card' then organization.debit_card_settlement_days
               else 0
             end
           ) as settled_on
      from receipts r, organization
     where organization.started_at is not null
       and r.created_at >= organization.started_at - interval '90 days'
  )
  select coalesce(round(sum((s.amount + s.surcharge) * (1 - s.fee_percent / 100)), 2), 0)
    from settled s, organization
   where public.has_role(p_organization_id, array['owner', 'manager']::public.member_role[])
     and s.settled_on <= p_today
     and (s.created_at >= organization.started_at or s.settled_on > organization.started_on);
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
    + case
        when organization.started_at is null then 0
        else public.get_balance_sales_receipts(p_organization_id, organization.today)
      end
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
    'periodSales', public.get_sales_receipts(p_organization_id, p_from, least(p_to, v_today)),
    'pendingSales', coalesce((public.get_pending_receivables(p_organization_id, v_today)->>'amount')::numeric, 0),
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
