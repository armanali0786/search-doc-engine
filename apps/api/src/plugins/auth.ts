import fp from 'fastify-plugin';
import jwt from 'jsonwebtoken';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { AppError } from '../lib/errors.js';

export interface AuthUser {
  id: string;
  email: string;
}

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
    signToken: (user: AuthUser) => string;
  }
  interface FastifyRequest {
    user?: AuthUser;
  }
}

export interface AuthPluginOptions {
  jwtSecret: string;
  jwtExpiresIn: string;
}

export default fp<AuthPluginOptions>(async (app: FastifyInstance, options) => {
  app.decorate('signToken', (user: AuthUser) =>
    jwt.sign(user, options.jwtSecret, { expiresIn: options.jwtExpiresIn } as jwt.SignOptions),
  );

  app.decorate('authenticate', async (request: FastifyRequest) => {
    const header = request.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      throw AppError.unauthenticated();
    }

    const token = header.slice('Bearer '.length);
    try {
      const payload = jwt.verify(token, options.jwtSecret) as AuthUser;
      request.user = { id: payload.id, email: payload.email };
    } catch {
      throw AppError.unauthenticated('Invalid or expired token');
    }
  });
});
