globalThis.logger = window.csdm.logger;
document.title = 'CS Demo Manager';
import React, { type ErrorInfo } from 'react';
import ReactDOM from 'react-dom/client';
import { RouterProvider } from '@tanstack/react-router';
import { registerErrorHandlers } from 'csdm/common/register-error-handlers';
import { router } from 'csdm/ui/router';
import { ThemeName } from 'csdm/common/types/theme-name';
import { isEditableTarget } from 'csdm/ui/keyboard/keyboard';
import { isShortcutEvent } from 'csdm/ui/keyboard/keyboard-shortcut';
import { ROOT_ELEMENT_ID } from 'csdm/ui/shared/element-ids';
import './index.css';

registerErrorHandlers();
window.addEventListener('keydown', (event) => {
  if (isShortcutEvent(event, 'selectAll') && !isEditableTarget(event.target)) {
    event.preventDefault();
  }
});

async function updateThemeClassName() {
  const theme = await window.csdm.getTheme();
  if (theme === ThemeName.Light) {
    document.documentElement.classList.remove('dark');
  }
}

void updateThemeClassName();

function onError(error: unknown, errorInfo: ErrorInfo) {
  logger.error(error);
  if (error instanceof Error && typeof error.stack === 'string') {
    logger.error(error.stack);
  }
  logger.error(errorInfo.componentStack);
}

const container = document.getElementById(ROOT_ELEMENT_ID) as HTMLDivElement;
const root = ReactDOM.createRoot(container, {
  onCaughtError: onError,
  onUncaughtError: onError,
});
root.render(<RouterProvider router={router} />);
