import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';
import { AuthGatewayProvider } from '@/application/auth';
import { TaxonomyGatewayProvider } from '@/application/taxonomy';
import { HttpAuthGateway } from '@/infrastructure/auth/http-auth.gateway';
import { HttpTaxonomyGateway } from '@/infrastructure/taxonomy/http-taxonomy.gateway';
import { router } from '@/app/router';

/** Composition root: nơi DUY NHẤT nối port của application với adapter của infrastructure. */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // taxonomy ít thay đổi
      retry: (count, error) => count < 2 && !(error instanceof Error && 'status' in error && error.status === 404),
      refetchOnWindowFocus: false,
    },
  },
});

const taxonomyGateway = new HttpTaxonomyGateway();
const authGateway = new HttpAuthGateway();

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthGatewayProvider gateway={authGateway}>
        <TaxonomyGatewayProvider gateway={taxonomyGateway}>
          <RouterProvider router={router} />
        </TaxonomyGatewayProvider>
      </AuthGatewayProvider>
    </QueryClientProvider>
  );
}
