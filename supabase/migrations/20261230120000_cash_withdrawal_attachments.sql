drop function public.add_cash_movement(uuid, public.cash_movement_kind, numeric, text);

create function public.add_cash_movement(p_organization_id uuid, p_kind public.cash_movement_kind, p_amount numeric, p_note text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_session_id uuid;
  v_movement_id uuid;
  v_entry_id uuid;
  v_note text := nullif(trim(p_note), '');
  v_today date;
  v_actor_name text;
begin
  if not public.is_member(p_organization_id) then
    raise exception 'not a member of this organization' using errcode = '42501';
  end if;

  if p_kind = 'withdrawal' and v_note is null then
    raise exception 'withdrawal reason is required' using errcode = '22023';
  end if;

  select id into v_session_id
    from public.cash_sessions
   where organization_id = p_organization_id
     and closed_at is null
   for update;

  if v_session_id is null then
    raise exception 'cash register is closed' using errcode = 'TB017';
  end if;

  if p_kind = 'withdrawal'
     and round(p_amount, 2) > (public.build_cash_session_summary(v_session_id) ->> 'expectedCash')::numeric then
    raise exception 'withdrawal exceeds cash in drawer' using errcode = 'TB050';
  end if;

  v_actor_name := public.current_actor_name(p_organization_id);

  insert into public.cash_movements (
    organization_id, session_id, kind, amount, note, created_by_name
  )
  values (
    p_organization_id, v_session_id, p_kind, round(p_amount, 2), v_note, v_actor_name
  )
  returning id into v_movement_id;

  if p_kind <> 'withdrawal' then
    return null;
  end if;

  v_today := public.organization_today(p_organization_id);

  insert into public.financial_entries (
    organization_id, kind, description, amount, due_date, account_id,
    paid_at, paid_amount, notes, created_by_name, paid_by_name
  )
  values (
    p_organization_id,
    'expense',
    left(v_note, 120),
    round(p_amount, 2),
    v_today,
    (select id from public.financial_accounts
      where organization_id = p_organization_id
        and not is_archived
      order by created_at
      limit 1),
    v_today,
    round(p_amount, 2),
    'Retirada do caixa',
    v_actor_name,
    v_actor_name
  )
  returning id into v_entry_id;

  update public.cash_movements
     set financial_entry_id = v_entry_id
   where id = v_movement_id;

  return v_entry_id;
end;
$function$;

revoke execute on function public.add_cash_movement from public, anon;
grant execute on function public.add_cash_movement to authenticated;

create function public.can_attach_cash_withdrawal_document(
  p_organization_id uuid,
  p_entry_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_member(p_organization_id)
     and exists (
       select 1
         from public.cash_movements m
        where m.organization_id = p_organization_id
          and m.financial_entry_id = p_entry_id
          and m.kind = 'withdrawal'
          and m.created_by = auth.uid()
          and m.created_at > now() - interval '1 hour'
     );
$$;

revoke execute on function public.can_attach_cash_withdrawal_document from public, anon;
grant execute on function public.can_attach_cash_withdrawal_document to authenticated;

create function public.can_upload_cash_withdrawal_document(p_object_name text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_folders text[] := storage.foldername(p_object_name);
begin
  return public.can_attach_cash_withdrawal_document(
    v_folders[1]::uuid,
    v_folders[2]::uuid
  );
exception
  when invalid_text_representation then
    return false;
end;
$$;

revoke execute on function public.can_upload_cash_withdrawal_document from public, anon;
grant execute on function public.can_upload_cash_withdrawal_document to authenticated;

create policy "financial documents: cash withdrawal upload"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'financial-documents'
    and public.can_upload_cash_withdrawal_document(name)
  );

create function public.add_cash_withdrawal_attachments(
  p_organization_id uuid,
  p_entry_id uuid,
  p_attachments jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.can_attach_cash_withdrawal_document(p_organization_id, p_entry_id) then
    raise exception 'cannot attach to this withdrawal' using errcode = '42501';
  end if;

  if jsonb_typeof(p_attachments) <> 'array'
     or jsonb_array_length(p_attachments) = 0
     or exists (
       select 1
         from jsonb_array_elements(p_attachments) attachment
        where coalesce(attachment ->> 'path', '') not like p_organization_id::text || '/' || p_entry_id::text || '/%'
           or length(trim(coalesce(attachment ->> 'fileName', ''))) not between 1 and 200
     ) then
    raise exception 'invalid attachments' using errcode = '22023';
  end if;

  insert into public.financial_entry_attachments (organization_id, entry_id, path, file_name)
  select p_organization_id, p_entry_id, attachment ->> 'path', trim(attachment ->> 'fileName')
    from jsonb_array_elements(p_attachments) attachment;
end;
$$;

revoke execute on function public.add_cash_withdrawal_attachments from public, anon;
grant execute on function public.add_cash_withdrawal_attachments to authenticated;
