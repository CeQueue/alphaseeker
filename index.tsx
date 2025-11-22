import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Simple Service Worker Registration for PWA support
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    // In a real hosted environment, we would register a sw.js file here.
    // For this demo environment, we rely on the manifest.json being present
    // which is sufficient for the "Add to Homescreen" prompt in many browsers.
    console.log('AlphaSeeker PWA ready');
  });
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);