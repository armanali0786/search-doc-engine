import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { loadEnv } from '../config/env.js';
import { createPool } from './pool.js';

const migrationsDir = path.resolve(fileURLToPath(new URL('.', import.meta.url)), '../../migrations');

async function main(): Promise<void> {
  const env = loadEnv();
  const pool = createPool(env);
  const files = (await readdir(migrationsDir)).filter((f) => f.endsWith('.sql')).sort();

  for (const file of files) {
    const sql = await readFile(path.join(migrationsDir, file), 'utf-8');
    console.log(`Applying migration: ${file}`);
    await pool.query(sql);
  }

  await pool.end();
}

main().catch((error) => {
  console.error('Migration failed:', error);
  process.exit(1);
});
