-- Comments, optional photos, and a due clock (hour and minute) on a todo.

alter table todos add column if not exists due_time text;
alter table todos add column if not exists image text;

create table if not exists comments (
  id serial primary key,
  todo_id integer not null references todos (id) on delete cascade,
  user_id text not null,
  body text not null default '',
  image text,
  created_at timestamptz not null default now()
);

create index if not exists comments_todo_idx on comments (todo_id, created_at);
