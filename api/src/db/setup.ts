// Creates or updates the tables and loads the questions: npm run db:setup
import { react } from '../content/react.ts';
import { connect } from './db.ts';
import { migrate } from './migrate.ts';
import { seedTopic } from './seed.ts';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is missing. Copy api/.env.example to api/.env first.');

const db = connect(url);
try {
  const applied = await migrate(db);
  console.log(applied.length > 0 ? `Applied: ${applied.join(', ')}` : 'Tables are up to date');

  await seedTopic(db, react);
  const [total] = await db.query<{ count: number }>(
    'select count(*)::int as count from questions where retired_at is null',
  );
  console.log(`Questions in use: ${total?.count}`);
} finally {
  await db.close();
}
