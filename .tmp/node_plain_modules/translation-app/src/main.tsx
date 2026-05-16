import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

/**
 * Entry point for the React application.
 * Robustly handles the mounting process to ensure the root element exists.
 */
const mountNode = document.getElementById('root');

if (!mountNode) {
  const failureMsg = "Failed to find the root element. Ensure 'index.html' contains <div id=\"root\"></div>.";
  console.error(`[Entry Point Failure]: ${failureMsg}`);
  throw new Error(failureMsg);
}

try {
  ReactDOM.createRoot(mountNode).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
} catch (error) {
  const initError = error instanceof Error ? error.message : 'Unknown initialization error';
  console.error(`[React Initialization Error]: ${initError}`, error);
}