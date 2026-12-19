import { createApp } from './app.ts';
import { getDatabaseUrl, getWebFolder } from './config.ts';
import { connect } from './db/db.ts';

const port = Number(process.env.PORT ?? 3000);
const db = connect(getDatabaseUrl());
const app = createApp(db, {
  webFolder: getWebFolder(),
  proxies: Number(process.env.PROXIES ?? 0),
});

const server = app.listen(port, (error) => {
  if (error) throw error;
  console.log(`API is running on http://localhost:${port}`);
});

// Render sends this signal before it stops the old version. Running requests may still finish.
process.once('SIGTERM', () => {
  server.close(() => void db.close());
});
