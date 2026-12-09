-- Family todo board: profiles, shared categories, todos, reactions, notices.

create table if not exists profiles (
  user_id text primary key,
  display_name text not null,
  role text not null default 'member' check (role in ('admin', 'member')),
  disabled boolean not null default false,
  created_at timestamptz not null default now()
);

create unique index if not exists profiles_display_name_lower_idx
  on profiles (lower(display_name));

create table if not exists categories (
  id serial primary key,
  name text not null,
  color text not null,
  created_by text not null,
  created_at timestamptz not null default now()
);

create table if not exists todos (
  id serial primary key,
  user_id text not null,
  title text not null,
  body text not null default '',
  category_id integer references categories (id) on delete set null,
  visibility text not null default 'public' check (visibility in ('public', 'private')),
  done boolean not null default false,
  due_at date,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists todos_user_id_idx on todos (user_id);
create index if not exists todos_visibility_created_idx on todos (visibility, created_at desc);

create table if not exists reactions (
  todo_id integer not null references todos (id) on delete cascade,
  user_id text not null,
  emoji text not null,
  created_at timestamptz not null default now(),
  primary key (todo_id, user_id, emoji)
);

create table if not exists notifications (
  id serial primary key,
  user_id text not null,
  kind text not null,
  title text not null,
  body text not null default '',
  todo_id integer,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists notifications_user_idx on notifications (user_id, created_at desc);

insert into categories (name, color, created_by)
select v.name, v.color, v.created_by
from (
  values
    ('Việc nhà', '#3f6f58', 'system'),
    ('Mua sắm', '#c56a45', 'system'),
    ('Sức khỏe', '#3d6a86', 'system'),
    ('Học tập', '#8a6244', 'system'),
    ('Nhắc nhở', '#6d5b7b', 'system')
) as v(name, color, created_by)
where not exists (select 1 from categories);
