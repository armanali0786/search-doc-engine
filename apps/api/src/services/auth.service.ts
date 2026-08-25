import bcrypt from 'bcryptjs';
import type { UsersRepository } from '../db/users.repository.js';
import { AppError } from '../lib/errors.js';

const SALT_ROUNDS = 12;

export interface AuthenticatedUser {
  id: string;
  email: string;
}

export class AuthService {
  constructor(private readonly users: UsersRepository) {}

  async register(email: string, password: string): Promise<AuthenticatedUser> {
    const existing = await this.users.findByEmail(email);
    if (existing) throw AppError.badRequest('An account with this email already exists');

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await this.users.create(email, passwordHash);
    return { id: user.id, email: user.email };
  }

  async login(email: string, password: string): Promise<AuthenticatedUser> {
    const user = await this.users.findByEmail(email);
    if (!user) throw AppError.unauthenticated('Invalid email or password');

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw AppError.unauthenticated('Invalid email or password');

    return { id: user.id, email: user.email };
  }
}
