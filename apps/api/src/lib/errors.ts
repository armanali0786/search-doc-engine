import type { ErrorCodeName } from '@doc-engine/shared';
import { ERROR_CODES } from '@doc-engine/shared';

export class AppError extends Error {
  readonly code: ErrorCodeName;
  readonly statusCode: number;
  readonly details?: unknown;

  constructor(code: ErrorCodeName, message: string, details?: unknown) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = ERROR_CODES[code];
    this.details = details;
  }

  static badRequest(message: string, details?: unknown): AppError {
    return new AppError('BAD_REQUEST', message, details);
  }

  static unauthenticated(message = 'Authentication required'): AppError {
    return new AppError('UNAUTHENTICATED', message);
  }

  static unauthorized(message = 'Not authorized to perform this action'): AppError {
    return new AppError('UNAUTHORIZED', message);
  }

  static notFound(message = 'Resource not found'): AppError {
    return new AppError('NOT_FOUND', message);
  }

  static payloadTooLarge(message = 'File exceeds maximum allowed size'): AppError {
    return new AppError('PAYLOAD_TOO_LARGE', message);
  }

  static unsupportedMediaType(message = 'Unsupported file type'): AppError {
    return new AppError('UNSUPPORTED_MEDIA_TYPE', message);
  }
}
