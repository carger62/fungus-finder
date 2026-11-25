/** Git version (`git describe --tags --always --dirty`), injected by vite.config.ts */
declare const __APP_VERSION__: string;

interface ImportMetaEnv {
  /** App origin per Vite mode (.env.development / .env.production), used as Cognito redirect and logout URL */
  readonly VITE_APP_URL: string;
  readonly VITE_COGNITO_AUTHORITY: string;
  readonly VITE_COGNITO_CLIENT_ID: string;
  readonly VITE_COGNITO_DOMAIN: string;
}
