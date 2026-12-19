alter table users
  add column password_hash text unique, -- null: this user can't log in yet
  add constraint users_name_key unique (name);

-- The user from before login. Keeps the results that are already there.
update users set name = 'Kirill' where name = 'Owner';

-- One row for each device that is logged in.
create table sessions (
  token_hash text primary key,
  user_id    integer not null references users (id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index sessions_user_id_idx on sessions (user_id);
