import { createContext, useContext, type ReactNode } from 'react';
import type { AuthGateway } from './auth.gateway';

const AuthGatewayContext = createContext<AuthGateway | null>(null);

/** Cung cấp hiện thực của port cho cây component (gắn ở composition root: app/App.tsx). */
export function AuthGatewayProvider({ gateway, children }: { gateway: AuthGateway; children: ReactNode }) {
  return <AuthGatewayContext.Provider value={gateway}>{children}</AuthGatewayContext.Provider>;
}

export function useAuthGateway(): AuthGateway {
  const gateway = useContext(AuthGatewayContext);
  if (!gateway) {
    throw new Error('Thiếu AuthGatewayProvider');
  }
  return gateway;
}
