## Reading query plans

### Explain

```sql
explain select * from orders where user_id = 5; -- only the plan

begin;
explain (analyze, buffers) delete from orders where id = 5; -- really runs it
rollback;
```

Read a plan from the inside to the outside: the lines with the deepest indent run first. Look at these things, in this order:

1. **Estimated and real rows.** A factor of 100 is a reason for a bad plan.
2. **The step with the most time.** The time of a step includes the steps below it. With `loops=500`, multiply it.
3. **`Rows Removed by Filter`.** Many rows read and thrown away call for an index.
4. **`Buffers`.** How many pages of 8 kB were needed. `hit` comes from memory, `read` from the disk or the system.

Test with real amounts of data. With 100 rows, every plan is fast, and Postgres uses no index.

### When a full scan is right

In a table with a million rows, 99% are `done` and 1% are `open`.

| Query                 | Plan                  | Time   |
| --------------------- | --------------------- | ------ |
| `where kind = 'done'` | Reads the whole table | 103 ms |
| `where kind = 'open'` | Uses the index        | 8 ms   |
| `done`, index forced  | Uses the index        | 127 ms |

Postgres was right both times. If it ignores an index although you want only a few rows, check these points:

- A function or a calculation around the column: `lower(email)`, `created_at::date`.
- Another type: the column is text, and you compare it with a number.
- The index starts with another column.
- The statistics are old. Run `analyze`.

### Wrong estimates

Postgres doesn’t know the result before it runs. It estimates, and the estimate decides about the plan.

| Reason                                    | What helps                                 |
| ----------------------------------------- | ------------------------------------------ |
| A big import, the statistics are old      | `analyze orders;`                          |
| Two columns depend on each other          | `create statistics`                        |
| Conditions on functions or inside `jsonb` | An index on the expression, then `analyze` |

```sql
create statistics addresses_city_country (dependencies) on city, country from addresses;
analyze addresses;
```

Why this helps: Paris is in France. Postgres multiplies the share of “Paris” by the share of “France” and expects far too few rows. In a test, it expected 8 rows and got 900. With the statistics, it expected 897.

### Three kinds of joins

| Join            | How it works                                            | Good for                                |
| --------------- | ------------------------------------------------------- | --------------------------------------- |
| **Nested loop** | For each row on the left, look it up on the right       | Few rows, index on the right            |
| **Hash join**   | Puts the smaller side into memory, reads the other once | Many rows, condition with `=`           |
| **Merge join**  | Walks through two sorted sides together                 | Both sides sorted, for example by index |

You can’t choose one, and normally you shouldn’t want to. Read it as a hint:

- A nested loop with many rounds: the estimate was wrong, or an index on the right side is missing.
- A hash join with `Batches` above 1: the memory wasn’t enough, and Postgres used the disk. More `work_mem` for this query can help.

## Better indexes

### Indexes on expressions

```sql
create index users_email_lower_idx on users (lower(email));

select id from users where lower(email) = 'anna@example.com';
```

The query must use the same expression as the index. In a test with a million rows, this took 211 ms before and less than 1 ms after.

Often you don’t need a special index. Leave the column alone and move the calculation to the other side:

```sql
-- Can’t use an index on created_at
select id from orders where created_at::date = '2026-12-20';

-- Can use it
select id from orders
where created_at >= '2026-12-20' and created_at < '2026-12-21';
```

### Searching inside text

| Search           | What helps                                           |
| ---------------- | ---------------------------------------------------- |
| `= 'phone'`      | A normal index                                       |
| `like 'phone%'`  | An index with `text_pattern_ops`, or a trigram index |
| `like '%phone%'` | A trigram index                                      |
| Words in a text  | Full-text search                                     |

```sql
create extension if not exists pg_trgm;
create index products_name_trgm_idx on products using gin (name gin_trgm_ops);
```

With a million rows, such a search went from 128 ms to 1 ms. The price was visible too: building the index took 9 seconds, and it was twice as big as the normal one.

**Trap:** many people expect a normal index to work for `like 'phone%'`. In most databases it doesn’t, because the language sorts letters in its own way. That’s what `text_pattern_ops` is for.

### Index-only scans

If the index has all columns that the query needs, Postgres can skip the table.

```sql
create index orders_user_status_idx on orders (user_id) include (status);

select status from orders where user_id = 5;
```

`include` adds a column that is only carried along. It isn’t sorted and can’t help in a `where`.

Look for `Heap Fetches` in the plan. A high number means that Postgres had to look into the table anyway, because these pages changed lately. After `vacuum`, it goes down. So index-only scans are best for tables that change rarely.

This is also one more reason against `select *`: one column too many, and the trick is gone.

### A new index on a busy table

```sql
create index concurrently orders_created_at_idx on orders (created_at);
```

|                      | `create index` | `create index concurrently` |
| -------------------- | -------------- | --------------------------- |
| Others can read      | Yes            | Yes                         |
| Others can write     | **No**         | Yes                         |
| Time                 | Shorter        | Longer                      |
| Inside a transaction | Yes            | No                          |
| After a failure      | Nothing left   | An invalid index is left    |

It also waits for old transactions, so a forgotten one can stop it for hours. Find the remains of a failure like this:

```sql
select indexrelid::regclass from pg_index where not indisvalid;
```

Drop them with `drop index concurrently`, and try again.

### Unused indexes

```sql
select relname, indexrelname, idx_scan,
       pg_size_pretty(pg_relation_size(indexrelid)) as size
from pg_stat_user_indexes
order by idx_scan, pg_relation_size(indexrelid) desc;
```

Before you drop one, ask:

- Is it behind a primary key or a `unique` rule? Then it stays.
- Since when does Postgres count? A report may run only once a quarter.
- Do replicas use it? They have their own numbers.
- Is it a double? `(user_id)` is usually covered by `(user_id, created_at)`.

Fewer indexes also help updates. If no indexed column changes and the page has space, Postgres can skip the indexes completely (**HOT update**).

## A lot of data

### Fast imports

20,000 rows from Node, without a network between app and database:

| How                          | Time     |
| ---------------------------- | -------- |
| One insert after another     | 2,056 ms |
| The same, in one transaction | 1,122 ms |
| 1,000 rows per insert        | 26 ms    |

With a real network, the first two get much worse, because each row pays for a trip.

```sql
insert into users (name, email)
select * from unnest(
  array['Eva', 'Finn'],
  array['eva@example.com', 'finn@example.com']
);
```

From Node, send `unnest($1::text[], $2::text[])` with two arrays. That’s two parameters for any number of rows, while `values ($1, $2), …` ends at 65,535 parameters.

For files with millions of rows, use `copy`. Into an empty table, load first and create the indexes afterwards. Run `analyze` at the end.

### Deleting many rows

```sql
-- Repeat until it deletes 0 rows
delete from logs
where id in (
  select id from logs
  where created_at < now() - interval '90 days'
  limit 5000
);
```

Each round is its own short transaction. Locks are gone quickly, `vacuum` can follow, and after an error only one round is lost. A short pause between the rounds lets replicas catch up.

If almost everything must go, turn it around: copy the rows you keep into a new table, and swap the names. And if old data goes every month, use partitions.

### Partitions

```sql
create table events (
  id   bigint not null,
  at   date not null,
  body text,
  primary key (id, at)
) partition by range (at);

create table events_2026_12 partition of events
  for values from ('2026-12-01') to ('2027-01-01');
```

| Query                     | What Postgres reads          |
| ------------------------- | ---------------------------- |
| `where at = '2026-12-05'` | One partition                |
| `where id = 77`           | The index of every partition |

What surprises people:

- The primary key must contain `at`. So Postgres can’t guarantee that `id` alone is unique.
- Without a partition for January, the first insert in January fails. Create them ahead, or add a default partition.
- A hundred partitions are fine, ten thousand are not.

Good reasons: throwing away old data in a moment, and tables so big that their indexes no longer fit into memory. “The table has ten million rows” isn’t a reason yet.

### Counting a big table

Postgres has no stored total, because each transaction may see another number of rows. So it checks all of them, in the table or in an index.

```sql
-- An estimate, free
select reltuples::bigint from pg_class where relname = 'orders';

-- "More than 1,000"
select count(*) from (select 1 from orders where status = 'open' limit 1001) as first_rows;
```

- For “Page 1 of 4,812,331”, nobody needs the exact number. Show “Next”.
- For a number that must be exact and fast, keep a counter. Update it in the same transaction, or with a job. If everybody raises the same row, they wait for each other.

`count(1)` and `count(*)` are the same. `count(column)` is different, because it skips `null`.

### The cost of triggers

A trigger runs code when rows change.

```sql
create function log_price_change() returns trigger language plpgsql as $$
begin
  insert into price_history (product_id, old_price, new_price)
  values (old.id, old.price, new.price);
  return new;
end $$;

create trigger price_change after update of price on products
for each row when (old.price is distinct from new.price)
execute function log_price_change();
```

**Good:** nobody can forget it, also not a script. It belongs to the same transaction, so the history always fits the data.

**Bad:** you don’t see it in the app code, and it runs for each row.

| 500,000 inserts                              | Time   |
| -------------------------------------------- | ------ |
| Without a trigger                            | 0.23 s |
| One `for each statement`, writes all at once | 0.46 s |
| One `for each row`                           | 1.2 s  |

Use triggers for technical things, such as a history or `updated_at`. Sending emails or changing five other tables belongs in the code, where the next person will look for it.

## The whole system

### Finding expensive queries

Expensive is time **multiplied by** calls. The extension `pg_stat_statements` counts both:

```sql
select calls,
       round(mean_exec_time::numeric, 1) as avg_ms,
       round(total_exec_time::numeric / 1000) as total_s,
       left(query, 60) as query
from pg_stat_statements
order by total_exec_time desc
limit 10;
```

| Tool                         | It shows                            | It misses                       |
| ---------------------------- | ----------------------------------- | ------------------------------- |
| `pg_stat_statements`         | The sum over many calls             | Which user or page it was       |
| `log_min_duration_statement` | Single slow queries with their time | Fast queries that run too often |
| `auto_explain`               | The plan of slow queries            | The same                        |
| `pg_stat_activity`           | What runs or waits right now        | The past                        |

Before you make a frequent query faster, ask if it must run so often. A cache for ten seconds turns 2,000 calls per second into almost none.

### Stopping a running query

The user closed the tab, and Node noticed it (“Cancelling work” in the Node guide). Postgres doesn’t know. The query runs until it is done, even if nobody reads the result.

What does **not** stop it:

- Closing the connection. By default, Postgres notices a closed connection only when it sends the result.
- `query_timeout` in node-postgres. It rejects your promise, but the server keeps working.
- An `AbortSignal`, because `pool.query` in node-postgres doesn’t take one.

What stops it: a cancel for the busy connection, sent over another one.

```js
const client = await pool.connect();
const cancel = () => {
  if (res.writableFinished) return;
  pool.query('select pg_cancel_backend($1)', [client.processID]);
};
res.on('close', cancel);
try {
  const { rows } = await client.query(reportSql);
  res.json(rows);
} finally {
  res.off('close', cancel);
  client.release();
}
```

The query fails with error `57014`, and the connection can be used again. Remove the listener before `release()`: after that, the same connection may already run the query of another request, and your cancel would stop that one.

A limit for everything else:

```sql
begin;
set local statement_timeout = '30s';
-- the report
commit;
```

Since Postgres 14, `client_connection_check_interval` lets the server notice a closed connection during a long query. That helps when the connection breaks, but not in the usual case: your pool keeps the connection open.

### Materialized views

```sql
create materialized view sales_per_day as
select created_at::date as day, count(*) as orders, sum(total) as income
from orders
group by 1;

create unique index on sales_per_day (day);
refresh materialized view concurrently sales_per_day;
```

|         | View           | Materialized view      | Own table with sums       |
| ------- | -------------- | ---------------------- | ------------------------- |
| Data is | Current        | As of the last refresh | As current as you make it |
| Reading | Runs the query | Fast                   | Fast                      |
| Work    | None           | A job that refreshes   | Your own code             |

Show “as of 14:00” on the dashboard. Then old numbers are a feature and not a bug.

Without `concurrently`, readers wait during the refresh. With it, the view needs a unique index.

If heavy reports disturb the app, the next step is a replica. After that comes a special database for analysis, which stores data by column and not by row.

## Check yourself

Say the answer out loud, then open it.

- A query is fast for you and slow for one big customer. How can that be?

  They have far more rows. Another plan may be right for them, or the estimate is wrong. Run `explain analyze` with their id.

- You added an index, and the query isn’t faster. What do you check first?

  Whether the plan uses it at all. Then the share of the rows, a function around the column, and the first column of the index.

- `create index concurrently` fails in your migration tool. Why?

  The tool puts each migration into a transaction. Switch that off for this one migration.

- The slow query log is empty, but the database is at 100%. What now?

  Many fast queries. Sort `pg_stat_statements` by total time.

- Why can ten indexes make an `update` of one column slow?

  The update writes a new version of the row. Unless Postgres can skip them, every index needs a new entry.
