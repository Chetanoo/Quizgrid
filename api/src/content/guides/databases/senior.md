## Isolation

### Isolation levels

| Level                      | What a statement sees                           | What can still go wrong         |
| -------------------------- | ----------------------------------------------- | ------------------------------- |
| `read committed` (default) | What is committed when the **statement** starts | Two reads differ, lost updates  |
| `repeatable read`          | What was committed at the **first query**       | Write skew                      |
| `serializable`             | The same, and conflicts are watched             | Nothing, but you must try again |

```sql
begin isolation level repeatable read;
select sum(total) from orders where status = 'paid';
select count(*) from orders where status = 'paid'; -- fits the sum above
commit;
```

Use `repeatable read` for reports with several queries. If such a transaction wants to change a row that somebody else changed meanwhile, it gets the error `40001`.

Postgres never shows uncommitted data, so it has no “dirty reads” at any level.

### Serializable

The promise: the result is the same as if the transactions had run one after another, in some order. They still run in parallel, and Postgres stops one if no such order exists.

```js
async function serializable(work) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await transaction('serializable', work);
    } catch (error) {
      if (error.code !== '40001' || attempt === 5) throw error;
    }
  }
}
```

- Repeat the **whole** transaction, with its reads. The old values are the reason for the conflict.
- Do nothing inside that can’t be undone: no emails, no calls to other services.
- It only protects you if all transactions that touch these rows use this level.

### Write skew

The rule says: at least one doctor must be on call. Anna and Ben both want to leave.

| Anna                             | Ben                              |
| -------------------------------- | -------------------------------- |
| Counts two doctors on call: fine | Counts two doctors on call: fine |
| Signs herself off                | Signs himself off                |
| `commit`                         | `commit`                         |

Now nobody is there. They changed **different** rows, so `repeatable read` saw no conflict. In a test, both commits went through, and with `serializable`, the second one failed.

Without changing the level, you can create the conflict yourself:

```sql
begin;
select id from doctors where on_call for update; -- the second transaction waits here
update doctors set on_call = false where id = 1; -- only if there were at least two
commit;
```

When Ben’s turn comes, he sees only one row and must stay. If the rule is about rows that don’t exist yet, there’s nothing to lock. Then take `serializable`, or a constraint.

## Locks

### Optimistic and pessimistic locks

```sql
-- Optimistic: nobody waits, the slower one notices the conflict
update documents
set body = 'new text', version = version + 1
where id = 1 and version = 7; -- 0 rows: somebody was faster

-- Pessimistic: the others wait until this transaction ends
begin;
select balance from accounts where id = 1 for update;
update accounts set balance = 20 where id = 1;
commit;
```

|               | Version column                | `for update`                |
| ------------- | ----------------------------- | --------------------------- |
| Time between  | Minutes, a person is thinking | Milliseconds, only code     |
| Conflicts are | Rare                          | Common                      |
| On a conflict | Show both versions, or ask    | The second one simply waits |

Often you need neither. `set balance = balance - 50 where balance >= 50` reads, checks and writes in one step.

### Deadlocks

| Transaction A            | Transaction B            |
| ------------------------ | ------------------------ |
| Locks row 1              | Locks row 2              |
| Wants row 2, waits for B | Wants row 1, waits for A |

After one second, Postgres looks for such a circle and stops one of them with `40P01`. The other one goes on.

- **Always lock in the same order,** for example by id. Then the second transaction waits at the first row, and no circle appears.
- **Keep transactions short.**
- **Try again** after `40P01`, as with `40001`.

A single `update` of many rows can be part of a deadlock too, because it locks them one by one. Lock them first with `select … order by id for update`.

### Migrations that block everybody

Most forms of `alter table` need an **access exclusive** lock. It fits with nothing, not even with a `select`. Normally that takes a millisecond. The problem is the line in front of it:

1. A report has been reading `orders` for five minutes.
2. `alter table orders …` waits for the report.
3. Every new `select` on `orders` waits behind the `alter table`.
4. The pool is empty, and the app is down.

```sql
set lock_timeout = '2s';
alter table orders add column note text;
```

Now it gives up after two seconds, and the others go on. Let your migration try again some times.

| Quick                                         | Reads or writes the whole table        |
| --------------------------------------------- | -------------------------------------- |
| Adding a column, also with a constant default | Most changes of a type                 |
| Dropping a column                             | `set not null`, which checks every row |
| `add constraint … not valid`                  | A normal `create index`                |

### A foreign key on a big table

A normal `add foreign key` checks every old row, and it holds a **share row exclusive** lock on both tables while it does. Reads go on, but nobody can insert, update or delete in either table until the check is done. With 200 million rows, that can take minutes.

Split it into two steps:

```sql
set lock_timeout = '2s';
alter table orders
  add constraint orders_user_id_fkey
  foreign key (user_id) references users (id) not valid;

alter table orders validate constraint orders_user_id_fkey;
```

| Step                  | Lock on `orders`                  | Writes during the step | What is checked                   |
| --------------------- | --------------------------------- | ---------------------- | --------------------------------- |
| `add … not valid`     | share row exclusive, for a moment | Wait for a moment      | New and changed rows, from now on |
| `validate constraint` | share update exclusive            | Go on                  | All old rows                      |

- There is no `concurrently` for constraints. `not valid` and then `validate` is the way.
- If an old row breaks the rule, `validate` fails and changes nothing. Fix the row and run it again.
- Postgres doesn’t create an index on `user_id` for you. Create it with `create index concurrently`, or every delete in `users` reads all of `orders`.

### A job queue in a table

```sql
begin;
select id, payload from jobs
where status = 'open'
order by id
for update skip locked
limit 1;
-- do the work here, then:
update jobs set status = 'done' where id = 1;
commit;
```

`skip locked` leaves out rows that another worker has. If a worker dies, its connection closes, and the job is open again.

This is good for jobs that take seconds. A job of ten minutes would keep the transaction open for ten minutes. Then write `status = 'running', started_at = now()`, commit, and do the work outside. A worker may also take jobs that started too long ago. Such a job can run twice, so it must be safe to repeat.

## How Postgres stores rows

### Row versions

An `update` doesn’t change a row. It writes a new version and marks the old one as ended. Each transaction knows which versions it may see. That’s **MVCC**, multiversion concurrency control.

- Readers and writers don’t wait for each other.
- A `rollback` is cheap: the new version simply never counts.
- An `update` of one small column writes the whole row again, and often entries in the indexes too.
- Old versions stay behind and need cleaning.

### Vacuum

A version is dead when no transaction can see it any more. `vacuum` makes its space free for new rows of the same table. **Autovacuum** does this in the background, so you normally never call it.

```sql
select relname, n_live_tup, n_dead_tup, last_autovacuum
from pg_stat_user_tables
order by n_dead_tup desc;
```

| Command       | Others can work | The file                                |
| ------------- | --------------- | --------------------------------------- |
| `vacuum`      | Yes             | Keeps its size, the space is used again |
| `vacuum full` | No              | Is written again and gets small         |

A table with much dead space is called bloated. It’s slower, because the same rows lie on more pages. For a table that changes all the time, let autovacuum run **more often**, not less.

### Forgotten transactions

“Idle in transaction” means: `begin` has run, and now the connection waits for your code.

| What the open transaction did                     | What it stops                         |
| ------------------------------------------------- | ------------------------------------- |
| Changed something, or runs with `repeatable read` | Cleaning of **all** tables            |
| Read or changed a table                           | `alter table` on this table           |
| Changed or locked a row                           | Everybody else who wants to change it |

One more: the connection is missing in the pool.

```sql
select pid, state, now() - xact_start as open_for, query
from pg_stat_activity
where state = 'idle in transaction'
order by xact_start;
```

Never call another service between `begin` and `commit`. As a safety net, set `idle_in_transaction_session_timeout`, for example to one minute.

### The write-ahead log

Before `commit` answers, the change is on the disk in one place: the **write-ahead log** (WAL). The tables and indexes are written later, in peace.

1. Postgres changes the pages in memory.
2. It writes the change to the log, and waits for the disk.
3. `commit` answers.
4. Later, a **checkpoint** writes the changed pages into the tables.

After a crash, Postgres starts at the last checkpoint and repeats the log. The same log feeds replicas, and together with a backup it brings you back to any moment.

Step 2 is why many tiny transactions are slow: each one waits for the disk.

## Rules in the database

### Bookings that must not overlap

```sql
create extension if not exists btree_gist;

create table bookings (
  room_id integer not null,
  during  tstzrange not null,
  exclude using gist (room_id with =, during with &&)
);

insert into bookings values (1, '[2026-12-20 10:00, 2026-12-20 11:00)');
insert into bookings values (1, '[2026-12-20 11:00, 2026-12-20 12:00)'); -- fine
```

Read the constraint like this: refuse two rows where the room is equal **and** the times overlap. The round bracket at the end means “without 11:00”, so the next booking can start then.

Two parallel requests can’t get around it, and no check in the code is as safe. Catch the error `23P01` and answer with 409.

Version 18 added a shorter way: `primary key (room_id, during without overlaps)`.

### At most one

A partial index contains only the rows that fit a condition. With `unique`, it becomes a rule:

```sql
create unique index options_one_correct_idx on options (question_id)
where is_correct;
```

- One correct option per question, and any number of wrong ones.
- One active subscription per user, and many cancelled ones.
- One user per email among those who are not deleted.

It says “at most one” and not “exactly one”. For “at least one”, you need a check in the code that saves the question.

**Trap:** to move the mark from one option to another, first remove it, then set it. In the other order, there would be two for a moment.

### Row-level security

```sql
alter table invoices enable row level security;

create policy own_company on invoices
  using (tenant_id = current_setting('app.tenant_id')::int);

-- In the app, at the start of each transaction:
begin;
select set_config('app.tenant_id', '2', true); -- true: only for this transaction
select * from invoices; -- only company 2
commit;
```

The policy works for reading and writing, so you can’t insert a row for another company either.

**Who isn’t stopped:**

- Superusers and roles with `bypassrls`, always.
- The owner of the table, until you set `force row level security`.
- A **view** reads with the rights of its owner, unless you create it with `security_invoker = true`.

Test it with the role of the app, not with your own. It’s a second wall: keep the `where` in your queries, also for good plans.

## In your code

### Errors inside a transaction

```js
await client.query('begin');
await client.query('insert into orders …');
await client.query('insert into coupons …').catch(() => {}); // fails, and nobody hears it
await client.query('commit'); // no error, but the order isn’t saved
```

After an error, the transaction is only waiting for its end. Other queries get `25P02`, and `commit` does a `rollback`. With `pg`, you see it only in the `command` of the result: `ROLLBACK`.

If one step may fail, set a savepoint before it:

```sql
begin;
insert into orders (user_id, status, total) values (1, 'open', 10);
savepoint before_coupon;
-- this insert may fail, then:
rollback to before_coupon;
commit; -- the order is saved
```

Often `on conflict do nothing` is enough and simpler.

### Trees

```sql
with recursive tree as (
  select id, parent_id, body, 1 as depth
  from comments
  where parent_id is null

  union all

  select c.id, c.parent_id, c.body, t.depth + 1
  from comments c
  join tree t on c.parent_id = t.id
  where t.depth < 20
)
select * from tree order by depth, id;
```

1. The first part finds the start.
2. The second part runs again and again, each time with the rows of the last round.
3. It ends when a round finds nothing.

The limit for the depth protects you from a circle in the data. An index on `parent_id` makes each round fast.

It fits folders, categories, and “who reports to whom”. For comments under one post, load all rows of the post and build the tree in your code.

## Check yourself

Say the answer out loud, then open it.

- You check in the code that a room is free, inside a transaction. Two people still get it. How?

  Both checked before either of them saved. `read committed` doesn’t stop this. Use an exclusion constraint.

- Reports run on the main database, and a table grows although its number of rows stays the same. What’s the connection?

  A long query keeps old versions alive, so `vacuum` can’t free them. Each update then needs new space.

- After a deploy, the app hangs, and the database has almost no load. What do you look for?

  A lock. In `pg_stat_activity`, look for queries that wait, and for the old transaction they wait for.

- Your function retries after `40001` but only repeats the last `update`. Why is that wrong?

  The transaction is gone, and the values it had read are old. Start again from the `begin`.

- Row-level security works in your test, but in production everybody sees everything. What do you suspect?

  The app probably connects as the owner of the tables, or as a superuser.
