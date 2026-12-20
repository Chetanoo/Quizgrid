import { readGuide } from './guides.ts';
import type { TopicContent } from './types.ts';

// Texts use inline Markdown: `code`, **bold** and [links](https://example.com).
export const databases: TopicContent = {
  slug: 'databases',
  name: 'Databases',
  sections: [
    {
      name: 'Junior',
      description: 'Tables, joins, NULL, transactions',
      color: 'blue',
      guide: readGuide('databases/junior'),
      questions: [
        {
          key: 'databases-j1',
          guideHeading: 'Primary keys',
          text: 'What is a primary key, and why do most tables use an `id` for it instead of the email address?',
          explanation:
            'A primary key identifies one row. It’s unique and never `null`, and other tables point to it. An email address is unique too, but people change it, and then every table that points to it must change as well. Keep the `id` as the key, and give the email its own `unique` rule.',
          options: [
            {
              text: 'It sorts the rows on the disk by their age; an email has no such order, so new rows would be lost',
            },
            {
              text: 'It protects the row from other users; an email is public, so anybody could use it to read the row',
            },
            {
              text: 'It identifies one row and should never change; an email can change, and other tables point to the key',
              isCorrect: true,
            },
            {
              text: 'It is a hidden number that Postgres adds to each table; an email would need a type of its own first',
            },
          ],
        },
        {
          key: 'databases-j2',
          guideHeading: 'Foreign keys',
          text: 'What does a foreign key do? What happens when you insert an order for a user who doesn’t exist?',
          explanation:
            'A foreign key says: this value must exist over there. It works in both directions, so you also can’t delete a user who still has orders, unless you chose another rule with `on delete`. That way, no order ever belongs to nobody, whatever the code does.',
          options: [
            {
              text: 'It links two tables for faster reading; the order is saved, and its user is set to `null`',
            },
            {
              text: 'The value must exist in the other table; the order is saved, and the next join shows an error',
            },
            {
              text: 'It links two tables for faster reading; the order goes in, and a user with this id is created',
            },
            {
              text: 'The value must exist in the other table; the database refuses the order and reports an error',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'databases-j3',
          guideHeading: 'Joins',
          text: 'Some users have no orders. Which users do you get with `inner join`, and which with `left join`?',
          explanation:
            'A `left join` keeps every row of the left table, here the users. If nothing fits on the right, those columns are `null`. An `inner join` needs a match on both sides. In both cases, a user with three orders appears three times.',
          options: [
            {
              text: '`inner join` keeps all users, with `null` in the order columns; `left join` leaves out those without orders',
            },
            {
              text: 'Both give you all users; `left join` only puts the columns of the users to the left of the order columns',
            },
            {
              text: '`inner join` gives you each user only once; `left join` repeats a user for each order and leaves out the rest',
            },
            {
              text: '`inner join` leaves out users without orders; `left join` keeps them, with `null` in the order columns',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'databases-j4',
          guideHeading: 'NULL',
          text: 'Why does `where phone = null` find nothing, and what do you write instead?',
          explanation:
            "Is one unknown number equal to another unknown number? Nobody knows, so the result is `null` and not true, and `where` keeps only what is true. The same rule hides rows elsewhere: `where phone <> '1'` also leaves out everybody without a phone number.",
          options: [
            {
              text: "`null` is saved as an empty text, so the comparison is wrong; write `where phone = ''` instead",
            },
            {
              text: '`null` means unknown, so a comparison with it is never true; write `where phone is null`',
              isCorrect: true,
            },
            {
              text: "`null` needs quotes like every other value in a condition; write `where phone = 'null'`",
            },
            {
              text: '`null` is a value that only JavaScript knows; write `where phone = undefined` to find the rows',
            },
          ],
        },
        {
          key: 'databases-j5',
          guideHeading: 'Many to many',
          text: 'A book can have several authors, and an author can have several books. Which tables do you need?',
          explanation:
            'A column `book_id` on the author allows only one book. A third table, for example `book_authors (book_id, author_id)`, holds the pairs. Its primary key is both columns together, so the same pair can’t exist twice. Facts about the pair also belong there, such as the order of the names on the cover.',
          options: [
            {
              text: 'Books and authors, and each author has a column `book_id` that points to the row of the book',
            },
            {
              text: 'One table with a row for each book, and the columns `author_1`, `author_2` and `author_3` in it',
            },
            {
              text: 'Books and authors, and each book has a text column with the ids of its authors, split by commas',
            },
            {
              text: 'Books, authors, and a third table with one row for each pair of a book and one of its authors',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'databases-j6',
          guideHeading: 'Constraints',
          text: 'What do `not null`, `unique` and `check` do? Why do you need them when the API already validates the input?',
          explanation:
            '`not null` refuses a missing value, `unique` a second equal one, and `check` everything that breaks your condition, such as `price >= 0`. The API gives friendly messages. But a script or a second service writes past it. And two parallel requests can both see that an email is free: only `unique` stops the second one.',
          options: [
            {
              text: 'They refuse missing, repeated and wrong values; scripts, bugs and parallel requests get past the API check',
              isCorrect: true,
            },
            {
              text: 'They replace the check in the API; if you keep both, each error is reported twice and confuses the client',
            },
            {
              text: 'They make reading faster, because the values are sorted; the API check only helps the user with the form',
            },
            {
              text: 'They repair bad values before they are saved; the API check can only refuse them and show a message',
            },
          ],
        },
        {
          key: 'databases-j7',
          guideHeading: 'Numbers and money',
          text: 'Which column type do you choose for a price, and what goes wrong with `real` or `double precision`?',
          explanation:
            'In `double precision`, `0.1 + 0.2` gives `0.30000000000000004`, because a binary number can’t hold 0.1 exactly. One wrong digit is nothing, but a sum over thousands of rows no longer fits the invoices. `numeric(10, 2)` calculates exactly. Whole cents in a `bigint` work too, and many payment services do it this way.',
          options: [
            {
              text: '`text`, because nothing is ever rounded there; the other two lose the currency sign when you save it',
            },
            {
              text: '`numeric`, or whole cents in an integer; the other two store many decimal numbers only approximately',
              isCorrect: true,
            },
            {
              text: '`real`, because it needs the least space; `double precision` only adds digits that no customer sees',
            },
            {
              text: '`double precision`; `real` has too few digits, but with twice the space, all cents are stored exactly',
            },
          ],
        },
        {
          key: 'databases-j8',
          guideHeading: 'Indexes',
          text: 'What is an index, and why don’t you simply add one to every column?',
          explanation:
            'It works like the index of a book: it’s sorted, and it tells you the page. Without it, Postgres reads the whole table to find one email. But each insert must also write into every index. So create one for the columns you search, join or sort by. A primary key and a `unique` rule bring their own index.',
          options: [
            {
              text: 'A rule that keeps the values in a column unique; with one everywhere, no value could repeat',
            },
            {
              text: 'A helper structure, usually a sorted tree, that finds rows fast; each needs space and slows writing',
              isCorrect: true,
            },
            {
              text: 'A copy of the whole table in memory; each one is so big that a server has only room for a few',
            },
            {
              text: 'A list of the rows that are read most; with too many lists, Postgres can’t decide which to read',
            },
          ],
        },
        {
          key: 'databases-j9',
          guideHeading: 'Dates and time zones',
          text: '`timestamp` or `timestamptz` for `created_at`? What is the difference when users live in different time zones?',
          explanation:
            '`timestamptz` turns the input into UTC, and back into the time zone of the connection when you read it. It does **not** remember the original zone, although the name sounds like it. `timestamp` saves only what a clock on a wall shows, and nobody knows on which wall. If you need the zone of the user, save it in its own column.',
          options: [
            {
              text: '`timestamp`; it turns each time into UTC by itself, while `timestamptz` saves the local time',
            },
            {
              text: '`timestamp`; it saves the moment with the zone of the server, so it is the same for all users',
            },
            {
              text: '`timestamptz`; it saves the time zone of each user next to the time, so you can show it later',
            },
            {
              text: '`timestamptz`; it saves an exact moment, and shows it in the time zone of the connection',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'databases-j10',
          guideHeading: 'Update and delete safely',
          text: 'You run `delete from users` and forget the `where`. What happens, and how can you protect yourself before you press Enter?',
          explanation:
            'SQL asks no questions and has no undo. But inside a transaction, nothing is final until `commit`. If you expected one row and read `DELETE 48210`, type `rollback`. A second habit: first write a `select` with the same `where`, and look at the rows.',
          options: [
            {
              text: 'All rows are deleted; start with `begin`, read the number of rows, and then `commit` or `rollback`',
              isCorrect: true,
            },
            {
              text: 'Only the first row is deleted; a `delete` without a condition has a limit of one row for safety',
            },
            {
              text: 'All rows are deleted; type `undo` in the same session, which works until you close the connection',
            },
            {
              text: 'Postgres asks if you are sure; answer with no, add the missing condition and run the command again',
            },
          ],
        },
        {
          key: 'databases-j11',
          guideHeading: 'Counting and grouping',
          text: 'What is the difference between `count(*)`, `count(phone)` and `count(distinct city)`?',
          explanation:
            '`count(*)` counts rows. `count(phone)` counts values and skips `null`. `distinct` first removes repeated values, and `null` isn’t counted there either. This matters after a `left join`: for a customer without orders, `count(*)` gives 1, and `count(orders.id)` gives 0.',
          options: [
            {
              text: 'All rows in each case; the name in brackets only tells Postgres which index to use',
            },
            {
              text: 'The number of columns, the number of phone numbers, and the users in each of the cities',
            },
            {
              text: 'All rows, the rows that have a phone number, and the number of different cities',
              isCorrect: true,
            },
            {
              text: 'The rows without any `null`, the different phone numbers, and the rows with a city',
            },
          ],
        },
        {
          key: 'databases-j12',
          guideHeading: 'Counting and grouping',
          text: 'You need the number of orders per customer from the `orders` table. What does `group by` do, and which columns may stand in the `select`?',
          explanation:
            'Ten orders become one row. So `status` makes no sense there: which of the ten should it show? Postgres refuses with an error instead of guessing. If you group by the primary key of a table, you may also select its other columns, because each group has only one value for them.',
          options: [
            {
              text: 'It removes orders that appear twice; allowed are all columns that have no `null` in any of the rows',
            },
            {
              text: 'It makes one row per customer; allowed are all columns, and you see the values of the newest order',
            },
            {
              text: 'It makes one row per customer; allowed are the grouped columns and aggregates such as `count(*)`',
              isCorrect: true,
            },
            {
              text: 'It sorts the orders by customer; allowed are all columns, because none of the rows disappears',
            },
          ],
        },
        {
          key: 'databases-j13',
          guideHeading: 'Sorting',
          text: 'A query has no `order by`. In which order do the rows come back, and can you rely on it?',
          explanation:
            'A table is a set of rows without an order. After a simple `update`, the changed row often appears at the end, because Postgres writes a new version of it. If two rows have the same date, their order is open again. So end with something unique: `order by created_at desc, id desc`.',
          options: [
            {
              text: 'In any order; you can’t rely on it, because it can change after an update or with more data',
              isCorrect: true,
            },
            {
              text: 'In the order of the inserts; you can rely on it, because new rows are always added at the end',
            },
            {
              text: 'In the order of the last change; you can rely on it, because Postgres saves the time of each one',
            },
            {
              text: 'In the order of the primary key; this holds as long as the table has a primary key',
            },
          ],
        },
        {
          key: 'databases-j14',
          guideHeading: 'Returning the new row',
          text: 'You insert a row and need its new id for the next step. How do you get it safely?',
          explanation:
            'Between your insert and `select max(id)`, another request can insert a row, and then you get its id. `returning` is part of the same statement, so nothing comes in between. It also works with `update` and `delete`, and it can return every column, for example a default such as `created_at`.',
          options: [
            {
              text: 'Search for the row by its name and its date; the two together are unique in almost every table',
            },
            {
              text: 'Add `returning id` to the insert; it gives you the id of exactly the row that you have inserted',
              isCorrect: true,
            },
            {
              text: 'Run `select max(id)` right after the insert; the highest number always belongs to your new row',
            },
            {
              text: 'Count the rows before the insert and add one; the ids have no gaps, so the result is always exact',
            },
          ],
        },
        {
          key: 'databases-j15',
          guideHeading: 'Transactions',
          text: 'Money moves from one account to another in two updates, and the app crashes between them. What protects the money?',
          explanation:
            '`begin`, two updates, `commit`. If the connection breaks before the `commit`, Postgres undoes the first update by itself. `try/catch` doesn’t help here, because a crashed app runs no more code. Put everything into the transaction that must be true together, and nothing else, so that it stays short.',
          options: [
            {
              text: 'A transaction: both updates count only after the `commit`, and after a crash, neither of them does',
              isCorrect: true,
            },
            {
              text: 'A backup: after a crash, the database is loaded again in the state from before the first update',
            },
            {
              text: 'A `try/catch` in the app: when the second update doesn’t come, it runs the first one backwards',
            },
            {
              text: 'A foreign key: it connects the two accounts, so one of them can’t change without the other one',
            },
          ],
        },
        {
          key: 'databases-j16',
          guideHeading: 'Views',
          text: 'What is a view, and where is its data stored?',
          explanation:
            '`select * from active_users` runs the query behind the name, so the result is always current. A view doesn’t make anything faster. It’s good for a rule that several queries need: write it once and give it a name. In Quizgrid, the view `latest_answers` does this for “Fresh” and “Mistakes”. A **materialized** view is different, because it saves the result.',
          options: [
            {
              text: 'A part of a table that you lock for yourself; its data stays in your connection until you close it',
            },
            {
              text: 'A list that lives in memory; its data is quick to read, and it is gone after a restart of the server',
            },
            {
              text: 'A saved query with a name; the data stays in the tables, and the query runs each time you read it',
              isCorrect: true,
            },
            {
              text: 'A copy of a table for reading; it has its own data on the disk, which Postgres updates every night',
            },
          ],
        },
      ],
    },
    {
      name: 'Mid',
      description: 'Indexes, upserts, ACID, SQL from Node',
      color: 'teal',
      guide: readGuide('databases/mid'),
      questions: [
        {
          key: 'databases-m1',
          guideHeading: 'Where and having',
          text: 'You want only customers with more than five paid orders. Which condition goes into `where`, which into `having`, and why?',
          explanation:
            'The order of the work is: `where` picks rows, `group by` makes groups, `having` picks groups. While `where` runs, `count(*)` doesn’t exist yet. Put every condition on single rows into `where`. Then Postgres has fewer rows to group, and the query is easier to read.',
          options: [
            {
              text: 'Both into `having`, because a query with a `group by` is not allowed to contain a `where` at the same time',
            },
            {
              text: '“Paid” into `where`, because it is about single rows; “more than five” into `having`, because it needs the groups',
              isCorrect: true,
            },
            {
              text: '“Paid” into `having`, because it is about the orders; “more than five” into `where`, because it is a number',
            },
            {
              text: 'Both into `where`, because `having` is only the older name for it, and both words do exactly the same thing',
            },
          ],
        },
        {
          key: 'databases-m2',
          guideHeading: 'Conditions on a left join',
          text: "You `left join` orders to users and add `where orders.status = 'paid'`. Users without orders disappear. Why, and how do you keep them?",
          explanation:
            "The join first keeps these users, with `null` in all order columns. Then `where` asks if `null = 'paid'`, and that isn’t true. Inside `on`, the condition decides which orders fit, not which users stay. Remember: a `where` on the right table turns a `left join` into an `inner join`.",
          options: [
            {
              text: 'Their status is `null`, so the `where` removes them; move the condition into the `on` of the join',
              isCorrect: true,
            },
            {
              text: "Their status is `'open'` by default; add `or orders.status = 'open'` to the end of the condition",
            },
            {
              text: 'A `left join` with a `where` always needs a match; use a `right join` to get the missing users back',
            },
            {
              text: 'The `where` runs before the join and removes them; write it before the `left join` in the query',
            },
          ],
        },
        {
          key: 'databases-m3',
          guideHeading: 'Sums that are too high',
          text: 'You join orders with their items and their payments, and the sum of the payments is too high. What happened?',
          explanation:
            'Three items and two payments of one order make 3 × 2 = 6 rows, so each payment is added three times. `sum(distinct amount)` looks like a fix, but then two equal payments count as one. Calculate the sum for each order in a subquery, and join the finished numbers. Do the same for the items, so that each side has one row per order.',
          options: [
            {
              text: 'The join also takes payments of other orders; add a `limit`, so that each order appears only once',
            },
            {
              text: 'Each payment is repeated for every item of its order; add up the payments before you join them',
              isCorrect: true,
            },
            {
              text: 'Payments that were cancelled are still there; run `vacuum`, so that only the real payments are left',
            },
            {
              text: 'Each payment is rounded up by `sum`; use `double precision` for the amounts and round at the end',
            },
          ],
        },
        {
          key: 'databases-m4',
          guideHeading: 'The latest row of each group',
          text: 'A user answered the same question many times. How do you get only the latest answer for each question?',
          explanation:
            '`max(answered_at)` gives you the date, but not the answer that belongs to it. `distinct on` exists only in Postgres. It keeps the first row of each group, so the `order by` decides which one you get. `row_number()` works in most databases. The view `latest_answers` in Quizgrid uses `distinct on`.',
          options: [
            {
              text: 'With `order by answered_at desc limit 1`; the limit counts again from the start for each question',
            },
            {
              text: 'With `distinct on (question_id)` and a fitting `order by`, or with `row_number()` and then only number 1',
              isCorrect: true,
            },
            {
              text: 'With `select distinct question_id, option_id`; of the repeated rows, `distinct` keeps the newest one',
            },
            {
              text: 'With `group by question_id` and `max(answered_at)`; all other columns then come from the same row',
            },
          ],
        },
        {
          key: 'databases-m5',
          guideHeading: 'Window functions',
          text: 'What can a window function such as `sum(...) over (...)` do that `group by` can’t?',
          explanation:
            '`group by` turns ten orders into one row. A window function adds a value to each of the ten. `partition by` says which rows belong together, and `order by` in which order they are added. Typical uses: a running total, a rank, and the difference from the row before with `lag()`.',
          options: [
            {
              text: 'Change the rows while it reads them, for example to save the new total in a column of the table',
            },
            {
              text: 'Build groups from more than one column, for example to add up the orders per city and year',
            },
            {
              text: 'Calculate over several rows and still keep every single row, for example for a running total',
              isCorrect: true,
            },
            {
              text: 'Stop before all rows are read, for example to show the total of a very big table in a moment',
            },
          ],
        },
        {
          key: 'databases-m6',
          guideHeading: 'Common table expressions',
          text: 'What is a common table expression (`with`), and does it make a query faster?',
          explanation:
            'A long query becomes a few steps with names, and you read them from top to bottom. Postgres usually merges such a step into the main query, as if you had written a subquery. If the query uses a step more than once, it’s normally calculated once and kept. With `materialized` or `not materialized`, you decide it yourself.',
          options: [
            {
              text: 'A loop written in SQL that runs again for each row of the result; it is always slower',
            },
            {
              text: 'A saved query for the whole database that Postgres has already planned; it is faster',
            },
            {
              text: 'A temporary table for one connection, with its rows in memory; it is always faster',
            },
            {
              text: 'A subquery with a name at the start of the query; it mostly helps the reader, not the speed',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'databases-m7',
          guideHeading: 'NULL in a list',
          text: '`where id not in (select user_id from orders)` returns no rows, although some users have no orders. Why, and what is safer?',
          explanation:
            '`id not in (1, null)` means `id <> 1 and id <> null`. The second part is never true, so no row passes. One single order without a user is enough. `not exists` asks if there is a matching row, and a `null` can’t confuse it.',
          options: [
            {
              text: '`not in` only looks at the first value of the list; `not any` is safer, because it looks at all',
            },
            {
              text: 'The list is too long, so Postgres leaves it empty; a `limit` in the subquery keeps it short enough',
            },
            {
              text: 'The list contains a `null`, so the condition is never true; `not exists` doesn’t have this problem',
              isCorrect: true,
            },
            {
              text: '`not in` only works with values you type in; a `join` is safer, because it may contain a subquery',
            },
          ],
        },
        {
          key: 'databases-m8',
          guideHeading: 'Upsert',
          text: 'Save a user’s setting in a table with `unique (user_id, name)`: update it if it exists, insert it if not. Why is `select` first a weak solution, and what is better?',
          explanation:
            '`on conflict` decides in one step, so no other request can come in between. It needs a primary key or a `unique` rule on these columns, here `(user_id, name)`, because that is how Postgres knows what a conflict is. In the `do update` part, `excluded` is the row that you wanted to insert.',
          options: [
            {
              text: 'A `select` can return an old value from the cache; a short pause before the insert is better',
            },
            {
              text: 'Two requests can both find nothing and both insert; `insert … on conflict … do update` is better',
              isCorrect: true,
            },
            {
              text: 'Two statements cost twice the time; deleting the row and always inserting a new one is better',
            },
            {
              text: 'A `select` locks the table for all others; an `update` that runs twice in a row is the better way',
            },
          ],
        },
        {
          key: 'databases-m9',
          guideHeading: 'Indexes on several columns',
          text: 'An index covers `(user_id, created_at)`. Which queries can use it well, and which can’t?',
          explanation:
            'It’s like a phone book, sorted by last name and then by first name. To find everybody called Anna, you must read the whole book. So the column that you compare with `=` comes first, and the range or the sorting after it. Since version 18, Postgres can jump through such an index, but that only helps if the first column has few different values.',
          options: [
            {
              text: 'Good for `created_at`, also when sorted by `user_id`; bad for a condition on `user_id` alone',
            },
            {
              text: 'Good for a condition on either of the two columns; bad for a query that uses both at the same time',
            },
            {
              text: 'Good for queries that contain both columns in this order; bad for every other kind of query',
            },
            {
              text: 'Good for `user_id`, also when sorted by `created_at`; usually poor for a condition on `created_at` alone',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'databases-m10',
          guideHeading: 'Indexes on foreign keys',
          text: 'Does Postgres create an index for a foreign key column by itself? What gets slow without one?',
          explanation:
            'Only the column that it **points to** has an index, because it’s a primary key or unique. When you delete a user, Postgres must make sure that no order points to them, and without an index it reads all orders. In a test with 500,000 rows, deleting 10 rows took 183 ms without the index and less than 1 ms with it.',
          options: [
            {
              text: 'Yes, but only for integers; with a `uuid` column, all joins between the two tables get slow',
            },
            {
              text: 'No; every insert gets slow, because Postgres must search the other table without an index for it',
            },
            {
              text: 'No; deleting a row in the other table gets slow, and so does finding all the rows that point to it',
              isCorrect: true,
            },
            {
              text: 'Yes, always; things only get slow if you drop this index yourself to make your inserts faster',
            },
          ],
        },
        {
          key: 'databases-m11',
          guideHeading: 'Deleting rows that others point to',
          text: '`on delete cascade`, `restrict` or `set null`: choose for the lines of an order, a customer whose invoices must be kept, and the author of a comment (`author_id` may be empty).',
          explanation:
            'The lines of an order make no sense without it, so they go too. Invoices must stay, so the database should refuse to delete the customer. A comment can stay without its author, shown as “deleted user”. `cascade` works silently and can run through many tables, so use it only for real parts of a thing.',
          options: [
            {
              text: '`cascade` for all of them, because a row that points to something deleted is always useless',
            },
            {
              text: '`restrict` for the lines, `set null` for the customer, `cascade` for the author of the comment',
            },
            {
              text: '`cascade` for the lines, `restrict` for the customer, `set null` for the author of the comment',
              isCorrect: true,
            },
            {
              text: '`set null` for the lines, `cascade` for the customer, `restrict` for the author of the comment',
            },
          ],
        },
        {
          key: 'databases-m12',
          guideHeading: 'ACID',
          text: 'What do the four letters of ACID promise?',
          explanation:
            '**Atomicity:** otherwise money leaves one account and never arrives. **Consistency:** otherwise a transaction leaves broken rules behind, such as an order without a user. **Isolation:** otherwise a report sees half of a transfer. **Durability:** otherwise a power cut loses what the user saw as saved.',
          options: [
            {
              text: 'Every user has access, columns have a type, ids are never used twice, and deleted data can be restored',
            },
            {
              text: 'Queries are always answered, results are correct, nobody has to wait, and failed queries are repeated',
            },
            {
              text: 'Single values in each column, clean tables, an index for each key, and a copy of the data elsewhere',
            },
            {
              text: 'All or nothing, the rules hold, parallel transactions don’t disturb each other, and saved data stays saved',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'databases-m13',
          guideHeading: 'Transactions with a pool',
          text: "In Node you call `pool.query('begin')`, then two updates, then `pool.query('commit')`. Why is this not a safe transaction?",
          explanation:
            'The `begin` may go to connection 1 and the updates to connection 2, where each one is saved at once. With one user on your computer it usually works, because the pool gives you the same free connection again. Take one client, run everything on it, and give it back in `finally`. If you forget `release()`, the pool is soon empty.',
          options: [
            {
              text: 'Each call can get another connection, but a transaction lives on one; take one client with `pool.connect()`',
              isCorrect: true,
            },
            {
              text: 'The pool collects the queries and sends them later; call `pool.flush()` right before you send the `commit`',
            },
            {
              text: 'A pool is only made for reading; open a second one with the option `write: true` for all your transactions',
            },
            {
              text: 'The four calls run at the same time, even with `await`; put them into one `Promise.all` to keep their order',
            },
          ],
        },
        {
          key: 'databases-m14',
          guideHeading: 'Migrations',
          text: 'What is a versioned migration, and why do you never edit one that has already run in production?',
          explanation:
            'A table in the database remembers which migrations have run. If you edit an old file, production skips it, but a new database gets the new text. From then on, your tests and production have different tables. Write a new migration that corrects the old one. As long as it has run only on your own computer, you may still edit it.',
          options: [
            {
              text: 'A move of the data to a new server; an edited one starts again and writes all the rows a second time',
            },
            {
              text: 'A backup right before each deploy; an edited one no longer fits the data and can’t be restored',
            },
            {
              text: 'A list of all tables as they are now; an edited one drops each table that is missing in the new text',
            },
            {
              text: 'A numbered change of the tables, kept in Git; an edited one doesn’t run again, so the databases differ',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'databases-m15',
          guideHeading: 'Numbers that arrive as strings',
          text: "`select count(*)` arrives in Node as the string `'42'`. Why, and what do you do about it?",
          explanation:
            "JavaScript numbers are exact only up to 2^53, and `bigint` goes much further. So the driver `pg` gives you text and lets you decide. `count(*)::int` is fine as long as the number stays below about two billion. `sum` and `numeric` also arrive as text. The classic bug is `'42' + 1`, which gives `'421'`.",
          options: [
            {
              text: '`count` returns a `bigint`, which can be too big for a JavaScript number; cast it, or convert it on purpose',
              isCorrect: true,
            },
            {
              text: '`count` returns a text, so that it can also contain an estimate; use `length(count(*))` to get the number',
            },
            {
              text: 'The driver sends every value as text, because that is quicker; call `JSON.parse` for each row of the result',
            },
            {
              text: 'The result has no column name, so its type is unknown; write `count(*) as total`, and you get a number',
            },
          ],
        },
        {
          key: 'databases-m16',
          guideHeading: 'Gaps in ids',
          text: 'The ids jump from 41 to 43, although nobody deleted a row. Why, and can you use such ids as invoice numbers?',
          explanation:
            'A sequence gives out numbers without waiting for anybody, so it never takes one back. A failed insert leaves a gap, and so does `on conflict do nothing`. If invoices must have no gaps, keep a counter in a row of its own, and raise it in the same transaction as the invoice. Then invoices wait for each other, and that is the price.',
          options: [
            {
              text: 'A failed insert also uses up a number; no, numbers without gaps need a counter of their own',
              isCorrect: true,
            },
            {
              text: 'Postgres keeps some numbers as a reserve; yes, if you switch off the reserve for this table',
            },
            {
              text: 'Two inserts shared one number, and one moved on; yes, because both of them are still saved',
            },
            {
              text: 'The missing row is hidden until the next `vacuum`; yes, because it will appear in the end',
            },
          ],
        },
      ],
    },
    {
      name: 'Senior',
      description: 'Isolation, locks, row versions, rules',
      color: 'sand',
      guide: readGuide('databases/senior'),
      questions: [
        {
          key: 'databases-s1',
          guideHeading: 'Isolation levels',
          text: 'The same `select` runs twice in one transaction and gives two different results. Why is this allowed by default, and how do you prevent it?',
          explanation:
            'The default level is **read committed**. Another transaction may commit between your two statements, and the second one sees its change. For a report whose queries must fit together, use `begin isolation level repeatable read`. Postgres never shows you uncommitted data of others, not even if you ask for `read uncommitted`.',
          options: [
            {
              text: 'Each statement can run on another connection; a client from the pool keeps the result the same for both of them',
            },
            {
              text: 'Each statement sees what is committed when it starts; `repeatable read` keeps one view for the whole transaction',
              isCorrect: true,
            },
            {
              text: 'Each statement also sees changes that are still open; `read committed` shows you only the changes that are saved',
            },
            {
              text: 'The first result comes from the cache and the second from the disk; `vacuum` brings both of them to the same state',
            },
          ],
        },

        {
          key: 'databases-s3',
          guideHeading: 'Write skew',
          text: 'Two doctors are on call. Both check that the other one stays, and both sign off at the same moment. Why doesn’t `repeatable read` stop this?',
          explanation:
            'This is called **write skew**. `repeatable read` only refuses to change a row that somebody else has just changed. Here, two different rows change, and only together do they break the rule “at least one”. Either use `serializable`, or create a conflict: lock all doctors on call with `select … for update`, and count them after that.',
          options: [
            {
              text: 'The check is too slow, so it sees an old state; put an index on the column, so that both checks are in time',
            },
            {
              text: 'It only protects transactions that read; both of them write, so use `read committed`, which protects writes',
            },
            {
              text: 'Each of them changes only their own row, so nothing collides; lock the rows of both, or use `serializable`',
              isCorrect: true,
            },
            {
              text: 'Both of them change the same row, and the second one waits; use `nowait`, so that the second one fails at once',
            },
          ],
        },
        {
          key: 'databases-s4',
          guideHeading: 'Optimistic and pessimistic locks',
          text: 'Two people edit the same document, and the second save overwrites the first. When do you use a version column, and when `select ... for update`?',
          explanation:
            'With a version column, the save says `where id = $1 and version = $2`. If no row changes, somebody was faster, and you show a conflict (**optimistic**). `for update` makes the others wait until your transaction ends (**pessimistic**). Never hold such a lock while a person thinks: they go for lunch, and the row stays locked.',
          options: [
            {
              text: 'A version column for long texts, because they can be compared; `for update` for numbers, as they can be added',
            },
            {
              text: '`for update` when people take minutes between reading and saving; a version column within one short transaction',
            },
            {
              text: 'A version column as long as there is one server; `for update` as soon as several copies of the app are running',
            },
            {
              text: 'A version column when people take minutes between reading and saving; `for update` within one short transaction',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'databases-s5',
          guideHeading: 'Deadlocks',
          text: 'Two transactions wait for each other. What does Postgres do, and how do you write code that avoids this?',
          explanation:
            'A waits for B, and B waits for A. After `deadlock_timeout`, by default one second, Postgres looks for such a circle and stops one transaction with the error `40P01`. Its work is undone, so you can run it again. With a fixed order, for example by id, the second transaction already waits at the first row, and no circle is possible.',
          options: [
            {
              text: 'It lets both of them write, and the last one wins; add a version column, so that you notice the difference',
            },
            {
              text: 'It waits until one of the two connections is closed; set a short time limit for all connections in the pool',
            },
            {
              text: 'It stops one of them with an error after a short time; always change rows in the same order, such as by id',
              isCorrect: true,
            },
            {
              text: 'It starts both of them again from the beginning; write each transaction so that it can safely run twice',
            },
          ],
        },
        {
          key: 'databases-s6',
          guideHeading: 'Row versions',
          text: 'One transaction updates a row while another reads it. Why doesn’t the reader have to wait, and what does it see?',
          explanation:
            'This is called **MVCC**: several versions of a row exist side by side, and each transaction knows which ones it may see. Readers don’t stop writers, and writers don’t stop readers. Only two writers of the same row wait for each other. The price: the old versions stay in the table until `vacuum` cleans them up.',
          options: [
            {
              text: 'An update first makes a copy of the table; the reader sees this copy until the writer has finished',
            },
            {
              text: 'An update writes into the row at once; the reader sees the new value, marked as not yet committed',
            },
            {
              text: 'An update waits until nobody reads the row; the reader sees the old value, as nothing has changed yet',
            },
            {
              text: 'An update writes a new version of the row; the reader sees the old one until the change is committed',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'databases-s7',
          guideHeading: 'Vacuum',
          text: 'You delete most rows of a huge table, but its file on disk stays the same size. Why, and what does `vacuum` do?',
          explanation:
            'A `delete` only marks the rows. Autovacuum later makes their space free for new rows of the same table. In a test, a table of 27 MB still had 27 MB after it lost 99% of its rows. Only empty pages at the very end go back to the system. `vacuum full` writes a small new file, but nobody can use the table meanwhile.',
          options: [
            {
              text: 'Deleted rows stay in all indexes; `vacuum` deletes the indexes, and the file shrinks after the next backup',
            },
            {
              text: 'Deleted rows stay as dead versions; `vacuum` frees their space for new rows but rarely shrinks the file',
              isCorrect: true,
            },
            {
              text: 'Deleted rows stay in a bin for 30 days; `vacuum` empties this bin and gives the space back to the system',
            },
            {
              text: 'Deleted rows stay until the next restart; `vacuum` restarts only this table and writes it in a new order',
            },
          ],
        },
        {
          key: 'databases-s8',
          guideHeading: 'Forgotten transactions',
          text: 'A connection has been “idle in transaction” for three hours. Why can this hurt the whole database?',
          explanation:
            '`vacuum` may only remove versions that no open transaction could still need, in any table. And locks end with the transaction, not with the statement. Typical causes: the code calls a slow service between `begin` and `commit`, or an error skips the `rollback`. With `idle_in_transaction_session_timeout`, Postgres ends such connections itself.',
          options: [
            {
              text: 'It keeps one processor core busy all the time, so the other queries share the rest and get slower and slower',
            },
            {
              text: 'It keeps its whole result in memory, so the server has no memory left as soon as the result is big enough',
            },
            {
              text: 'It can keep old row versions and locks alive, so tables grow and an `alter table` has to wait behind it',
              isCorrect: true,
            },
            {
              text: 'It stops all other connections from reading the same table, so the app waits until the connection is closed',
            },
          ],
        },
        {
          key: 'databases-s9',
          guideHeading: 'A job queue in a table',
          text: 'Five workers take jobs from one Postgres table. How do you make sure that no job runs twice at once and no worker waits for another?',
          explanation:
            'Without `skip locked`, worker 2 waits at the job of worker 1. With it, worker 2 takes the next free one. Choose the job and mark it in one transaction: a lock ends with its transaction, so a `select` on its own protects nothing. For long jobs, don’t keep the transaction open: save `running` and a time, commit, and let others take over jobs that run for too long.',
          options: [
            {
              text: 'They take a job with `for update`; all of them get the same row, and the fastest one sets it to `running`',
            },
            {
              text: 'They pick a job with `for update skip locked` and mark it `running` in one transaction; locked rows are skipped',
              isCorrect: true,
            },
            {
              text: 'They choose a job with `order by random()`; with enough jobs in the table, two workers never pick the same',
            },
            {
              text: 'They take a job with `lock table jobs`; each worker then has the table for itself and can choose in peace',
            },
          ],
        },
        {
          key: 'databases-s10',
          guideHeading: 'Migrations that block everybody',
          text: 'An `alter table` that normally takes a millisecond stops the whole app for minutes. How is that possible, and how do you prevent it?',
          explanation:
            "`alter table` usually needs the table for itself for a moment. If a report is still reading it, the `alter` waits, and every later query stands in line behind it, even a simple `select`. With `set lock_timeout = '2s'`, it gives up quickly, and you try again. Other changes really take long: most changes of a column type write the whole table again.",
          options: [
            {
              text: 'It copies the table, and the app waits for the copy; run it on a replica, which sends it to the main server',
            },
            {
              text: 'It waits for an old query, and all new queries wait behind it; set a short `lock_timeout` and try again',
              isCorrect: true,
            },
            {
              text: 'It deletes all indexes and builds them again; drop them before the change and create them again after it',
            },
            {
              text: 'It restarts the database to load the new table; collect all changes and run them together once a month',
            },
          ],
        },
        {
          key: 'databases-s11',
          guideHeading: 'Bookings that must not overlap',
          text: 'Two bookings of the same room must never overlap. How can the database itself guarantee this?',
          explanation:
            '`unique` compares with “equal”. A booking from 10:00 to 11:00 and one from 10:30 to 11:30 are not equal, but they collide. An exclusion constraint takes other operators too, here `&&` for “overlaps”. Leave out the end of the range, `[10:00, 11:00)`, so that the next booking may start at 11:00. Since version 18, there is also a shorter form, `without overlaps`.',
          options: [
            {
              text: 'With an `exclude` constraint on the room and the time range, which refuses each row that overlaps another',
              isCorrect: true,
            },
            {
              text: 'With an index on the room, the start and the end, because Postgres then finds the overlap before it saves',
            },
            {
              text: 'With a `check` constraint that reads all the other bookings of the room and compares them with the new row',
            },
            {
              text: 'With a `unique` constraint on the room and the start time, because two bookings can’t start at the same moment',
            },
          ],
        },
        {
          key: 'databases-s12',
          guideHeading: 'At most one',
          text: 'A question has several options, and at most one of them may be correct. How can the database itself guarantee this?',
          explanation:
            '`create unique index on options (question_id) where is_correct`. Wrong options aren’t in this index, so there can be many. A normal `unique` on both columns would also allow only one **wrong** option. The rule says at most one: a question without any correct option still gets in, so check that elsewhere. The same pattern fits “one active subscription per user”.',
          options: [
            {
              text: 'With a unique index on `question_id` that contains only the rows where `is_correct` is true',
              isCorrect: true,
            },
            {
              text: 'With a unique constraint on `question_id` and `is_correct`, so that each pair appears only once',
            },
            {
              text: 'With `default false` for `is_correct`, so that a second option can’t become true by accident',
            },
            {
              text: 'With a `check` constraint that counts the correct options of the question and allows only one',
            },
          ],
        },
        {
          key: 'databases-s13',
          guideHeading: 'The write-ahead log',
          text: 'With default settings, the server loses power one millisecond after `commit`. Why is the data still there after the restart?',
          explanation:
            'This is the **write-ahead log** (WAL). Adding to the end of one file is much faster than changing many places in tables and indexes, which follow later. After a crash, Postgres repeats from the log what is missing in the tables. Replicas use the same log. If you set `synchronous_commit = off`, the last moments before a crash can be lost.',
          options: [
            {
              text: 'The change is in all tables on the disk before the `commit` answers; after the start, nothing is missing',
            },
            {
              text: 'The change stays in the memory of the server for a while; after the start, Postgres writes it to the disk',
            },
            {
              text: 'The change is on a replica before the `commit` answers; after the start, Postgres copies it back from there',
            },
            {
              text: 'The change is in a log on the disk before the `commit` answers; after the start, Postgres repeats the log',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'databases-s14',
          guideHeading: 'Errors inside a transaction',
          text: 'One insert fails inside a transaction. You catch the error in Node and carry on with the next query. What happens?',
          explanation:
            'After an error, every query gets “current transaction is aborted” (`25P02`). The nasty part comes at the end: if your code swallows these errors too, `commit` reports no error. It only answers `ROLLBACK`, and your code believes that everything is saved. If you expect a failure, set a savepoint before it, or use `on conflict do nothing`.',
          options: [
            {
              text: 'All later queries fail too, and even a `commit` saves nothing; only a savepoint lets you go on',
              isCorrect: true,
            },
            {
              text: 'The connection is closed, and the pool continues the same transaction on another connection',
            },
            {
              text: 'The later queries work, and Postgres tries the failed insert once more during the `commit`',
            },
            {
              text: 'The later queries work, and the `commit` saves everything except the insert that has failed',
            },
          ],
        },
        {
          key: 'databases-s15',
          guideHeading: 'Trees',
          text: 'Comments can have replies, and replies can have replies. How do you load the whole tree with one query?',
          explanation:
            '`with recursive` has two parts: a start, and a step that runs again with the rows of the last round, until nothing new comes. A circle in the data would never end, so limit the depth or use `cycle`. Often there is a simpler way: save the id of the top comment in every reply, load them all at once, and build the tree in your code.',
          options: [
            {
              text: 'With `with recursive`: it starts with the top comments and adds the replies to the rows it found last',
              isCorrect: true,
            },
            {
              text: 'With `group by parent_id`: each group contains a comment together with the replies of all the levels',
            },
            {
              text: 'With a window function: `partition by parent_id` puts each reply under its comment, down to the last level',
            },
            {
              text: 'With a `left join` of the table to itself: Postgres repeats the join by itself until no reply is left',
            },
          ],
        },
        {
          key: 'databases-s16',
          guideHeading: 'Row-level security',
          text: 'One forgotten condition shows a customer the data of another company. How does row-level security help, and who can still see everything?',
          explanation:
            "A policy such as `tenant_id = current_setting('app.tenant_id')::int` works like a `where` that nobody can forget. Superusers and roles with `bypassrls` skip all policies. Two traps: if your app connects as the owner of the table, it sees all rows until you set `force row level security`. And with a pool, set the company only for the current transaction, or the next request inherits it.",
          options: [
            {
              text: 'Postgres checks the result before it sends it; only the app itself, which has the password, sees everything',
            },
            {
              text: 'Postgres encrypts the rows of each company; whoever has the keys of all companies reads everything',
            },
            {
              text: 'Postgres gives each company a copy of the table; whoever reads the original table sees everything',
            },
            {
              text: 'Postgres adds the condition to each query; superusers, `bypassrls` roles and, by default, the table owner see everything',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'databases-s17',
          guideHeading: 'A foreign key on a big table',
          text: '`orders` has 200 million rows, and the app writes to it all the time. How do you add a foreign key to `users` without blocking the writes for minutes?',
          explanation:
            'A normal `add foreign key` reads all old rows while it holds a **share row exclusive** lock on both tables: reads go on, writes wait. With `not valid`, that lock lasts only a moment, and from then on every new or changed row is checked. `validate constraint` then reads the old rows with a lock that lets inserts, updates and deletes go on. There is no `concurrently` for constraints, and `on delete` only decides what happens when a user is deleted.',
          options: [
            {
              text: 'Add it in one step at night; Postgres checks the old rows in the background, and writes are never blocked',
            },
            {
              text: 'Add it with `not valid`, which locks only for a moment, then run `validate constraint` while writes go on',
              isCorrect: true,
            },
            {
              text: 'Add it with `concurrently`, as you would an index, so Postgres checks the old rows without any lock',
            },
            {
              text: 'Add it with `on delete cascade`; that rule is checked only on changes, so the existing data is skipped',
            },
          ],
        },
      ],
    },
    {
      name: 'Architecture',
      description: 'Modelling, choosing, growing, safety',
      color: 'orange',
      guide: readGuide('databases/architecture'),
      questions: [
        {
          key: 'databases-a1',
          guideHeading: 'Normalization',
          text: 'What problems does normalization prevent, and when do you store the same data twice on purpose?',
          explanation:
            'If the city of a customer stands in each of their orders, one forgotten update creates two truths. So every fact has one home. There are two good reasons for a copy: the old value must stay, like the address on an invoice, or reading is measurably too slow. In the second case, decide who updates the copy and how you notice a mistake.',
          options: [
            {
              text: 'It prevents data that gets lost after a mistake; copy so that you can restore each row from another table',
            },
            {
              text: 'It prevents queries that need too many joins; copy when two tables are used together in more than one query',
            },
            {
              text: 'It prevents copies that contradict each other; copy to keep an old value, or to speed up a read that is too slow',
              isCorrect: true,
            },
            {
              text: 'It prevents tables that have too many rows; copy when one table has grown too long for one single index',
            },
          ],
        },
        {
          key: 'databases-a2',
          guideHeading: 'Snapshots',
          text: 'A product gets a new price, and suddenly old invoices show it too. What is wrong with the tables?',
          explanation:
            '“What does it cost now?” and “what did we agree on then?” are two different facts. The second one is a **snapshot**, so it isn’t a forbidden copy. The same is true for the name of the product, the tax rate and the address. A price history with dates also works, but every query for an invoice gets harder.',
          options: [
            {
              text: 'The product has only one column for the price; add `old_price`, and use it for all the older invoices',
            },
            {
              text: 'The invoice is not protected against changes; set its row to read-only as soon as it has been sent',
            },
            {
              text: 'The foreign key to the product has the wrong rule; `on update restrict` keeps the old price in place',
            },
            {
              text: 'The invoice reads the price from the product; copy the price into the order line when somebody buys',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'databases-a3',
          guideHeading: 'Derived state',
          text: 'The status of an order can be calculated from its payments and deliveries. Do you also store it in a column?',
          explanation:
            'A stored copy can be wrong. A calculated value can’t disagree with its source. Keep the rule in one place, for example in a view, so that nobody writes it three times. In Quizgrid, the score is calculated each time and never stored. But a decision such as “cancelled by support” must be stored, because no other row contains it.',
          options: [
            {
              text: 'Yes, always: a calculated value is lost with each restart, so the orders would all begin from zero again',
            },
            {
              text: 'No, never: let each client calculate it, so that the database has less work and the rule is easy to change',
            },
            {
              text: 'Yes, always: a calculated value can’t be used in a `where` or an `order by`, so no list could show it',
            },
            {
              text: 'Not at first: calculate it in one place; store it only when reading is too slow, and decide who updates it',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'databases-a4',
          guideHeading: 'Choosing ids',
          text: 'Ids as growing numbers, random UUIDs or time-ordered UUIDs: what speaks for each?',
          explanation:
            'A `bigint` has 8 bytes, a UUID 16. But a client can create a UUID without asking the database. Random ones (version 4) land all over the index, and that costs on big tables. Version 7 begins with the time, so new rows stay together, but it also shows when a row was created. An id that is hard to guess never replaces a permission check.',
          options: [
            {
              text: 'Numbers are unique everywhere; random UUIDs only within one table; ordered ones only within one single day',
            },
            {
              text: 'Numbers need the most space; random UUIDs need half of it; ordered ones are the smallest and the fastest',
            },
            {
              text: 'Numbers are small but easy to guess; random UUIDs are made anywhere; ordered ones are also kind to the index',
              isCorrect: true,
            },
            {
              text: 'Numbers are hard to guess; random UUIDs repeat from time to time; ordered ones need a server with a clock',
            },
          ],
        },
        {
          key: 'databases-a5',
          guideHeading: 'Columns or jsonb',
          text: 'When is a `jsonb` column better than normal columns, and what do you give up?',
          explanation:
            "Good examples: the raw answer of another API, settings, attributes that differ for each kind of product. But nothing stops a typo, and `attrs->>'colour'` simply gives `null`. A GIN index helps with `@>`, but not with `attrs->>'size' = '7'`. A field that every row has and that you filter by wants to be a normal column. Both kinds fit into one table.",
          options: [
            {
              text: 'For values that must be exact, like prices; you give up speed, as the text is parsed on each read',
            },
            {
              text: 'For tables with more than ten fields; you give up searching for a value inside of the column',
            },
            {
              text: 'For fields that differ from row to row; you give up foreign keys, fixed types and good statistics',
              isCorrect: true,
            },
            {
              text: 'For fields that are read very often; you give up changing a single value after it has been saved',
            },
          ],
        },
        {
          key: 'databases-a6',
          guideHeading: 'Postgres or a document database',
          text: 'A new product needs a database. What would make you choose a document database such as MongoDB over Postgres?',
          explanation:
            'In a document, everything that belongs together lies in one place. That’s great for one question and hard for others: “all orders with this product” goes across many documents. No schema in the database means that the schema lives in your code, with all its old versions. Postgres handles many millions of rows and has `jsonb`, so it’s the normal start.',
          options: [
            {
              text: 'Data that you read and write as one whole document, with few connections to other documents',
              isCorrect: true,
            },
            {
              text: 'Data that grows quickly: a table in Postgres gets too slow from a million rows on',
            },
            {
              text: 'Data whose shape is not clear yet: without a schema, nobody has to think about it',
            },
            {
              text: 'Data with many connections: documents need neither joins nor rules between each other',
            },
          ],
        },
        {
          key: 'databases-a7',
          guideHeading: 'Redis',
          text: 'Which jobs would you give to Redis, and which data should never live only there?',
          explanation:
            'Redis works in memory, so it’s fast, and its entries can expire by themselves. It can also save to the disk, but with common settings, a crash can lose the last seconds or minutes. And memory is limited: when it’s full, Redis refuses writes or throws entries away, depending on your setting. Ask yourself: what happens if it’s empty tomorrow? “Slower for a while” is fine.',
          options: [
            {
              text: 'Full-text search and monthly reports; never counters, which two clients could change at once',
            },
            {
              text: 'Big files such as images and videos; never short values, where each key needs a lot of memory',
            },
            {
              text: 'Orders and payments, for its speed; never caches, which must survive every restart',
            },
            {
              text: 'Caches, rate limits and counters that may be lost; never orders or payments that you can’t get back',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'databases-a8',
          guideHeading: 'Search',
          text: 'Users want to search products by text. When is Postgres enough, and when do you add a search engine?',
          explanation:
            'Full-text search in Postgres knows word forms, so “run” finds “running”. With `pg_trgm`, it also finds similar words. A search engine does this better, and adds ranking, synonyms and a number next to each filter. But it’s a second system with a **copy** of your data. You must keep it in sync and be able to build it again. Start with Postgres.',
          options: [
            {
              text: 'Postgres for internal tools, where a search may block writes; an engine for everything customers use',
            },
            {
              text: 'Postgres for texts in one language only; an engine as soon as there is a second language in the same table',
            },
            {
              text: 'Postgres for finding words in normal amounts of data; an engine for typos, fine ranking and counted filters',
              isCorrect: true,
            },
            {
              text: 'Postgres for exact values with `=` only; an engine as soon as somebody types two words or a part of a word',
            },
          ],
        },
        {
          key: 'databases-a9',
          guideHeading: 'One product, many companies',
          text: '200 companies use your product. One table with a `tenant_id`, one schema per company, or one database per company?',
          explanation:
            'With one table, one migration serves everybody, but one forgotten condition shows foreign data. So add row-level security. With separate databases, you can restore or move one customer alone, and a loud one doesn’t disturb the others. Schemas lie in between and get heavy with hundreds of companies. Common in practice: one table for all, and an own database for a few big ones.',
          options: [
            {
              text: 'A database each is the simplest to run; one table separates best, because all rows follow the same rules',
            },
            {
              text: 'One table is the simplest to run; a database each separates best, but every change must run 200 times',
              isCorrect: true,
            },
            {
              text: 'One table works up to about 20 companies; above that, Postgres needs a database for each one of them',
            },
            {
              text: 'A schema each is the only safe way; with the other two, each company can read the data of all the others',
            },
          ],
        },
        {
          key: 'databases-a10',
          guideHeading: 'Read replicas',
          text: 'You add a read replica. A user saves a new name, reloads the page and sees the old one. Why, and what can you do?',
          explanation:
            'Normally, a `commit` doesn’t wait for the replica, so it’s some milliseconds behind, and under load sometimes seconds. Users must at least see their **own** changes. You can also make each commit wait for the replica, but then every write gets slower. And remember: a replica helps with reading, never with writing.',
          options: [
            {
              text: 'The name was written to the replica; give it the right to write, so that it can send the change back',
            },
            {
              text: 'The replica is a little behind; after a write, read the data of this user from the main database for a while',
              isCorrect: true,
            },
            {
              text: 'The browser shows an old page; forbid caching for the whole app, so that the replica is asked every time',
            },
            {
              text: 'The replica gets its copy only once a night; use it only for reports, and the main database for the rest',
            },
          ],
        },
        {
          key: 'databases-a11',
          guideHeading: 'Soft delete',
          text: 'You mark rows as deleted with `deleted_at` instead of deleting them. What do you gain, and what gets harder?',
          explanation:
            'One query without `deleted_at is null`, and deleted users are back. A new account with the old email fails at the `unique` rule, unless you make it a partial index. A foreign key accepts a deleted row. And if somebody wants their data erased, hiding it isn’t enough. Often better: a real status such as “closed”, or an archive table.',
          options: [
            {
              text: 'You can undo it; but every query needs the condition, and `unique` rules still see the deleted rows',
              isCorrect: true,
            },
            {
              text: 'You follow the law on personal data; but each backup gets bigger, as deleted rows are saved twice',
            },
            {
              text: 'You save space and time; but nobody can find the rows any more, not even with a query in the database',
            },
            {
              text: 'You make queries faster, because fewer rows are left; but an index no longer works on this table',
            },
          ],
        },
        {
          key: 'databases-a12',
          guideHeading: 'Backups',
          text: 'You have a replica that is always up to date. Why do you still need backups, and how do you know that they work?',
          explanation:
            'A replica protects you from a broken server, a backup from people and bugs. With a full backup and the log since then, you can go back to a moment, for example to one minute before the mistake. Know two numbers: how much data you may lose, and how long restoring takes. Keep one copy where the normal account can’t delete it.',
          options: [
            {
              text: 'A replica stops together with the main server; a backup works if the nightly job has reported no errors',
            },
            {
              text: 'A replica repeats each mistake at once, like a wrong `delete`; only restoring a backup proves that it works',
              isCorrect: true,
            },
            {
              text: 'A replica keeps only the newest rows of each table; a backup works if its file is as big as the database',
            },
            {
              text: 'A replica can never become the main server; a backup works as soon as a second copy of it is stored elsewhere',
            },
          ],
        },
        {
          key: 'databases-a13',
          guideHeading: 'Rights',
          text: 'The app connects as the role that owns all tables, with all rights. What can go wrong, and which rights does it really need?',
          explanation:
            'With SQL injection or a bug, an owner can lose everything, and a small role only what it can reach. Use two roles: one for the migrations, which owns the tables, and one for the app. Reports get a third one that only reads. There is a second reason: by default, row-level security doesn’t apply to the owner of a table.',
          options: [
            {
              text: 'A bug or an attacker can drop whole tables; the app only needs to read and change rows, migrations do the rest',
              isCorrect: true,
            },
            {
              text: 'Each query gets slower, because all rights are checked; the app only needs a role that has no password at all',
            },
            {
              text: 'Nothing, as long as the password stays secret; the app needs all rights, because it must open its connections',
            },
            {
              text: 'Only one owner can be connected at a time; the app only needs a second owner, so that you can log in as well',
            },
          ],
        },
        {
          key: 'databases-a14',
          guideHeading: 'Sharding',
          text: 'One database server is no longer enough. What do you try before sharding, and how do you choose the key to split by?',
          explanation:
            'Sharding takes a lot away: joins, transactions and `unique` rules across the shards get hard or impossible. So use one server fully first, and it can be very big. With the customer as the key, almost every query needs only one shard. With the date, all new rows land on the same one. The risk of the customer key is one huge customer.',
          options: [
            {
              text: 'More indexes, more connections, less vacuum; then a key that grows with time, such as the creation date',
            },
            {
              text: 'Better queries, a bigger server, replicas, archiving; then a key in most queries, such as the customer',
              isCorrect: true,
            },
            {
              text: 'A faster language, a new framework, more memory; then a key with few values, such as the country or status',
            },
            {
              text: 'Nothing, because sharding is the cheapest step; then the primary key of each table, so that all are equal',
            },
          ],
        },
        {
          key: 'databases-a15',
          guideHeading: 'ORM, query builder or SQL',
          text: 'ORM, query builder or plain SQL: what would make you pick each one?',
          explanation:
            'All three are safe if values go in as parameters. An ORM saves typing and brings types and migrations, but it hides what really runs, so look at its SQL. A query builder is close to SQL and knows your types. In plain SQL, a typo shows up only when the query runs, so test it against a real database. Mixing them is normal.',
          options: [
            {
              text: 'ORM for many simple reads and writes, a builder for filters that vary, SQL for complex or critical queries',
              isCorrect: true,
            },
            {
              text: 'ORM for speed, because its queries are optimized; a builder for older databases, SQL for other languages',
            },
            {
              text: 'ORM for complex reports, a builder for simple reads and writes, SQL only for scripts that you use once',
            },
            {
              text: 'ORM for safety, because only it stops SQL injection; a builder and SQL only for tools inside the company',
            },
          ],
        },
        {
          key: 'databases-a16',
          guideHeading: 'Stored procedures',
          text: 'A colleague wants to move the business rules into stored procedures. What speaks for it, and what against it?',
          explanation:
            'A procedure works close to the data, so ten trips become one, and a second app can’t get around the rule. But then your rules live in two languages and two places, and during a deploy, the old and the new app share one procedure. A good middle: simple rules as constraints, heavy work on many rows in SQL, decisions in the app.',
          options: [
            {
              text: 'For: no transactions are needed any more. Against: a procedure can only read data, but it can’t change it',
            },
            {
              text: 'For: the rules are hidden from the team. Against: they must be written again for each version of Postgres',
            },
            {
              text: 'For: the app needs no database user. Against: a procedure locks all the tables of the database while it runs',
            },
            {
              text: 'For: fewer trips, one rule for all clients. Against: harder to test, to deploy and to find than app code',
              isCorrect: true,
            },
          ],
        },
      ],
    },
    {
      name: 'Performance',
      description: 'Plans, indexes, big tables, reports',
      color: 'silver',
      guide: readGuide('databases/performance'),
      questions: [
        {
          key: 'databases-p1',
          guideHeading: 'Explain',
          text: 'What is the difference between `explain` and `explain analyze`, and when is the second one dangerous?',
          explanation:
            '`explain` shows estimates. `explain analyze` adds the real times and numbers of rows. If the query changes data, put it between `begin` and `rollback`. And a query that takes an hour also takes an hour under `explain analyze`. Read the estimated and the real numbers of rows first: where they differ a lot, the problem often starts.',
          options: [
            {
              text: 'The first shows one query, the second all that are running; with many users, it slows down each one of them',
            },
            {
              text: 'The first shows the time, the second also the memory; with a big table, it fills the memory of the server',
            },
            {
              text: 'The first only shows the plan, the second really runs the query; with a `delete`, the rows are really gone',
              isCorrect: true,
            },
            {
              text: 'The first is for reading, the second for writing; with many users, it locks the table until it has finished',
            },
          ],
        },
        {
          key: 'databases-p2',
          guideHeading: 'When a full scan is right',
          text: 'There is an index on the column, but Postgres reads the whole table. Name good reasons for this. Is it always a problem?',
          explanation:
            'With an index, Postgres jumps between the index and the table. For 1% of the rows that’s great, for 99% it’s a detour. It is a problem if you want only a few rows. Then look for a function around the column, a different type, old statistics, or an index that starts with another column.',
          options: [
            {
              text: 'The query needs most of the rows, or the table is tiny; then Postgres reads it faster without the index',
              isCorrect: true,
            },
            {
              text: 'The index is old, or it was not used for a week; then Postgres has switched it off to save some memory',
            },
            {
              text: 'Somebody else is using the index, or it is locked; then Postgres reads the table, so that nobody waits',
            },
            {
              text: 'The query has a `limit`, or it sorts the rows; then Postgres can’t use an index, as its order is fixed',
            },
          ],
        },
        {
          key: 'databases-p3',
          guideHeading: 'Wrong estimates',
          text: 'The plan expected 10 rows and got 500,000. Why does this make the query slow, and what do you do?',
          explanation:
            'To repeat a small step is perfect for 10 rows and terrible for 500,000. Postgres estimates with statistics about each column. After a big import they are old, so run `analyze`. It also treats columns as independent, so a city and its country together look much rarer than they are. `create statistics` tells Postgres about this connection.',
          options: [
            {
              text: 'It kept memory for only 10 rows and then had to stop; raise the limit for rows in the server settings',
            },
            {
              text: 'It reads 10 rows at a time and needs 50,000 rounds; set a bigger page size for this table and load it again',
            },
            {
              text: 'It chose a way that only suits a few rows, such as a nested loop; refresh the statistics with `analyze`',
              isCorrect: true,
            },
            {
              text: 'It sends the rows to the app in groups of 10; use a cursor, so that all the rows arrive in one piece',
            },
          ],
        },
        {
          key: 'databases-p4',
          guideHeading: 'Indexes on expressions',
          text: '`email` has an index, but `where lower(email) = $1` is slow. Why, and how do you fix it?',
          explanation:
            'The index is sorted by `email`. For another value, that order is useless, so Postgres calculates `lower()` for each row. The new index saves the calculated value. In a test with a million rows, the time went from 211 ms to less than 1 ms. The same trap is `created_at::date = $1`. There, write a range with `>=` and `<` instead.',
          options: [
            {
              text: 'The index contains the original text, not the lowercase one; create an index on `lower(email)`',
              isCorrect: true,
            },
            {
              text: 'The index is sorted from A to Z, but emails are not; create it again with `desc` at the end',
            },
            {
              text: 'The index can’t be used together with `$1`; write the value directly into the text of the query',
            },
            {
              text: 'The index only works for numbers and dates; save a number for each email and search for that',
            },
          ],
        },
        {
          key: 'databases-p5',
          guideHeading: 'Searching inside text',
          text: "A search with `like '%phone%'` is slow, although the column has an index. Why, and which index helps?",
          explanation:
            'It’s like looking for all words with “ana” in a printed dictionary. A trigram index cuts each text into pieces of three letters and finds the rows that contain all the pieces. It’s big and makes writing slower, and for fewer than three letters it hardly helps. To find words in long texts, use full-text search.',
          options: [
            {
              text: 'A normal index can’t contain the sign `%`; a hash index helps, as it can contain each of the signs',
            },
            {
              text: 'A normal index is sorted from the first letter, and that is unknown here; a trigram index helps',
              isCorrect: true,
            },
            {
              text: 'A normal index contains only the first word; an index with a second column for the next word helps',
            },
            {
              text: 'A normal index is locked while it is searched; a second one on the same column helps, as they take turns',
            },
          ],
        },

        {
          key: 'databases-p7',
          guideHeading: 'Index-only scans',
          text: 'What is an index-only scan, and why does it sometimes read the table anyway?',
          explanation:
            'An index doesn’t know if your transaction may see a row. Postgres keeps a map of the pages where everybody may see everything, and `vacuum` updates it. For other pages it must look into the table, shown as `Heap Fetches` in the plan. With `include (name)`, you add a column to an index only for reading. That’s worth it for a few important queries.',
          options: [
            {
              text: 'The index is the only one of its table; with more than one, it must read the table to choose the best of them',
            },
            {
              text: 'The index is used by only one connection; with more of them, each one must read the table for its own copy',
            },
            {
              text: 'The index lies completely in memory; after a restart, it must read the table once to fill the memory again',
            },
            {
              text: 'The index has all the columns that the query needs; for pages that changed lately, it must read the table to check',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'databases-p8',
          guideHeading: 'A new index on a busy table',
          text: 'You need a new index on a table with 200 million rows, and the app must keep writing. How do you create it, and what can go wrong?',
          explanation:
            'A normal `create index` lets others read, but all writes wait until it’s done. `concurrently` lets them through. It can’t run inside a transaction, and many migration tools open one by default. After a failure, the index stays there, marked as invalid: it costs time at each write and helps nobody. Drop it and start again.',
          options: [
            {
              text: 'With `create index concurrently`; it takes longer, and after a failure an invalid index is left to drop',
              isCorrect: true,
            },
            {
              text: 'With `create index` in a transaction; it takes longer, and after a failure it goes on where it stopped',
            },
            {
              text: 'With `create index` on a replica; it takes longer, and after a failure the replica must be built again',
            },
            {
              text: 'With `create index` at night; it takes longer, and after a failure the table is locked until a restart',
            },
          ],
        },
        {
          key: 'databases-p9',
          guideHeading: 'Unused indexes',
          text: 'A table has 14 indexes, and inserts are slow. How do you find out which ones can go?',
          explanation:
            'In `pg_stat_user_indexes`, `idx_scan` counts how often an index was used. Zero over many weeks is a strong hint, but think of the report that runs once a quarter. Replicas count for themselves. Also look for doubles: next to `(user_id, created_at)`, you rarely need one on `(user_id)`. And an index behind a `unique` rule has a job, even if nobody reads it.',
          options: [
            {
              text: 'Check how old each one is, and drop the oldest; Postgres builds a new one when a query needs it',
            },
            {
              text: 'Check how big each one is, and drop the biggest; it always takes the most time when a row is added',
            },
            {
              text: 'Delete all of them, and create one again when a user complains; the rest of them were not needed',
            },
            {
              text: 'Check how often each one is used, also on replicas; keep those that guard a rule, such as `unique`',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'databases-p10',
          guideHeading: 'Fast imports',
          text: 'An import inserts a million rows one by one and takes an hour. What costs the time, and how do you make it fast?',
          explanation:
            'An hour for a million rows is 3.6 ms per row, and most of that is waiting. In a small test with 20,000 rows and no network, single inserts took 2,056 ms, the same in one transaction 1,122 ms, and groups of 1,000 rows 26 ms. `copy` is made for exactly this job. For a huge import into an empty table, create the indexes afterwards.',
          options: [
            {
              text: 'The size of the rows on the network; compress each row before you send it, and unpack it in a trigger',
            },
            {
              text: 'The check of the primary key for each row; remove the key for good, and check the rows in your code',
            },
            {
              text: 'The trip to the server and the commit for each row; send many rows in one statement, or use `copy`',
              isCorrect: true,
            },
            {
              text: 'The locks between the rows; open 1,000 connections, so that each row can be written on its own one',
            },
          ],
        },
        {
          key: 'databases-p11',
          guideHeading: 'Deleting many rows',
          text: 'You must delete 50 million old log rows from a busy table. Why is one big `delete` a bad idea, and what do you do instead?',
          explanation:
            'One huge transaction keeps its locks to the end, stops `vacuum` from cleaning up, and after an error at 99% you start from zero. Groups of some thousand rows, each with its own commit and a short pause, let the others work. If old data must go regularly, split the table by month. Dropping a partition takes milliseconds and leaves no dead rows.',
          options: [
            {
              text: 'It needs memory for all of the rows; add memory to the server first, or delete exactly one row per minute',
            },
            {
              text: 'It runs for very long, and an error undoes all of it; delete in small groups, or drop whole partitions',
              isCorrect: true,
            },
            {
              text: 'It also deletes matching data in other tables; switch off all foreign keys before, and delete table by table',
            },
            {
              text: 'It begins with the newest rows; sort the table by date first, and then delete only the first half of it',
            },
          ],
        },
        {
          key: 'databases-p12',
          guideHeading: 'Partitions',
          text: 'When does it help to split a table into partitions, and what happens to queries that don’t filter by the partition key?',
          explanation:
            'With one partition per month, a query for December reads only December. A search by `id` must look into the index of every partition. And a primary key must contain the partition key, so `id` alone can’t be unique across all parts. For most tables, a good index is enough. The best reason for partitions is usually deleting old data.',
          options: [
            {
              text: 'When the disk is almost full; the others don’t notice it, as Postgres joins all the parts in memory first',
            },
            {
              text: 'When many users write at the same time; the others must wait until all of the partitions are free again',
            },
            {
              text: 'When the table has a lot of columns; the others get only the columns that lie in the first partition',
            },
            {
              text: 'When queries filter by the key, or when old parts are dropped at once; the others may scan every partition',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'databases-p13',
          guideHeading: 'Finding expensive queries',
          text: 'One query takes 3 seconds and runs once an hour. Another takes 5 ms and runs 2,000 times a second. Which do you improve first to reduce the total load on the database, and how do you find such queries?',
          explanation:
            '5 ms × 2,000 is 10 seconds of work in every second. The other query needs 3 seconds in an hour, and a log of slow queries would show only that one. `pg_stat_statements` counts the calls and the total time of each query. Faster isn’t the only way: maybe most of the 2,000 calls aren’t needed. If a person waits for the 3 seconds, that counts too.',
          options: [
            {
              text: 'Neither of the two, because the server is too small; add processor cores until nobody complains any more',
            },
            {
              text: 'The 5 ms query, because it costs far more in total; sort the queries in `pg_stat_statements` by total time',
              isCorrect: true,
            },
            {
              text: 'Both at the same time, because only the average counts; take the average time of all queries in the log',
            },
            {
              text: 'The 3 second query, because it is 600 times slower; log each query that takes longer than one second',
            },
          ],
        },
        {
          key: 'databases-p14',
          guideHeading: 'Counting a big table',
          text: '`select count(*)` on 100 million rows takes many seconds. Why, and what can you show the user instead?',
          explanation:
            'Because of row versions, two transactions can see different numbers, so there isn’t one stored total. `count(1)` does exactly the same. A free estimate is in `pg_class.reltuples`. For “more than 1,000”, count a subquery with `limit 1001`. And ask first who needs the exact number: often nobody does.',
          options: [
            {
              text: 'It must wait for all open transactions; show the number of the last backup, as it can’t change any more',
            },
            {
              text: 'It must sort all of the rows first; show the highest id instead, because that is always the same number',
            },
            {
              text: 'It must load each row with all its columns; use `count(1)`, which only reads the first column of a row',
            },
            {
              text: 'It must check for each row if you may see it; show an estimate, “more than 1,000”, or your own counter',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'databases-p15',
          guideHeading: 'Materialized views',
          text: 'A dashboard calculates the same heavy sums on every visit. What does a materialized view change, and what is its price?',
          explanation:
            'You decide when to run `refresh materialized view`, for example every ten minutes. A normal refresh blocks readers while it runs. With `concurrently` they can go on reading, but it needs a unique index on the view. Each refresh calculates everything again. If that takes too long, keep your own table with sums per day, and update only today.',
          options: [
            {
              text: 'It updates itself after each change; the numbers are exact, but each insert gets a little slower',
            },
            {
              text: 'It saves the result like a table; reading is fast, but the numbers are as old as the last refresh',
              isCorrect: true,
            },
            {
              text: 'It moves the work to the browser; the server has less to do, but phones need longer for the page',
            },
            {
              text: 'It saves the plan of the query; reading is faster, but the plan gets worse while the table grows',
            },
          ],
        },
        {
          key: 'databases-p16',
          guideHeading: 'The cost of triggers',
          text: 'A trigger writes a history row for every changed row. What is good about it, and why does a big import get slow?',
          explanation:
            'A trigger also sees scripts and changes by hand, and it’s part of the same transaction. But it’s invisible in the app code, so tell your team about it. In a test, 500,000 inserts took 0.23 s without a trigger, 1.2 s with one `for each row`, and 0.46 s with one `for each statement`, which writes the whole group at once.',
          options: [
            {
              text: 'The app can switch it on for single users; but an import has no user, so it checks all of them first',
            },
            {
              text: 'The history needs no space of its own; but the import must calculate it again for each of the rows',
            },
            {
              text: 'No change is forgotten, whoever makes it; but the trigger runs again for every single row of the import',
              isCorrect: true,
            },
            {
              text: 'The history is written later in the background; but it waits for a quiet moment, and there is none',
            },
          ],
        },
        {
          key: 'databases-p17',
          guideHeading: 'Stopping a running query',
          text: 'A user leaves while a 30-second report query runs. Node notices it, but the query goes on in Postgres. How do you stop it there?',
          explanation:
            'By default, Postgres notices a closed connection only when it sends the result, so the query runs to the end. The `query_timeout` of node-postgres only rejects your promise, and `pool.query` takes no `AbortSignal`. `select pg_cancel_backend($1)` with the pid of the busy connection (`client.processID`) stops the query with error `57014`, and the connection stays usable. A `statement_timeout`, for example with `set local` in the transaction, ends every query that nobody cancels.',
          options: [
            {
              text: 'Set `query_timeout` in the driver; when it fires, Postgres stops the query on the server as well',
            },
            {
              text: 'Release or close the connection; Postgres notices the closed socket at once and stops the query by itself',
            },
            {
              text: 'Pass the request’s `AbortSignal` to `pool.query`; the driver then sends the cancel to the server for you',
            },
            {
              text: 'Cancel the query on its connection with `pg_cancel_backend(pid)`, and keep a `statement_timeout` as well',
              isCorrect: true,
            },
          ],
        },
      ],
    },
  ],
};
