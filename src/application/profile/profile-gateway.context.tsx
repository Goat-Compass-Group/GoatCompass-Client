import { createContext, useContext, type ReactNode } from 'react';
import type { ProfileGateway } from './profile.gateway';

const ProfileGatewayContext = createContext<ProfileGateway | null>(null);

/** Cung cấp hiện thực của port cho cây component (gắn ở composition root: app/App.tsx). */
export function ProfileGatewayProvider({ gateway, children }: { gateway: ProfileGateway; children: ReactNode }) {
  return <ProfileGatewayContext.Provider value={gateway}>{children}</ProfileGatewayContext.Provider>;
}

export function useProfileGateway(): ProfileGateway {
  const gateway = useContext(ProfileGatewayContext);
  if (!gateway) throw new Error('Thiếu ProfileGatewayProvider');
  return gateway;
}
