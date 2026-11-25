const APP_URL = import.meta.env.VITE_APP_URL;
const COGNITO_DOMAIN = import.meta.env.VITE_COGNITO_DOMAIN;
const CLIENT_ID = import.meta.env.VITE_COGNITO_CLIENT_ID;

export const cognitoAuthConfig = {
  authority: import.meta.env.VITE_COGNITO_AUTHORITY,
  client_id: CLIENT_ID,
  redirect_uri: APP_URL,
  // Required for signoutRedirect()
  metadataSeed: {
    end_session_endpoint: `${COGNITO_DOMAIN}/logout?${new URLSearchParams({ client_id: CLIENT_ID, logout_uri: APP_URL })}`,
  },
  response_type: 'code',
  scope: 'phone openid email',
  extraQueryParams: { lang: 'de' },
  // Strip ?code=&state= after login, so a reload doesn't retry the used code
  onSigninCallback: () => {
    window.history.replaceState({}, document.title, window.location.pathname);
  },
};
