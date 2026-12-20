## Queries that surprise

### Where and having

Postgres works through a query in this order, not in the order you write it:

1. `from` and `join` collect the rows.
2. `where` drops single rows.
3. `group by` makes groups.
4. `having` drops whole groups.
5. `select` calculates the columns.
6. `order by` and `limit` finish.

```sql
select user_id, count(*) as paid_orders
from orders
where status = 'paid'  -- about one row
group by user_id
having count(*) > 5;   -- about the group
```

The same order explains why `where paid_orders > 5` fails: in step 2, the name from step 5 doesn’t exist yet.

### Conditions on a left join

```sql
-- Wrong: users without a paid order disappear
select u.name, o.id
from users u
left join orders o on o.user_id = u.id
where o.status = 'paid';

-- Right: all users, and their paid orders if they have any
select u.name, o.id
from users u
left join orders o on o.user_id = u.id and o.status = 'paid';
```

`on` decides **which orders fit** to a user. `where` decides **which rows stay** at the end. For a user without orders, the status is `null`, and `null = 'paid'` isn’t true.

The only common condition on the right table inside `where` is `o.id is null`, to find users without orders.

### Sums that are too high

An order has three items and two payments of 50 and 20. If you join both tables to it, you get 3 × 2 = 6 rows. The sum of the payments is then 210 and not 70.

```sql
select o.id, p.paid, i.items
from orders o
left join (
  select order_id, sum(amount) as paid from payments group by order_id
) p on p.order_id = o.id
left join (
  select order_id, count(*) as items from order_items group by order_id
) i on i.order_id = o.id;
```

Add up first, join later. Then each order meets only one row from each side.

**How to notice it:** remove the `sum` and look at the rows of one single order. If a payment appears twice, the sum is wrong.

### The latest row of each group

```sql
-- Short, only in Postgres
select distinct on (question_id) question_id, option_id, answered_at
from answers
where user_id = 1
order by question_id, answered_at desc;

-- Works in most databases
select question_id, option_id, answered_at
from (
  select *, row_number() over (partition by question_id order by answered_at desc) as n
  from answers
  where user_id = 1
) numbered
where n = 1;
```

`distinct on` keeps the first row of each group, so the `order by` must start with the same column. With `n <= 3` in the second version, you get the latest three.

### Window functions

A window function looks at other rows without merging them.

```sql
select
  id,
  user_id,
  total,
  sum(total) over (partition by user_id order by id) as running_total,
  rank()     over (order by total desc)              as place,
  total - lag(total) over (partition by user_id order by id) as difference
from orders;
```

- `partition by` makes groups, but every row stays.
- `order by` inside `over` says in which order the rows are added.
- `lag` and `lead` read the row before and after.

Windows are calculated after `where` and `having`. To filter by such a value, put the query into a subquery, as with `n = 1` above.

### Common table expressions

`with` gives a subquery a name, so a long query reads like a list of steps.

```sql
with paid as (
  select user_id, sum(total) as spent
  from orders
  where status = 'paid'
  group by user_id
)
select u.name, paid.spent
from paid
join users u on u.id = paid.user_id
where paid.spent > 100;
```

Since version 12, Postgres merges a step into the main query if it’s used only once. If it’s used twice, Postgres normally calculates it once and keeps the result. That kept result has no index, which can be slower. `as materialized` and `as not materialized` let you choose.

### NULL in a list

```sql
-- No rows as soon as a single order has no user
select id from users
where id not in (select user_id from orders);

-- Safe
select id from users u
where not exists (select 1 from orders o where o.user_id = u.id);
```

`not in` is a chain of `<>` with `and`. If one link is “unknown”, the whole chain can never become true. `in` doesn’t have this problem, because one match is enough.

Make `not exists` your habit, and you never have to think about it.

## Changing data

### Upsert

Update a row if it exists, insert it if not:

```sql
insert into settings (user_id, name, value)
values (1, 'theme', 'dark')
on conflict (user_id, name) do update
  set value = excluded.value
returning *;
```

The columns in brackets need a primary key or a `unique` rule. `excluded` is the row that you tried to insert.

With `do nothing`, an existing row stays as it is, and `returning` gives no row at all. So an empty result means “it was there already”.

### Deleting rows that others point to

| Rule                  | When the parent is deleted    | Fits                        |
| --------------------- | ----------------------------- | --------------------------- |
| `no action` (default) | The delete fails              | Almost everything           |
| `restrict`            | The same, checked immediately | Customers with invoices     |
| `on delete cascade`   | The children go too           | Lines of an order, sessions |
| `on delete set null`  | The children stay, without it | The author of a comment     |

`cascade` is right when the child is a **part** of the parent. If the child has a value of its own, the delete should fail, so that somebody decides.

### Gaps in ids

An identity column takes its numbers from a **sequence**. A sequence never waits and never takes a number back, so parallel inserts don’t slow each other down.

These cases use up a number without a row: a failed insert, a `rollback`, and `on conflict do nothing`. The ids are unique, but not complete. They also say nothing certain about the order of the commits.

```sql
-- Numbers without gaps: one counter per year, in the same transaction as the invoice
insert into invoice_counters (year, last_number) values (2026, 1)
on conflict (year) do update set last_number = invoice_counters.last_number + 1
returning last_number;
```

Now a second invoice waits until the first is committed. That’s slower and exactly what you want here.

## Indexes

### Indexes on several columns

```sql
create index orders_user_created_idx on orders (user_id, created_at);
```

Think of a phone book, sorted by last name and then by first name.

| Condition                                       | Uses the index well |
| ----------------------------------------------- | ------------------- |
| `user_id = 5`                                   | Yes                 |
| `user_id = 5 order by created_at desc limit 20` | Yes, perfectly      |
| `user_id = 5 and created_at > '2026-01-01'`     | Yes                 |
| `created_at > '2026-01-01'`                     | No                  |

The rule: first the columns that you compare with `=`, then the one for a range or the sorting.

Since version 18, Postgres can also jump from one user to the next inside the index (**skip scan**). That helps if the first column has few different values, such as a status, and not with thousands of users.

### Indexes on foreign keys

The target of a foreign key always has an index, because it’s a primary key or `unique`. The column that points there has none, until you create it.

You need it for two things: to find the orders of a user, and to delete a user. For each deleted user, Postgres checks if orders still point to them.

```sql
create index order_items_order_id_idx on order_items (order_id);
```

In a test with 500,000 rows, deleting 10 parents took 183 ms without this index and less than 1 ms with it. An index that only **starts** with the column is good enough too.

## Transactions and Node

### ACID

| Letter          | Promise                                        | Without it                          |
| --------------- | ---------------------------------------------- | ----------------------------------- |
| **A**tomicity   | All or nothing                                 | Money leaves, but never arrives     |
| **C**onsistency | No transaction leaves broken rules behind      | An order without a user             |
| **I**solation   | Parallel transactions don’t disturb each other | A report with half of a transfer    |
| **D**urability  | What is committed survives a crash             | “Saved”, and gone after a power cut |

Isolation has levels. The default protects you from uncommitted data, but not from everything. The Senior guide shows the rest.

### Transactions with a pool

`pool.query` takes any free connection for each call. A transaction lives on one connection, so take a client and keep it:

```js
const client = await pool.connect();
try {
  await client.query('begin');
  await client.query('update accounts set balance = balance - $1 where id = $2', [50, 1]);
  await client.query('update accounts set balance = balance + $1 where id = $2', [50, 2]);
  await client.query('commit');
} catch (error) {
  await client.query('rollback');
  throw error;
} finally {
  client.release();
}
```

- Without `finally`, an error keeps the connection out of the pool forever.
- Inside the transaction, every query must use `client`. One forgotten `pool.query` runs outside, and is saved even after a `rollback`.

Write this once as a function `transaction(callback)`, and use it everywhere.

### Numbers that arrive as strings

| In Postgres                     | In Node with `pg` |
| ------------------------------- | ----------------- |
| `integer`                       | `number`          |
| `bigint`, also from `count`     | `string`          |
| `numeric`, also from most `sum` | `string`          |
| `timestamptz`                   | `Date`            |
| `jsonb`                         | The parsed object |

The driver is careful: `9007199254740993` doesn’t fit into a JavaScript number without changing.

```sql
select count(*)::int as total from orders;
```

For a count, the cast is fine. For money, keep the string or use whole cents, and don’t calculate with rounded numbers.

**Trap:** TypeScript doesn’t notice. `query<{ total: number }>` is only your claim, and at runtime there’s a string.

### Migrations

A migration is a small SQL file with a number, such as `004_login.sql`. A table in the database remembers which ones have run. A new database runs all of them, production only the new ones.

- **Never edit one that has run elsewhere.** Write the next one.
- **Run them before the new code starts,** and keep them fitting for the old code.
- **Keep them small.** If the third of ten steps fails, you want to know what is left.
- **Going back** usually means a new migration forwards. A dropped column doesn’t return with its data.

## Check yourself

Say the answer out loud, then open it.

- Why does `where count(*) > 5` give an error?

  `where` looks at single rows before the groups exist. The condition belongs into `having`.

- A report shows 210 of income instead of 70. The order has three items. What do you suspect?

  A second join repeats each payment for every item. Add up the payments per order first.

- Your transaction in Node works on your computer, but in production money disappears. What do you check?

  Whether all queries use the same client. With `pool.query`, they may run on different connections.

- There is an index on `(status, created_at)`. Is it good for “the newest 20 orders of all kinds”?

  Not really. The dates are sorted only within each status. This query wants an index on `created_at`.

- `on conflict do nothing returning id` gives no row. Is that an error?

  No. The row existed already, and nothing was inserted. Read it with a `select` if you need its id.
