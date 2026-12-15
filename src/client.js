import 'cross-fetch/dist/browser-polyfill.js';

import React from 'react';
import { createRoot } from 'react-dom/client';
import { fromJS } from 'immutable';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';

import { configureOurStore } from './redux/store.js';
import { getToken } from './redux/middleware/authMiddleware.js';
import { getLang } from './redux/middleware/langMiddleware.js';
import { loggedInUserIdSelector } from './redux/selectors/auth.js';
import { reportError } from './helpers/errorReporting.js';
import { isAbortError, isUnreachableError } from './redux/helpers/api/tools.js';
import App from './containers/App/index.js';

import 'admin-lte/dist/js/adminlte.js';

// load the initial state form the server - if any
let state;
const ini = window.__INITIAL_STATE__;
const blacklist = ['userSwitching'];
if (ini) {
  state = {};
  Object.keys(ini).forEach(key => {
    state[key] = blacklist.includes(key) ? ini[key] : fromJS(ini[key]);
  });
}

const store = configureOurStore(state, getToken(), getLang());

const getUserId = () => {
  try {
    return loggedInUserIdSelector(store.getState()) || null;
  } catch {
    return null; // the error might have been caused by corrupted state
  }
};

// benign browser errors (reported without an error object) that should not be reported
const IGNORED_ERROR_MESSAGES = [
  /ResizeObserver loop/i, // "ResizeObserver loop limit exceeded" or "... completed with undelivered notifications"
  /^Script error\.?$/i, // cross-origin script error, details are hidden by the browser
];

// errors thrown outside of React rendering (event handlers, timers, ...)
window.addEventListener('error', event => {
  const hasError = event.error !== undefined && event.error !== null;
  if (!hasError && IGNORED_ERROR_MESSAGES.some(re => re.test(event.message || ''))) {
    return;
  }
  reportError(hasError ? event.error : event.message, {
    userId: getUserId(),
    source: 'window.error',
  });
});

// rejected promises nobody handled (thunks, async handlers, ...)
window.addEventListener('unhandledrejection', event => {
  const reason = event.reason;
  // API calls reject with plain objects or Response instances (expected failures), aborted requests are not errors,
  // and an unreachable server is a network problem (already shown to the user), not a crash
  if (reason instanceof Error && !isAbortError(reason) && !isUnreachableError(reason)) {
    reportError(reason, { userId: getUserId(), source: 'window.unhandledrejection' });
  }
});

const container = document.getElementById('root');
const root = createRoot(container, {
  // errors not caught by any error boundary (App is the boundary, so these are errors thrown by App itself or above)
  // errors caught by the boundary are reported in App.componentDidCatch
  onUncaughtError: (error, errorInfo) =>
    reportError(error, {
      userId: getUserId(),
      componentStack: errorInfo?.componentStack || null,
      source: 'createRoot.onUncaughtError',
    }),
});
root.render(
  <Provider store={store}>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </Provider>
);
