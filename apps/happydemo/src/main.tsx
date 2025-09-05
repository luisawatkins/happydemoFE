import { StrictMode } from 'react';
import * as ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './app/app';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import './index.css';
import { AuthProvider } from './app/containers/auth-scree/auth-provider/AuthProvider';
import { Provider } from 'react-redux';
import { store } from './app/store';
import { Toaster } from '@hd/ui-components';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
    <BrowserRouter>
      <AuthProvider>
      <Provider store={store}>
        <App />
        <Toaster />
        </Provider>
      </AuthProvider>
    </BrowserRouter>
);
