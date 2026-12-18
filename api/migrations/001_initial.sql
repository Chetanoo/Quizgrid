-- People. One row for now. Google login will add a column later.
create table users (
  id         integer generated always as identity primary key,
  name       text not null,
  email      text unique,
  created_at timestamptz not null default now()
);

-- What you can practice: React, later SQL, AWS and so on.
create table topics (
  id         integer generated always as identity primary key,
  slug       text not null unique,
  name       text not null,
  created_at timestamptz not null default now()
);

-- Parts of a topic. For React: Junior, Mid, Senior, Architecture, Performance.
create table sections (
  id       integer generated always as identity primary key,
  topic_id integer not null references topics (id),
  name     text not null,
  position integer not null,
  color    text not null,
  unique (topic_id, name),
  unique (id, topic_id) -- needed by the foreign key in tests
);

-- The topic is not repeated here, because the section already knows it.
create table questions (
  id          integer generated always as identity primary key,
  section_id  integer not null references sections (id),
  key         text not null unique,
  text        text not null,
  code        text,
  explanation text not null,
  retired_at  timestamptz, -- null = in use; old tests still need retired questions
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index questions_section_id_idx on questions (section_id);

-- One row per answer option.
create table options (
  id          integer generated always as identity primary key,
  question_id integer not null references questions (id),
  position    integer not null,
  text        text not null,
  is_correct  boolean not null default false,
  unique (question_id, position),
  unique (question_id, id) -- needed by the foreign key in test_questions
);

-- At most one correct option per question.
create unique index options_one_correct_idx on options (question_id) where is_correct;

create type test_mode as enum ('practice', 'exam');

create table tests (
  id          uuid primary key default gen_random_uuid(),
  user_id     integer not null references users (id),
  topic_id    integer not null references topics (id),
  section_id  integer, -- null = mix of all sections
  mode        test_mode not null,
  started_at  timestamptz not null default now(),
  finished_at timestamptz, -- null = still running
  -- The section must belong to the same topic as the test.
  foreign key (section_id, topic_id) references sections (id, topic_id)
);

create index tests_user_id_idx on tests (user_id);

-- Which questions are in a test, and what the user answered.
create table test_questions (
  test_id     uuid not null references tests (id) on delete cascade,
  question_id integer not null references questions (id),
  position    integer not null,
  option_id   integer, -- null = not answered
  answered_at timestamptz,
  primary key (test_id, question_id),
  unique (test_id, position),
  -- The chosen option must belong to this question.
  foreign key (question_id, option_id) references options (question_id, id),
  -- Both are set, or both are empty.
  check ((option_id is null) = (answered_at is null))
);

create index test_questions_question_id_idx on test_questions (question_id);
