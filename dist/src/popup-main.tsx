import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

document.documentElement.classList.add('popup-shell');
document.body.classList.add('popup-shell');

const mountNode = document.getElementById('root');
if (!mountNode) {
  throw new Error('Popup root element not found');
}

ReactDOM.createRoot(mountNode).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
