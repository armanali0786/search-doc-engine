import { buildApp } from './app.js';
import { loadEnv } from './config/env.js';
import { buildContainer } from './container.js';
import { createLogger } from './lib/logger.js';

async function main(): Promise<void> {
  const env = loadEnv();
  const logger = createLogger(env.NODE_ENV);
  const container = buildContainer(env, logger);

  await container.indexingService.rebuildFromDatabase();

  const app = await buildApp(container);
  await app.listen({ port: env.PORT, host: env.HOST });
}

main().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
