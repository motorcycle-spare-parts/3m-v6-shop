-- Edit invoices and bills at any time.
-- Run this once in Supabase > SQL Editor.
-- (Run goods-status.sql first if you have not already.)

-- 1. Edit an invoice (customer, currency, items, discount, fee, goods status).
--    Payments already received are not changed.
create or replace function public.admin_update_invoice(
  p_token text, p_number text, p_customer_id integer, p_currency text,
  p_discount numeric, p_other_fee numeric, p_other_note text,
  p_items jsonb, p_status text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare inv int; it jsonb; pn text;
begin
  perform public._g_staff(p_token);
  select id into inv from invoices where number = p_number;
  if inv is null then raise exception 'Invoice not found.'; end if;
  if p_customer_id is null then raise exception 'Choose the customer.'; end if;
  if jsonb_array_length(coalesce(p_items,'[]')) = 0 then raise exception 'Add at least one item.'; end if;
  if coalesce(p_status,'') not in ('collected','not_collected') then
    raise exception 'Choose collected or not collected.';
  end if;

  update invoices
     set customer_id = p_customer_id,
         currency = p_currency,
         discount = coalesce(p_discount,0),
         other_fee = coalesce(p_other_fee,0),
         other_fee_note = p_other_note,
         goods_status = p_status
   where id = inv;

  delete from invoice_items where invoice_id = inv;
  for it in select * from jsonb_array_elements(p_items) loop
    select trim(coalesce(brand,'') || ' ' || name) into pn
      from products where id = (it->>'product_id')::int;
    insert into invoice_items(invoice_id, product_id, description, quantity, unit_price)
    values (inv, (it->>'product_id')::int, pn,
            (it->>'quantity')::numeric, (it->>'unit_price')::numeric);
  end loop;

  return jsonb_build_object('ok', true);
exception when others then
  return jsonb_build_object('ok', false, 'error', sqlerrm);
end $function$;

-- 2. Open one bill for editing
create or replace function public.admin_get_bill(p_token text, p_bill_id integer)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare b bills%rowtype;
begin
  perform public._g_staff(p_token);
  select * into b from bills where id = p_bill_id;
  if not found then raise exception 'Bill not found.'; end if;
  return jsonb_build_object('ok', true,
    'bill', to_jsonb(b),
    'items', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from bill_items x where x.bill_id = b.id));
exception when others then
  return jsonb_build_object('ok', false, 'error', sqlerrm);
end $function$;

-- 3. Edit a bill (supplier, date, currency, notes, items)
create or replace function public.admin_update_bill(
  p_token text, p_bill_id integer, p_supplier_id integer, p_date date,
  p_currency text, p_notes text, p_items jsonb)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare it jsonb;
begin
  perform public._g_staff(p_token);
  if not exists (select 1 from bills where id = p_bill_id) then raise exception 'Bill not found.'; end if;
  if p_supplier_id is null then raise exception 'Choose the supplier.'; end if;
  if jsonb_array_length(coalesce(p_items,'[]')) = 0 then raise exception 'Add at least one item.'; end if;

  update bills
     set supplier_id = p_supplier_id,
         bill_date = coalesce(p_date, bill_date),
         currency = p_currency,
         notes = p_notes
   where id = p_bill_id;

  delete from bill_items where bill_id = p_bill_id;
  for it in select * from jsonb_array_elements(p_items) loop
    insert into bill_items(bill_id, product_id, quantity, cost_price)
    values (p_bill_id, (it->>'product_id')::int,
            (it->>'quantity')::numeric, (it->>'cost_price')::numeric);
  end loop;

  return jsonb_build_object('ok', true);
exception when others then
  return jsonb_build_object('ok', false, 'error', sqlerrm);
end $function$;
