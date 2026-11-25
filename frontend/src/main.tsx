import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthProvider } from 'react-oidc-context';
import { App } from './App.tsx';
import { cognitoAuthConfig } from './auth/config.ts';
import './index.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Backend caches external APIs for 24 h, so frequent refetches return the same data
      staleTime: 60 * 60 * 1000,
      // Keep deselected species in memory so selecting them again is instant
      gcTime: 30 * 60 * 1000,
    },
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider {...cognitoAuthConfig}>
        <App />
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>,
);
