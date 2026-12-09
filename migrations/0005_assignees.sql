-- Who is responsible for a todo: specific people, or the whole household.

alter table todos add column if not exists assign_all boolean not null default false;

create table if not exists todo_assignees (
  todo_id integer not null references todos (id) on delete cascade,
  user_id text not null,
  primary key (todo_id, user_id)
);

create index if not exists todo_assignees_user_idx on todo_assignees (user_id);
