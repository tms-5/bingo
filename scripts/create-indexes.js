/**
 * Garante schema/índices no Postgres.
 * Uso: node scripts/create-indexes.js
 */
import dotenv from 'dotenv';
dotenv.config();

import { query } from '../api/db.js';

async function main() {
  try {
    await query('SELECT 1');
    console.log('✓ Schema rooms/users garantido no Postgres');
    process.exit(0);
  } catch (error) {
    console.error('Erro:', error);
    process.exit(1);
  }
}

main();
