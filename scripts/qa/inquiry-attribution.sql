-- Website database, read-only. Daily totals by first touch, in Jakarta time.
-- Each click row is a single action ID. Each form row is one accepted inquiry.
-- A WhatsApp click does not establish that a message arrived or was qualified.
with events as (
  select created_at, acquisition_channel, acquisition_source, landing_path, 'whatsapp_click' as event
  from public.inquiry_whatsapp_clicks
  union all
  select created_at, acquisition_channel, acquisition_source, landing_path, 'generate_lead'
  from public.leads
)
select (created_at at time zone 'Asia/Jakarta')::date as day_wib,
       coalesce(acquisition_channel, 'unknown') as channel,
       coalesce(acquisition_source, 'unknown') as source,
       landing_path, event, count(*) as total
from events
where created_at >= now() - interval '28 days'
group by 1, 2, 3, 4, 5
order by 1 desc, 2, 3, 4, 5;

-- Use website_lead_id in ACTA-OS research_notes to reconcile accepted forms
-- with sales qualification. Older rows and failed forwards may lack this key.
-- This second view returns no submitted contact or message data.
select id as website_lead_id, created_at, form_type, page_url, landing_path,
       acquisition_channel, acquisition_source, forwarded_ok
from public.leads
where created_at >= now() - interval '28 days'
order by created_at desc;
