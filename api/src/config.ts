import { fileURLToPath } from 'node:url';

export function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is missing. Copy api/.env.example to api/.env first.');
  return url;
}

/** The built React app, or null in development, where Vite serves it. */
export function getWebFolder(): string | null {
  if (process.env.NODE_ENV !== 'production') return null;
  return fileURLToPath(new URL('../../web/dist', import.meta.url));
}
