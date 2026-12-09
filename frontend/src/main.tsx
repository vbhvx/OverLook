// frontend/src/main.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SettingsPage } from './components/SettingsPage';
import 'maplibre-gl/dist/maplibre-gl.css';
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      {window.location.pathname === '/settings' ? <SettingsPage /> : <App />}
    </ErrorBoundary>
  </React.StrictMode>
);
