import type { Db } from './pool.js';

export interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

interface UserRow {
  id: string;
  email: string;
  password_hash: string;
  created_at: string;
}

function toUser(row: UserRow): UserRecord {
  return { id: row.id, email: row.email, passwordHash: row.password_hash, createdAt: row.created_at };
}

export class UsersRepository {
  constructor(private readonly db: Db) {}

  async create(email: string, passwordHash: string): Promise<UserRecord> {
    const result = await this.db.query<UserRow>(
      `INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING *`,
      [email, passwordHash],
    );
    return toUser(result.rows[0]!);
  }

  async findByEmail(email: string): Promise<UserRecord | null> {
    const result = await this.db.query<UserRow>(`SELECT * FROM users WHERE email = $1`, [email]);
    return result.rows[0] ? toUser(result.rows[0]) : null;
  }

  async findById(id: string): Promise<UserRecord | null> {
    const result = await this.db.query<UserRow>(`SELECT * FROM users WHERE id = $1`, [id]);
    return result.rows[0] ? toUser(result.rows[0]) : null;
  }
}
