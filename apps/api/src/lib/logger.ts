import pino from 'pino';

export function createLogger(nodeEnv: string) {
  return pino({
    level: nodeEnv === 'production' ? 'info' : 'debug',
    transport:
      nodeEnv === 'production'
        ? undefined
        : { target: 'pino-pretty', options: { colorize: true } },
  });
}

export type Logger = ReturnType<typeof createLogger>;
