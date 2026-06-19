import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { GuestProvider } from './contexts/GuestContext';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      {/* GuestProvider wraps everything so any hook/component can read guest state */}
      <GuestProvider>
        <App />
      </GuestProvider>
    </BrowserRouter>
  </React.StrictMode>
);
