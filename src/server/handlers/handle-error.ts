import { ErrorCode } from 'csdm/common/error-code';
import { getErrorCodeFromError } from 'csdm/node/errors/get-error-code-from-error';

export function handleError(error: unknown, message: string): never {
  const errorCode = getErrorCodeFromError(error);
  if (errorCode === ErrorCode.UnknownError) {
    logger.error(message);
    logger.error(error);
  }

  throw errorCode;
}
