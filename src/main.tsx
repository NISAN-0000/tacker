import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { installBrowserElectronApi } from './services/browserElectronApi';
import './styles.css';

installBrowserElectronApi();

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
