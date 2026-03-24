import React from 'react';
import ReactDOM from 'react-dom/client';
import { Toaster } from 'react-hot-toast';
import AppRouter from './router/index.jsx';
import './styles/index.css';

import { useAuthStore } from './store/authStore';
const state = useAuthStore.getState();
if (state.users.length === 0) {
  state.register('Demo User', 'demo@taskflow.app', 'demo1234');
  useAuthStore.getState().logout();
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppRouter />
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          background: '#1a1d27',
          color: '#f0f1f5',
          border: '1px solid #252836',
          borderRadius: '10px',
          fontSize: '0.875rem',
        },
        success: { iconTheme: { primary: '#22c55e', secondary: '#1a1d27' } },
        error:   { iconTheme: { primary: '#ef4444', secondary: '#1a1d27' } },
      }}
    />
  </React.StrictMode>
);
