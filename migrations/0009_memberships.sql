-- One account can belong to many groups. Group role lives on memberships.

create table if not exists memberships (
  user_id text not null,
  house_id integer not null references houses (id) on delete cascade,
  display_name text not null,
  role text not null default 'member',
  disabled boolean not null default false,
  perms jsonb not null default '{}'::jsonb,
  notify_joins boolean not null default true,
  history_visibility text not null default 'everyone',
  created_at timestamptz not null default now(),
  primary key (user_id, house_id),
  check (role in ('leader', 'deputy', 'member', 'admin')),
  check (history_visibility in ('everyone', 'limited', 'hidden'))
);

insert into memberships (user_id, house_id, display_name, role, disabled, perms, notify_joins, created_at)
select user_id, house_id, display_name,
       case when role = 'admin' then 'leader' else role end,
       disabled, perms, coalesce(notify_joins, true), created_at
from profiles
where house_id is not null
on conflict (user_id, house_id) do nothing;

create unique index if not exists memberships_house_name_idx
  on memberships (house_id, lower(display_name));

create table if not exists history_viewers (
  house_id integer not null references houses (id) on delete cascade,
  user_id text not null,
  viewer_id text not null,
  primary key (house_id, user_id, viewer_id)
);

alter table profiles add column if not exists active_house_id integer references houses (id);
alter table profiles add column if not exists account_name text;
alter table houses add column if not exists avatar text;
alter table notifications add column if not exists house_id integer;

update profiles
set active_house_id = house_id
where active_house_id is null and house_id is not null;

update profiles
set account_name = display_name
where account_name is null;

update notifications n
set house_id = p.house_id
from profiles p
where n.user_id = p.user_id and n.house_id is null and p.house_id is not null;

drop index if exists profiles_house_name_idx;
