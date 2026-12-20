## Tables and their rules

### Primary keys

A primary key is the name tag of a row. It’s unique, never `null`, and other tables use it to point to the row.

```sql
create table customers (
  id         bigint generated always as identity primary key,
  email      text not null unique,
  created_at timestamptz not null default now()
);
```

A good key never changes and has no meaning. An email address, a phone number or a product code looks unique today, but one day somebody changes it. So use an `id` as the key, and give the email a `unique` rule.

`generated always as identity` lets Postgres count for you. In older code you’ll see `serial`, which does nearly the same.

### Foreign keys

A foreign key is a column that points to a row in another table. The database checks that the row exists.

```sql
create table invoices (
  id          bigint generated always as identity primary key,
  customer_id bigint not null references customers (id)
);
```

- You can’t insert an invoice for a customer who doesn’t exist.
- You can’t delete a customer who still has invoices, unless you allow it with `on delete`.

Without this rule, a bug leaves rows that point to nothing, and you find them months later.

### Many to many

| Relation                      | How to store it                         |
| ----------------------------- | --------------------------------------- |
| One customer, many invoices   | `customer_id` on the invoice            |
| One user, exactly one profile | `user_id` on the profile, with `unique` |
| Many books, many authors      | A third table with one row per pair     |

```sql
create table book_authors (
  book_id   bigint not null references books (id),
  author_id bigint not null references authors (id),
  position  integer not null,
  primary key (book_id, author_id)
);
```

The primary key of two columns stops the same pair from appearing twice. Facts about the pair also live here, such as the position of the name on the cover.

**Trap:** a list of ids in a text column, like `'3,7,12'`. No foreign key can check it, and you can’t join it in a normal way.

### Constraints

| Rule       | It refuses                                       |
| ---------- | ------------------------------------------------ |
| `not null` | A missing value                                  |
| `unique`   | A value that exists already                      |
| `check`    | A row that breaks your condition, as `price > 0` |

The API checks the input too, because it can give a friendly message for each field. The database is the last guard. It also catches import scripts, a second service, changes by hand and two requests that arrive at the same moment.

**Trap:** `unique` allows many rows with `null`, because two unknown values don’t count as equal.

### Numbers and money

| Type                       | Use it for                              |
| -------------------------- | --------------------------------------- |
| `integer`, `bigint`        | Counting, ids, money in whole cents     |
| `numeric(10, 2)`           | Money and everything that must be exact |
| `real`, `double precision` | Measured values, such as a temperature  |

```sql
select 0.1::double precision + 0.2::double precision; -- 0.30000000000000004
select 0.1::numeric + 0.2::numeric; -- 0.3
```

It’s the same problem as in JavaScript. The short types are quick, but they store many decimal numbers only approximately.

### Dates and time zones

- **`timestamptz`:** one exact moment. Use it for almost everything: created, paid, logged in.
- **`timestamp`:** what a clock on a wall shows, without saying on which wall.
- **`date`:** a day without a time, such as a birthday.

```sql
set timezone = 'America/Asuncion';
select '2026-12-20 10:00'::timestamptz; -- 2026-12-20 10:00:00-03
set timezone = 'Europe/Warsaw';
select '2026-12-20 10:00-03'::timestamptz; -- 2026-12-20 14:00:00+01
```

Both lines show the same moment. The name `timestamptz` is misleading: it doesn’t save the zone. For “every day at 9:00 where the user lives”, save the zone in its own column, for example `Europe/Warsaw`.

## Reading data

### Joins

Anna has two orders, Ben has one, Cleo has none.

| Query                    | Result                            |
| ------------------------ | --------------------------------- |
| `users join orders`      | Anna, Anna, Ben                   |
| `users left join orders` | Anna, Anna, Ben, Cleo with `null` |

```sql
select u.name, o.id
from users u
left join orders o on o.user_id = u.id;

-- Only users without any order
select u.name
from users u
left join orders o on o.user_id = u.id
where o.id is null;
```

`join` is short for `inner join`. A `right join` is a `left join` with the tables swapped, and you’ll rarely need it.

### NULL

`null` means “unknown”. Every comparison with it gives `null`, and `where` keeps only rows where the condition is true.

| You write                      | Rows without a phone |
| ------------------------------ | -------------------- |
| `phone = null`                 | Never found          |
| `phone <> '123'`               | Also not found       |
| `phone is null`                | Found                |
| `phone is distinct from '123'` | Found                |

For a replacement value, use `coalesce(phone, 'no phone')`. It takes the first value that isn’t `null`.

### Counting and grouping

`group by` turns many rows into one row per group. The `select` may contain the grouped columns and aggregates such as `count`, `sum`, `min` and `max`.

```sql
select u.id, u.name, count(o.id) as orders, coalesce(sum(o.total), 0) as spent
from users u
left join orders o on o.user_id = u.id
group by u.id;
```

`u.name` is allowed here, because `u.id` is the primary key and each id has only one name.

- `count(*)` counts rows.
- `count(phone)` counts rows where the phone isn’t `null`.
- `count(distinct city)` counts different cities.

**Trap:** `count(*)` after a `left join` gives 1 for a user without orders, because there is one row with `null`. Count a column of the right table instead.

### Sorting

Without `order by`, the database returns the rows in whatever order is easiest. In a small test table, that’s often the order of the inserts, so the mistake stays hidden until production.

```sql
select id, total, created_at
from orders
order by created_at desc, id desc
limit 20;
```

The `id` at the end matters. If two orders have the same time, their order would be open again, and pages could show a row twice or never.

### Views

A view is a query with a name. It has no data of its own.

```sql
create view open_orders as
select id, user_id, total
from orders
where status = 'open';

select count(*) from open_orders;
```

Use one if the same rule appears in several queries. Quizgrid has the view `latest_answers`, and both “Fresh” and “Mistakes” read it. So the rule “only the latest answer counts” exists once.

A view doesn’t make a query faster. And you can’t drop a column that a view uses until you change the view.

### Indexes

An index is a sorted list of values with the place of each row. Looking up one email in a million takes a handful of steps and not a million.

```sql
create index orders_user_id_idx on orders (user_id);
```

It isn’t free: it needs space, and each insert has to write into it as well. Good candidates are columns in `where`, in joins and in `order by`. `primary key` and `unique` create their own index, so don’t add a second one.

## Changing data

### Returning the new row

```sql
insert into users (name, email)
values ('Dora', 'dora@example.com')
returning id, created_at;
```

One statement inserts the row and gives you its values, including those that the database filled in. `update … returning` shows the rows after the change, and `delete … returning` the rows that are gone.

### Update and delete safely

```sql
begin;
delete from orders where status = 'cancelled'; -- read the number of rows
rollback; -- or commit, if the number is right
```

1. Write a `select` with the condition and look at the rows.
2. Open a transaction with `begin`.
3. Change the `select` into a `delete` or `update`, and read the number of rows.
4. `commit` if the number is what you expected. Otherwise `rollback`.

**Trap:** don’t go for a coffee between `begin` and `commit`. The rows stay locked until you decide.

### Transactions

A transaction makes several statements count as one: all or nothing.

```sql
begin;
update accounts set balance = balance - 50 where id = 1;
update accounts set balance = balance + 50 where id = 2;
commit;
```

If the app or the server dies before `commit`, Postgres undoes everything. Other users see neither of the two changes until the `commit`, and then both.

A single statement is always a small transaction of its own. An `update` of a thousand rows changes all of them or none.

## Check yourself

Say the answer out loud, then open it.

- A list shows all users except those named Ben, with `where nickname <> 'Ben'`. Why are some users missing?

  Those without a nickname. `null <> 'Ben'` isn’t true, so `where` drops them. Use `is distinct from`.

- You sort orders by date and show 20 per page. One order appears on page 1 and again on page 2. Why?

  Several orders have the same date, and their order isn’t fixed. Add the `id` as the last sort column.

- The API checks that an email is free. A week later, two accounts have the same one. How?

  Two requests checked at the same moment, and both saw it as free. A `unique` rule would have refused the second.

- Why does a view not help when a report is slow?

  It only gives the query a name. Each time you read the view, the whole query runs.

- A customer has no orders, but your statistic says 1. What did you write?

  Probably `count(*)` after a `left join`. `count(orders.id)` gives 0.
