import { createContext, useContext, type ReactNode } from 'react';
import type { TaxonomyGateway } from './taxonomy.gateway';

const TaxonomyGatewayContext = createContext<TaxonomyGateway | null>(null);

/** Cung cấp hiện thực của port cho cây component (gắn ở composition root: app/App.tsx). */
export function TaxonomyGatewayProvider({ gateway, children }: { gateway: TaxonomyGateway; children: ReactNode }) {
  return <TaxonomyGatewayContext.Provider value={gateway}>{children}</TaxonomyGatewayContext.Provider>;
}

export function useTaxonomyGateway(): TaxonomyGateway {
  const gateway = useContext(TaxonomyGatewayContext);
  if (!gateway) {
    throw new Error('Thiếu TaxonomyGatewayProvider');
  }
  return gateway;
}
