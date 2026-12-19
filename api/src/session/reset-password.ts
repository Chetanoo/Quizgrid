// Creates a user or gives an existing one a new password: npm run user:password Anna
import { getDatabaseUrl } from '../config.ts';
import { connect } from '../db/db.ts';
import { resetPassword } from './session.service.ts';

const name = process.argv[2]?.trim();
if (!name) throw new Error('Whose password? For example: npm run user:password Anna');

const db = connect(getDatabaseUrl());
try {
  const password = await resetPassword(db, name);
  console.log(`\nPassword for ${name}: ${password}\n`);
  console.log('Save it now. Only its hash is stored, so nobody can show it again.');
} finally {
  await db.close();
}
