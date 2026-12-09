-- Separate households. A code lets a family join only their own board.

create table if not exists houses (
  id serial primary key,
  name text not null,
  code text not null,
  revision bigint not null default 0,
  created_at timestamptz not null default now()
);

create unique index if not exists houses_code_idx on houses (code);

alter table profiles add column if not exists house_id integer references houses (id);
alter table categories add column if not exists house_id integer references houses (id);
alter table todos add column if not exists house_id integer references houses (id);

insert into houses (name, code)
select 'Nhà mình', 'NHA001'
where not exists (select 1 from houses where code = 'NHA001');

update profiles
set house_id = (select id from houses where code = 'NHA001')
where house_id is null;

update categories
set house_id = (select id from houses where code = 'NHA001')
where house_id is null;

update todos t
set house_id = p.house_id
from profiles p
where t.user_id = p.user_id and t.house_id is null;

update todos
set house_id = (select id from houses where code = 'NHA001')
where house_id is null;

drop index if exists profiles_display_name_lower_idx;

create unique index if not exists profiles_house_name_idx
  on profiles (house_id, lower(display_name));

create index if not exists profiles_house_idx on profiles (house_id);
create index if not exists categories_house_idx on categories (house_id);
create index if not exists todos_house_idx on todos (house_id, created_at desc);

create table if not exists push_subscriptions (
  id serial primary key,
  user_id text not null,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);

create index if not exists push_subscriptions_user_idx on push_subscriptions (user_id);

create table if not exists app_secrets (
  key text primary key,
  value text not null
);
