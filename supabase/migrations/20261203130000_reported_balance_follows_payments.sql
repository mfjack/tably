create or replace function public.get_reported_balance(p_organization_id uuid)
returns numeric
language sql
stable
set search_path = ''
as $$
  select coalesce(sum(public.get_financial_account_balance(a.id, public.organization_today(p_organization_id))), 0)
    from public.financial_accounts a
   where a.organization_id = p_organization_id
     and not a.is_archived;
$$;
