import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { AdminGate } from './admin/AdminGate';
import './styles.css';

const isAdminRoute = window.location.pathname.startsWith('/ati-ctrl-8k4m2p9x');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isAdminRoute ? <AdminGate /> : <App />}
  </StrictMode>
);
