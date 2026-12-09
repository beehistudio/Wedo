-- Personal accounts can exist before a group. Groups can be open or need approval.

alter table houses add column if not exists join_policy text not null default 'open';
alter table houses drop constraint if exists houses_join_policy_check;
alter table houses add constraint houses_join_policy_check check (join_policy in ('open', 'approval'));

alter table houses add column if not exists theme text;

alter table profiles add column if not exists avatar text;
alter table profiles add column if not exists notify_joins boolean not null default true;

create table if not exists join_requests (
  id integer generated always as identity primary key,
  house_id integer not null references houses (id) on delete cascade,
  user_id text not null,
  display_name text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  unique (house_id, user_id)
);

create index if not exists join_requests_house_idx on join_requests (house_id, status);
