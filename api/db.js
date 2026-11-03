import dns from 'dns';
import pg from 'pg';

// Neon / AWS: IPv6 resolve mas a conexão cai; preferir IPv4
dns.setDefaultResultOrder('ipv4first');

const { Pool } = pg;

let pool = null;
let schemaReady = null;

function getDatabaseUrl() {
  // Preferir conexão direta (sem pgbouncer) no server Node local
  return (
    process.env.DATABASE_URL_UNPOOLED ||
    process.env.POSTGRES_URL_NON_POOLING ||
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL
  );
}

export function getPool() {
  if (pool) return pool;

  const connectionString = getDatabaseUrl();
  if (!connectionString) {
    throw new Error('DATABASE_URL (Postgres) não está definida');
  }

  // Evita conflito sslmode da URL + opção ssl do driver
  const cleanUrl = connectionString
    .replace(/([?&])sslmode=[^&]*/g, '$1')
    .replace(/[?&]$/, '')
    .replace(/\?&/, '?');

  pool = new Pool({
    connectionString: cleanUrl,
    ssl: { rejectUnauthorized: false },
    max: 5,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 15000,
  });

  pool.on('error', (err) => {
    console.error('Erro inesperado no pool Postgres:', err.message);
  });

  return pool;
}

async function ensureSchema() {
  const db = getPool();
  await db.query(`
    CREATE TABLE IF NOT EXISTS rooms (
      room_id TEXT PRIMARY KEY,
      room_name TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      password_admin TEXT NOT NULL,
      theme TEXT NOT NULL,
      card_size INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'waiting',
      drawn_numbers JSONB NOT NULL DEFAULT '[]'::jsonb,
      bingo_claims JSONB NOT NULL DEFAULT '[]'::jsonb,
      winner TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS users (
      user_id TEXT NOT NULL,
      room_id TEXT NOT NULL REFERENCES rooms(room_id) ON DELETE CASCADE,
      user_name TEXT NOT NULL,
      avatar INTEGER NOT NULL DEFAULT 1,
      cards JSONB NOT NULL DEFAULT '[]'::jsonb,
      has_bingo BOOLEAN NOT NULL DEFAULT FALSE,
      bingo_claimed_at TIMESTAMPTZ,
      is_winner BOOLEAN NOT NULL DEFAULT FALSE,
      invalid_bingo_count INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      last_seen TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (user_id, room_id),
      UNIQUE (room_id, user_name)
    );
  `);
}

export async function query(text, params = []) {
  if (!schemaReady) {
    schemaReady = ensureSchema().catch((err) => {
      schemaReady = null;
      throw err;
    });
  }
  await schemaReady;
  return getPool().query(text, params);
}

/** Compat: alguns arquivos antigos importavam connectToDatabase */
export async function connectToDatabase() {
  await query('SELECT 1');
  return { query, pool: getPool() };
}
