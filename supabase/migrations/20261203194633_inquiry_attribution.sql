-- Historical leads have no known acquisition. The existing lead UUID is the CRM reconciliation key.
alter table public.leads
  add column acquisition_channel text,
  add column acquisition_source text,
  add column landing_path text;

create table public.inquiry_whatsapp_clicks (
  id uuid primary key,
  created_at timestamptz not null default now(),
  context text not null,
  page_path text not null,
  acquisition_channel text not null,
  acquisition_source text not null,
  landing_path text not null
);
create index inquiry_whatsapp_clicks_created_ix on public.inquiry_whatsapp_clicks (created_at);
alter table public.inquiry_whatsapp_clicks enable row level security;
revoke all on public.inquiry_whatsapp_clicks from public, anon, authenticated;
grant select, insert on public.inquiry_whatsapp_clicks to service_role;

-- Count an action only once, including network retries. Use the existing private throttle table.
-- The keyed IP bucket is ephemeral and never appears on an event or a CRM record.
create function public.record_inquiry_whatsapp_click(
  p_id uuid, p_bucket text, p_context text, p_page_path text,
  p_channel text, p_source text, p_landing_path text
) returns boolean language plpgsql security invoker set search_path = '' as $$
declare
  affected integer;
begin
  if p_bucket !~ '^wa:[a-f0-9]{64}$' then
    raise exception 'Invalid rate-limit bucket';
  end if;
  -- Serialize identical action IDs even when a retry arrives from a different network.
  perform pg_advisory_xact_lock(hashtextextended(p_id::text, 0));
  if exists (select 1 from public.inquiry_whatsapp_clicks where id = p_id) then
    return true;
  end if;
  delete from public.lead_throttle where ip_hash like 'wa:%' and window_start < now() - interval '2 days';
  insert into public.lead_throttle as t (ip_hash, window_start, count)
    values (p_bucket, now(), 1)
    on conflict (ip_hash) do update
      set count = case when t.window_start <= now() - interval '1 hour' then 1 else t.count + 1 end,
          window_start = case when t.window_start <= now() - interval '1 hour' then now() else t.window_start end
      where t.count < 60 or t.window_start <= now() - interval '1 hour';
  get diagnostics affected = row_count;
  if affected = 0 then return false; end if;
  insert into public.inquiry_whatsapp_clicks
    (id, context, page_path, acquisition_channel, acquisition_source, landing_path)
    values (p_id, p_context, p_page_path, p_channel, p_source, p_landing_path);
  return true;
end;
$$;
revoke all on function public.record_inquiry_whatsapp_click(uuid,text,text,text,text,text,text) from public, anon, authenticated;
grant execute on function public.record_inquiry_whatsapp_click(uuid,text,text,text,text,text,text) to service_role;
