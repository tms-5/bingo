// Compat shim — o projeto migrou para Postgres (Neon / Vercel Postgres).
export { connectToDatabase, query } from './db.js';
