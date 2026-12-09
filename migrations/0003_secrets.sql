-- Recoverable passwords for the household admin. Only admin server functions read this table.

create table if not exists member_passwords (
  user_id text primary key,
  password text not null,
  updated_at timestamptz not null default now()
);
