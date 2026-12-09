-- Group leaders, deputies, and limited audiences.

alter table profiles add column if not exists perms jsonb not null default '{}'::jsonb;
alter table houses add column if not exists settings jsonb not null default '{}'::jsonb;

do $$
declare r record;
begin
  for r in
    select con.conname
    from pg_constraint con
    join pg_class rel on rel.oid = con.conrelid
    where rel.relname = 'profiles'
      and con.contype = 'c'
      and pg_get_constraintdef(con.oid) ilike '%role%'
  loop
    execute format('alter table profiles drop constraint %I', r.conname);
  end loop;
  for r in
    select con.conname
    from pg_constraint con
    join pg_class rel on rel.oid = con.conrelid
    where rel.relname = 'todos'
      and con.contype = 'c'
      and pg_get_constraintdef(con.oid) ilike '%visibility%'
  loop
    execute format('alter table todos drop constraint %I', r.conname);
  end loop;
end $$;

update profiles set role = 'leader' where role = 'admin';

alter table profiles drop constraint if exists profiles_role_check;
alter table profiles add constraint profiles_role_check check (role in ('leader', 'deputy', 'member'));

alter table todos drop constraint if exists todos_visibility_check;
alter table todos add constraint todos_visibility_check check (visibility in ('public', 'private', 'limited'));

create table if not exists todo_audience (
  todo_id integer not null references todos (id) on delete cascade,
  user_id text not null,
  primary key (todo_id, user_id)
);
