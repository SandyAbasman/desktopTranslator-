import React from 'react';

/**
 * Root component of the application.
 * Designed with defensive checks for the React environment.
 */
const App: React.FC = () => {
  try {
    return (
      <div id="app-container">
        <h1>Application Started</h1>
        <p>The React entry point is successfully configured on port 3000.</p>
      </div>
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`[App Component Error]: ${errorMessage}`, error);
    return <div>An error occurred while loading the application.</div>;
  }
};

export default App;