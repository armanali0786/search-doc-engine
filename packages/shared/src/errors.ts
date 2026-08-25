export const ERROR_CODES = {
  BAD_REQUEST: 400,
  UNAUTHENTICATED: 401,
  UNAUTHORIZED: 403,
  NOT_FOUND: 404,
  PAYLOAD_TOO_LARGE: 413,
  UNSUPPORTED_MEDIA_TYPE: 415,
  RATE_LIMITED: 429,
  INTERNAL_ERROR: 500,
} as const;

export type ErrorCodeName = keyof typeof ERROR_CODES;

export interface ApiErrorBody {
  error: {
    code: ErrorCodeName;
    message: string;
    details?: unknown;
  };
}
