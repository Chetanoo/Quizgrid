// Creates or updates the tables and loads the questions: npm run db:setup
import { getDatabaseUrl } from '../config.ts';
import { react } from '../content/react.ts';
import { connect } from './db.ts';
import { migrate } from './migrate.ts';
import { seedTopic } from './seed.ts';

const db = connect(getDatabaseUrl());
try {
  const applied = await migrate(db);
  console.log(applied.length > 0 ? `Applied: ${applied.join(', ')}` : 'Tables are up to date');

  // Login will replace this. Until then, the app needs one user.
  await db.query("insert into users (name) select 'Owner' where not exists (select 1 from users)");

  await seedTopic(db, react);
  const [total] = await db.query<{ count: number }>(
    'select count(*)::int as count from questions where retired_at is null',
  );
  console.log(`Questions in use: ${total?.count}`);
} finally {
  await db.close();
}
