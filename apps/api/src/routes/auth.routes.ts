import type { FastifyInstance } from 'fastify';
import type { AuthResponse } from '@doc-engine/shared';
import { loginRequestSchema, registerRequestSchema } from '@doc-engine/shared';
import { validate } from '../middleware/validate.js';
import type { Container } from '../container.js';

export async function authRoutes(app: FastifyInstance, container: Container): Promise<void> {
  app.post('/api/auth/register', async (request, reply) => {
    const body = validate(registerRequestSchema, request.body);
    const user = await container.authService.register(body.email, body.password);
    const token = app.signToken(user);
    const response: AuthResponse = { token, userId: user.id, email: user.email };
    reply.status(201).send(response);
  });

  app.post('/api/auth/login', async (request) => {
    const body = validate(loginRequestSchema, request.body);
    const user = await container.authService.login(body.email, body.password);
    const token = app.signToken(user);
    const response: AuthResponse = { token, userId: user.id, email: user.email };
    return response;
  });
}
