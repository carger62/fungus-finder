import type React from 'react';
import { useAutoSignin } from 'react-oidc-context';

type AuthProps = {
  children: React.ReactNode;
};

export const Auth = ({ children }: AuthProps) => {
  // Redirects to the Cognito login once, skipped while loading or handling the ?code= callback
  const { isLoading, isAuthenticated, error } = useAutoSignin();

  if (error) {
    return <div>Anmeldung fehlgeschlagen: {error.message}</div>;
  }

  if (isLoading || !isAuthenticated) {
    return <div>Weiterleitung zur Anmeldung…</div>;
  }

  return children;
};
