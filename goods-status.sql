-- 1. Every invoice gets a goods status (old invoices become "collected")
alter table invoices
  add column if not exists goods_status text not null default 'collected';

alter table invoices drop constraint if exists invoices_goods_status_check;
alter table invoices
  add constraint invoices_goods_status_check
  check (goods_status in ('collected','not_collected'));

-- 2. Change the status of one invoice
create or replace function public.admin_set_goods_status(p_token text, p_number text, p_status text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
begin
  perform public._g_staff(p_token);
  if p_status not in ('collected','not_collected') then
    raise exception 'Choose collected or not collected.';
  end if;
  update invoices set goods_status = p_status where number = p_number;
  if not found then raise exception 'Invoice not found.'; end if;
  return jsonb_build_object('ok', true);
exception when others then
  return jsonb_build_object('ok', false, 'error', sqlerrm);
end $function$;

-- 3. List the status of all invoices (used by the invoice lists)
create or replace function public.admin_invoice_goods_statuses(p_token text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
begin
  perform public._g_staff(p_token);
  return jsonb_build_object('ok', true,
    'rows', (select coalesce(jsonb_object_agg(number, goods_status), '{}'::jsonb) from invoices));
exception when others then
  return jsonb_build_object('ok', false, 'error', sqlerrm);
end $function$;
