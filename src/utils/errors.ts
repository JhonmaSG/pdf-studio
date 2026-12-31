export type AppErrorCode =
  | 'unsupported-input'
  | 'invalid-input'
  | 'corrupt-document'
  | 'protected-document'
  | 'resource-limit'
  | 'render-failure'
  | 'cancelled'
  | 'worker-failure'
  | 'internal-failure';

export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly cause?: unknown;

  constructor(code: AppErrorCode, message: string, cause?: unknown) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.cause = cause;
  }
}

export function toAppError(error: unknown, fallback = 'No se pudo completar la operación.'): AppError {
  if (error instanceof AppError) return error;
  if (error instanceof DOMException && error.name === 'AbortError') {
    return new AppError('cancelled', 'La operación fue cancelada.', error);
  }
  return new AppError('internal-failure', fallback, error);
}

export function userErrorMessage(error: unknown): string {
  return toAppError(error).message;
}
