/**
 * ============================================
 * Point d'entrée React
 * ============================================
 * 
 * Monte l'application React dans le DOM.
 * Enveloppe l'app avec BrowserRouter pour le routing
 * et AuthProvider pour l'état d'authentification global.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Toaster } from 'react-hot-toast';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import theme from './theme/theme';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* ThemeProvider: applique le thème MUI personnalisé à toute l'app */}
    <ThemeProvider theme={theme}>
      {/* CssBaseline: normalise les styles CSS entre navigateurs */}
      <CssBaseline />
      {/* BrowserRouter: active le routing côté client */}
      <BrowserRouter>
        {/* AuthProvider: fournit l'état d'authentification à toute l'app */}
        <AuthProvider>
          <App />
          {/* Toaster: affiche les notifications toast */}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                borderRadius: '12px',
                background: '#333',
                color: '#fff',
                fontSize: '14px'
              }
            }}
          />
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>
);
