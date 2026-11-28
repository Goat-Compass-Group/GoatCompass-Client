export const environment = {
  production: import.meta.env.PROD,
  apiUrl: (import.meta.env.VITE_API_URL ?? 'http://localhost:8081').replace(/\/+$/, ''),
  authUrl: (import.meta.env.VITE_AUTH_URL ?? 'http://localhost:5174').replace(/\/+$/, ''),
};