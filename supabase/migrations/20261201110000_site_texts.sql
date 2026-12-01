-- Editable texts of the site's pages. One row per text that was changed in the admin ("עריכת עמודים").
-- key = the Hebrew text exactly as the page has it by default; lang = the language the change is shown in ('he' replaces the Hebrew text,
-- 'en' replaces its English translation). A text with no row keeps showing the default that is written in the code.
create table if not exists public.site_texts (
  lang text not null check (lang in ('he', 'en')),
  key text not null check (length(key) <= 2000),
  value text not null check (length(value) <= 20000),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null,
  primary key (lang, key)
);
alter table public.site_texts enable row level security;

drop policy if exists "site_texts readable by everyone" on public.site_texts;
create policy "site_texts readable by everyone" on public.site_texts for select to anon, authenticated using (true);
drop policy if exists "site_texts written by staff" on public.site_texts;
create policy "site_texts written by staff" on public.site_texts for all to authenticated
  using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));

grant select on public.site_texts to anon, authenticated;
grant insert, update, delete on public.site_texts to authenticated;

create or replace function public.site_texts_touch()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end;
$$;
drop trigger if exists site_texts_touch on public.site_texts;
create trigger site_texts_touch before insert or update on public.site_texts
  for each row execute function public.site_texts_touch();

notify pgrst, 'reload schema';
