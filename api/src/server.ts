import { createApp } from './app.ts';
import { getDatabaseUrl } from './config.ts';
import { connect } from './db/db.ts';

const port = Number(process.env.PORT ?? 3000);
const db = connect(getDatabaseUrl());

createApp(db).listen(port, (error) => {
  if (error) throw error;
  console.log(`API is running on http://localhost:${port}`);
});
