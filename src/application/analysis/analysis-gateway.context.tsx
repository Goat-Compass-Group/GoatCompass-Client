import { createContext, useContext, type ReactNode } from 'react';
import type { AnalysisGateway } from './analysis.gateway';

const AnalysisGatewayContext = createContext<AnalysisGateway | null>(null);

/** Cung cấp hiện thực của port cho cây component (gắn ở composition root: app/App.tsx). */
export function AnalysisGatewayProvider({ gateway, children }: { gateway: AnalysisGateway; children: ReactNode }) {
  return <AnalysisGatewayContext.Provider value={gateway}>{children}</AnalysisGatewayContext.Provider>;
}

export function useAnalysisGateway(): AnalysisGateway {
  const gateway = useContext(AnalysisGatewayContext);
  if (!gateway) throw new Error('Thiếu AnalysisGatewayProvider');
  return gateway;
}
