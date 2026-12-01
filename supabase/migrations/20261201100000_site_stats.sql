-- Site statistics (no cookies, no personal data): one anonymous row per page view / click.
create table if not exists public.page_views (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  path text not null check (length(path) <= 200),
  referrer text check (referrer is null or length(referrer) <= 100),
  device text not null default 'desktop' check (device in ('desktop', 'mobile', 'tablet')),
  is_entry boolean not null default false,
  lang text not null default 'he' check (lang in ('he', 'en'))
);
create index if not exists page_views_created_idx on public.page_views (created_at desc);
alter table public.page_views enable row level security;
revoke all on public.page_views from anon, authenticated;

create table if not exists public.page_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('phone', 'whatsapp', 'email', 'link')),
  path text not null check (length(path) <= 200),
  target text check (target is null or length(target) <= 100)
);
create index if not exists page_events_created_idx on public.page_events (created_at desc);
alter table public.page_events enable row level security;
revoke all on public.page_events from anon, authenticated;

create or replace function public.track_view(_path text, _referrer text default null, _device text default 'desktop', _entry boolean default false, _lang text default 'he')
returns void language plpgsql security definer set search_path = public as $$
declare
  p text := left(split_part(coalesce(_path, ''), '?', 1), 200);
  r text := nullif(left(lower(coalesce(_referrer, '')), 100), '');
begin
  if p = '' or left(p, 1) <> '/' or p ~ '^/(admin|login|reset-password|wp-admin|wp-login|wp-json)(/|$)' then return; end if;
  if length(p) > 1 then p := rtrim(p, '/'); end if;
  insert into public.page_views (path, referrer, device, is_entry, lang)
  values (p, r, case when _device in ('mobile', 'tablet') then _device else 'desktop' end, coalesce(_entry, false), case when _lang = 'en' then 'en' else 'he' end);
end;
$$;
revoke all on function public.track_view(text, text, text, boolean, text) from public;
grant execute on function public.track_view(text, text, text, boolean, text) to anon, authenticated;

create or replace function public.track_event(_kind text, _path text, _target text default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  p text := left(split_part(coalesce(_path, ''), '?', 1), 200);
begin
  if _kind not in ('phone', 'whatsapp', 'email', 'link') then return; end if;
  if p = '' or left(p, 1) <> '/' or p ~ '^/(admin|login|reset-password|wp-admin|wp-login|wp-json)(/|$)' then return; end if;
  if length(p) > 1 then p := rtrim(p, '/'); end if;
  insert into public.page_events (kind, path, target) values (_kind, p, case when _kind = 'link' then nullif(left(lower(coalesce(_target, '')), 100), '') end);
end;
$$;
revoke all on function public.track_event(text, text, text) from public;
grant execute on function public.track_event(text, text, text) to anon, authenticated;

-- The numbers for the admin screen (staff only), for the last _days days (Israel time).
create or replace function public.admin_site_stats(_days int default 30)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  d int := greatest(1, least(coalesce(_days, 30), 365));
  since timestamptz := (date_trunc('day', now() at time zone 'Asia/Jerusalem') - make_interval(days => d - 1)) at time zone 'Asia/Jerusalem';
  result jsonb;
begin
  if not public.is_staff(auth.uid()) then raise exception 'not allowed'; end if;
  select jsonb_build_object(
    'views', (select count(*) from page_views where created_at >= since),
    'visits', (select count(*) from page_views where created_at >= since and is_entry),
    'english_views', (select count(*) from page_views where created_at >= since and lang = 'en'),
    'inquiries', (select count(*) from contact_messages where created_at >= since),
    'daily', coalesce((
      select jsonb_agg(jsonb_build_object('day', g.day, 'views', coalesce(v.views, 0), 'visits', coalesce(v.visits, 0)) order by g.day)
      from (select generate_series((since at time zone 'Asia/Jerusalem')::date, (now() at time zone 'Asia/Jerusalem')::date, '1 day')::date as day) g
      left join (
        select (created_at at time zone 'Asia/Jerusalem')::date as day, count(*) as views, count(*) filter (where is_entry) as visits
        from page_views where created_at >= since group by 1
      ) v on v.day = g.day
    ), '[]'::jsonb),
    'pages', coalesce((
      select jsonb_agg(t order by (t->>'views')::int desc) from (
        select jsonb_build_object('path', pv.path, 'views', count(*),
          'label', coalesce(max(n.title), max(a.title))) as t
        from page_views pv
        left join content_items n on n.type in ('news','press_article','friend_story') and (pv.path = '/news/' || n.id::text or pv.path = '/news/' || n.slug or pv.path = '/press/' || n.id::text or pv.path = '/danielle/friends/' || n.id::text)
        left join content_items a on a.type = 'activity' and pv.path = '/activities/' || a.slug
        where pv.created_at >= since group by pv.path order by count(*) desc limit 15
      ) x
    ), '[]'::jsonb),
    'sources', coalesce((
      select jsonb_agg(jsonb_build_object('source', src, 'visits', n) order by n desc) from (
        select case
            when referrer is null or referrer = '' then 'ישיר'
            when referrer ~ 'google\.' then 'גוגל'
            when referrer ~ '(facebook|fb\.com|l\.facebook)' then 'פייסבוק'
            when referrer ~ 'instagram' then 'אינסטגרם'
            when referrer ~ '(whatsapp|wa\.me)' then 'וואטסאפ'
            when referrer ~ '(bing|duckduckgo|yahoo)' then 'מנועי חיפוש אחרים'
            else referrer end as src, count(*) as n
        from page_views where created_at >= since and is_entry group by 1 order by 2 desc limit 10
      ) y
    ), '[]'::jsonb),
    'devices', coalesce((
      select jsonb_agg(jsonb_build_object('device', device, 'views', n) order by n desc)
      from (select device, count(*) as n from page_views where created_at >= since group by 1) z
    ), '[]'::jsonb),
    'inquiry_topics', coalesce((
      select jsonb_agg(jsonb_build_object('page', pg, 'inquiries', n) order by n desc) from (
        select coalesce(nullif(topic, ''), '(ללא נושא)') as pg, count(*) as n
        from contact_messages where created_at >= since group by 1 order by 2 desc limit 8
      ) w
    ), '[]'::jsonb),
    'hours', coalesce((
      select jsonb_agg(jsonb_build_object('hour', h.hour, 'views', coalesce(v.n, 0)) order by h.hour)
      from generate_series(0, 23) as h(hour)
      left join (
        select extract(hour from created_at at time zone 'Asia/Jerusalem')::int as hour, count(*) as n
        from page_views where created_at >= since group by 1
      ) v on v.hour = h.hour
    ), '[]'::jsonb),
    'actions', coalesce((
      select jsonb_agg(jsonb_build_object('kind', kind, 'clicks', n) order by n desc)
      from (select kind, count(*) as n from page_events where created_at >= since group by 1) a
    ), '[]'::jsonb),
    'action_pages', coalesce((
      select jsonb_agg(t order by (t->>'clicks')::int desc) from (
        select jsonb_build_object('path', ev.path, 'kind', ev.kind, 'clicks', count(*)) as t
        from page_events ev where ev.created_at >= since group by ev.path, ev.kind order by count(*) desc limit 12
      ) q
    ), '[]'::jsonb),
    'outside_links', coalesce((
      select jsonb_agg(jsonb_build_object('host', target, 'clicks', n) order by n desc) from (
        select target, count(*) as n from page_events where created_at >= since and kind = 'link' and target is not null group by 1 order by 2 desc limit 8
      ) o
    ), '[]'::jsonb)
  ) into result;
  return result;
end;
$$;
revoke all on function public.admin_site_stats(int) from public, anon;
grant execute on function public.admin_site_stats(int) to authenticated;

notify pgrst, 'reload schema';
