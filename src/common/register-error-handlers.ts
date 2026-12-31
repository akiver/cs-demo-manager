function getLoggableError(error: unknown) {
  if (!(error instanceof Error)) {
    return error;
  }

  // Some errors have no stack, such as a DOMException created by the browser. The logger would write them as "{}"
  // because their name and message are not enumerable, so convert them to a string.
  //
  // The stack is also erased when the error comes from a preload script.
  // It could be related to the context bridge limitations, see the following documentation:
  // https://www.electronjs.org/docs/latest/api/context-bridge#parameter--error--return-type-support
  // https://github.com/electron/electron/issues/25596
  return error.stack || String(error);
}

function onWindowError(event: ErrorEvent) {
  event.preventDefault();
  logger.error(getLoggableError(event.error) ?? event.message);
}

function onUnhandledRejection(event: PromiseRejectionEvent) {
  logger.error('Unhandled promise rejection:', getLoggableError(event.reason));
}

export function registerErrorHandlers() {
  window.addEventListener('error', onWindowError);
  window.addEventListener('unhandledrejection', onUnhandledRejection);
}
