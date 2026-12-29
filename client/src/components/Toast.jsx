import React from 'react';
import { Toaster } from 'react-hot-toast';

const Toast = () => {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3200,
        style: {
          background: 'var(--bg-surface)',
          color: 'var(--text-primary)',
          border: '1px solid var(--border)',
          borderRadius: '14px',
          boxShadow: '0 20px 45px rgba(15, 23, 42, 0.2)',
          fontSize: '14px',
        },
        success: {
          iconTheme: {
            primary: 'var(--accent)',
            secondary: 'var(--bg-surface)',
          },
        },
        error: {
          iconTheme: {
            primary: '#f43f5e',
            secondary: 'var(--bg-surface)',
          },
        },
      }}
    />
  );
};

export default Toast;
