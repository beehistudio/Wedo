-- Join requests can carry a message and an image.
-- Notifications can be cleared into history, and can carry an image.
-- System notices (dev) are copied to each user.

alter table join_requests add column if not exists message text not null default '';
alter table join_requests add column if not exists image text;

alter table notifications add column if not exists cleared boolean not null default false;
alter table notifications add column if not exists image text;

create table if not exists system_notices (
  id serial primary key,
  kind text not null default 'dev',
  title text not null,
  body text not null default '',
  created_at timestamptz not null default now()
);

insert into system_notices (kind, title, body)
select 'dev', 'Chào mừng đến Wedo', 'Bạn có thể tạo nhóm, xin vào nhóm riêng tư kèm lời nhắn, và xem lịch sử thông báo.'
where not exists (select 1 from system_notices where title = 'Chào mừng đến Wedo');
