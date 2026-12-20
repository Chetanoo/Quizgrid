## Modelling

### Normalization

Every fact has one home. The city of a customer belongs to the customer, not to each order. Otherwise you change it in one place, forget the other, and have two truths.

| Sign of trouble                               | Better                                 |
| --------------------------------------------- | -------------------------------------- |
| `phone_1`, `phone_2`, `phone_3`               | A table with one row per phone number  |
| `'red,blue,green'` in one column              | A table, or an array for simple values |
| `customer_name` and `customer_city` on orders | `customer_id`                          |

You don’t need the names of the normal forms in an interview. Know the sentence: each column says something about the key of its table, and about nothing else.

Copy on purpose in two cases:

- **History:** the old value must stay, even if the original changes.
- **Speed:** you measured a slow read, and an index didn’t help.

In the second case, write down who updates the copy, and how to build it again.

### Snapshots

```sql
create table invoice_lines (
  invoice_id   bigint not null,
  product_id   bigint references products (id),
  product_name text not null,          -- as it was on that day
  unit_price   numeric(10, 2) not null, -- as it was on that day
  quantity     integer not null check (quantity > 0)
);
```

`product_id` answers “which product is this?”. The other columns answer “what did we agree on?”. Those are two facts, so this isn’t a forbidden copy.

Ask for each foreign key on a document: if the other row changes tomorrow, may this document change too? For invoices, contracts and certificates, the answer is no.

### Derived state

A value is derived if you can calculate it from other rows: the total of an order, the score of a test, “paid” or “not paid”.

1. **Calculate it first.** It can’t disagree with its source.
2. **Write the rule once,** in a view or a function.
3. **Store it only when you measured that reading is too slow.** Update it in the same transaction as its source, and have a script that compares both.

In Quizgrid, the score is never stored. It comes from the answers each time, and with 20 questions that costs nothing.

**The other side:** a decision isn’t derived. “Cancelled by support at 14:02” exists nowhere else, so it needs its own column or row. If you find yourself guessing a status from five other columns, it probably wants to be stored.

### Choosing ids

|                         | `bigint` identity  | UUID version 4 | UUID version 7      |
| ----------------------- | ------------------ | -------------- | ------------------- |
| Size                    | 8 bytes            | 16 bytes       | 16 bytes            |
| Made by                 | The database       | Anybody        | Anybody             |
| Place in the index      | At the end         | Anywhere       | Near the end        |
| What it tells a visitor | How many there are | Nothing        | When it was created |

```sql
create table uploads (
  id uuid primary key default gen_random_uuid() -- version 4; since Postgres 18 also uuidv7()
);
```

The normal choice is `bigint` inside, and a UUID where people see the id in an address or where a client creates it. Quizgrid does it like this: questions have a number, tests a UUID.

**Trap:** a UUID is hard to guess, but it isn’t a permission. Links get shared, and logs get read.

### Columns or jsonb

```sql
select id, name
from products
where attrs @> '{"color": "red"}';

create index products_attrs_idx on products using gin (attrs);
```

| `jsonb` is good for                        | Normal columns are good for           |
| ------------------------------------------ | ------------------------------------- |
| Attributes that differ per kind of product | Fields that every row has             |
| The raw answer of another API              | Fields in `where`, `join`, `order by` |
| Settings that you always load as a whole   | Money, dates, links to other tables   |

What you give up: the database can’t check the names or types of the fields, a foreign key can’t point out of it, and Postgres estimates badly how many rows will match. Changing one field writes the whole value again.

A typical path: new things start in `jsonb`, and a field moves into a column when you begin to filter by it.

### Soft delete

`deleted_at timestamptz` instead of a real `delete`. It sounds safe and spreads through the whole app:

- Each query needs `deleted_at is null`. A view such as `active_users` helps.
- `unique (email)` still sees the deleted row. Use a partial index:

```sql
create unique index users_active_email_idx on users (email)
where deleted_at is null;
```

- Foreign keys are happy, although the other row is “gone”.
- If a person wants their data erased, you must really erase it or make it anonymous.

Ask why you want it. “Undo” needs some days, not forever. “Who changed what” needs a history table. “The customer left” is a status with a name.

## Choosing a database

### Postgres or a document database

| Question                          | Postgres                  | Document database             |
| --------------------------------- | ------------------------- | ----------------------------- |
| Where is an order with its lines? | In two tables             | In one document               |
| All orders with product 7?        | A simple join             | Needs its own index or a copy |
| A field changes its meaning       | One migration             | Old and new documents live on |
| Rules between things              | Foreign keys, constraints | Mostly in your code           |

Choose a document database if you almost always load and save one whole thing: a form with free fields, a page in a content system, the state of a game.

Don’t choose it “because we don’t know the schema yet”. The code that reads the data always expects some shape. The only question is who checks it.

“Postgres can’t scale” isn’t a good reason either. One server handles many millions of rows, and most products never get further.

### Redis

Redis keeps simple structures in memory: values, counters, lists, sorted sets. An entry can delete itself after a time.

| Good                                      | Dangerous                           |
| ----------------------------------------- | ----------------------------------- |
| Cache                                     | The only copy of orders             |
| Rate limits, counters                     | Anything that needs joins           |
| Sessions, if a lost one means a new login | Data that is bigger than the memory |
| A ranking in a game                       | Locks that protect money            |

It can write to the disk. **Snapshots** save everything from time to time and lose the minutes since then. The **append-only file** usually loses about a second. Find out which one your provider uses.

Ask two questions for each key: what happens if it’s gone, and who deletes it? A cache without an end fills the memory.

A small app doesn’t need Redis. Quizgrid keeps its sessions in Postgres, and one lookup takes about a millisecond.

### Search

```sql
select id, name
from products
where to_tsvector('english', name) @@ websearch_to_tsquery('english', 'running shoe');
```

Postgres cuts the text into words and brings them to their root, so “running shoe” also finds “Shoes for a long run”. With an index on this expression, it’s fast.

| You need                             | Tool                                 |
| ------------------------------------ | ------------------------------------ |
| Words in texts                       | Full-text search in Postgres         |
| A part of a word, similar names      | `pg_trgm` in Postgres                |
| Typos, synonyms, fine ranking        | A search engine                      |
| Numbers next to filters: “Red (124)” | A search engine                      |
| Similar meaning                      | Vectors, for example with `pgvector` |

A search engine is a copy of your data. Send the changes through a queue, accept a short delay, and keep a script that builds the index from zero. Never make it the only home of anything.

## Growing

### One product, many companies

|                           | One table, `tenant_id` | One schema each     | One database each |
| ------------------------- | ---------------------- | ------------------- | ----------------- |
| A migration runs          | Once                   | 200 times           | 200 times         |
| A forgotten `where`       | Shows foreign data     | Finds nothing       | Finds nothing     |
| Restore one customer      | Hard                   | Possible            | Easy              |
| A customer with huge load | Disturbs the others    | Disturbs the others | Can move away     |
| Cost per customer         | Almost nothing         | Small               | High              |

Start with one table. Then protect it: `tenant_id` in every table, at the beginning of most indexes, and row-level security as a second wall.

Sell the own database as an extra for the few customers who need it. Because `tenant_id` is everywhere, you can move one of them later.

### Read replicas

A replica repeats the log of the main server and answers reads. It’s always a little behind.

```text
14:05:00.000  save the new name      → main database
14:05:00.020  reload, read the name  → replica, still has the old one
14:05:00.080  the replica catches up
```

- **Read your own writes:** after a write, send the reads of this user to the main database for some seconds.
- **Choose per query:** reports, lists and search can be old. The own profile, the cart and permissions can’t.
- **Watch the delay.** Under load, it can grow from milliseconds to minutes.

Never decide on a replica and write on the main server. “Is the seat still free?” must be asked where you book it.

A replica doesn’t help if you have too many **writes**, because it must repeat all of them.

### Sharding

Sharding splits the rows over several servers. Go through this list first:

1. Find the expensive queries and fix them.
2. Take a bigger server. It’s boring and works for a long time.
3. Move reading to replicas, and repeated reading to a cache.
4. Move old data out, and logs into another system.
5. Give one big part of the app its own database.

Then choose the key so that **almost every query contains it**.

| Key       | Good                                   | Bad                               |
| --------- | -------------------------------------- | --------------------------------- |
| Customer  | Everything of one customer is together | One huge customer fills a shard   |
| Date      | Old data is easy to remove             | All new writes hit the same shard |
| Random id | The load is even                       | Each question goes to all shards  |

Changing the key later means moving everything. What you lose on day one: joins, transactions and `unique` rules across shards.

## Safety

### Backups

| Danger                                 | Replica        | Backup                          |
| -------------------------------------- | -------------- | ------------------------------- |
| The server breaks                      | Helps          | Helps, but slowly               |
| `delete` without `where`               | Deletes it too | Helps                           |
| A bug writes wrong prices for two days | Has them too   | Helps                           |
| Somebody takes over the account        | Gone too       | Helps, if it’s stored elsewhere |

With a full backup and all logs since then, you can restore to any moment: **point-in-time recovery**. Managed databases usually offer it. Look up how many days yours keeps.

Two numbers to agree on with the business:

- **RPO:** how much data may we lose? A nightly backup means up to 24 hours.
- **RTO:** how long may it take until we run again?

A backup that nobody has ever restored is a hope. Do it regularly, measure the time, and look at the data.

### Rights

```sql
create role app_owner;                  -- owns the tables, only for migrations
create role app_user login;             -- the running app
create role reporting login;            -- only reads

grant select, insert, update, delete on all tables in schema public to app_user;
grant select on all tables in schema public to reporting;
```

With `app_user`, an attacker can still do harm, but can’t drop tables or switch off row-level security. You can go further: no `delete` on invoices, no `select` on the password hashes for reports.

New tables need these rights too. `alter default privileges` does that once and for all.

For a small project, one role is common. Know what you skip, and say so in the interview.

## Database and code

### ORM, query builder or SQL

|                         | ORM (Prisma, TypeORM) | Query builder (Kysely, Drizzle) | Plain SQL               |
| ----------------------- | --------------------- | ------------------------------- | ----------------------- |
| Simple reads and writes | Very short            | Short                           | More typing             |
| Filters that vary       | Good                  | Very good                       | Gluing strings, careful |
| Complex reports         | Often impossible      | Good                            | Everything works        |
| Types                   | Generated             | Checked                         | Your promise            |
| You must know           | The ORM **and** SQL   | SQL                             | SQL                     |

Whatever you choose:

- Log the SQL that really runs, and how many queries a request makes.
- Keep database code in one layer, so that a special query can be plain SQL.
- Test against a real database, not against a mock.

A good interview answer isn’t a winner. It’s a reason: the team, the kind of queries, the lifetime of the project.

### Stored procedures

Functions and procedures run inside the database, in SQL or PL/pgSQL.

| For                                         | Against                                          |
| ------------------------------------------- | ------------------------------------------------ |
| One trip and not ten                        | Harder to test, debug and read                   |
| One rule for all apps that use the database | Changes are migrations, not normal deploys       |
| Less data goes over the network             | Old and new app versions share one procedure     |
| Rights on a function and not on tables      | The load is on the part that is hardest to scale |

A middle way that works for most teams:

- **Constraints** for what must always be true.
- **SQL from the app** for work on many rows. `update … where …` is better than loading 10,000 rows into Node.
- **App code** for decisions, texts and calls to other services.

If three different apps write into one database, the balance moves towards procedures. Better still: give the database one owner and the others an API.

## Check yourself

Say the answer out loud, then open it.

- A customer moves to another city. Should their old invoices change?

  No. The invoice needs a snapshot of the address. The next invoice takes the new one.

- The team wants a column `order_count` on users, because the page is slow. What do you ask first?

  What the plan of the query looks like. An index on `orders (user_id)` is often enough, and it’s never wrong.

- Redis restarts empty. What should happen in a good design?

  The app is slower for a while, and some people log in again. Nothing is lost forever.

- Why is “created at” a bad key for sharding?

  Today’s rows all land on one shard. It does all the writing while the others do nothing.

- The nightly backup has been green for two years. Are you safe?

  You don’t know until somebody restores one. Green means that a file was written.
