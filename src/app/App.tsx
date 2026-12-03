import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';
import { AnalysisGatewayProvider } from '@/application/analysis';
import { SelfAssessmentProvider, SyncedSelfAssessmentStore } from '@/application/assessment';
import { AuthGatewayProvider } from '@/application/auth';
import { ProfileGatewayProvider } from '@/application/profile';
import { TaxonomyGatewayProvider } from '@/application/taxonomy';
import { HttpAnalysisGateway } from '@/infrastructure/analysis/http-analysis.gateway';
import { LocalSelfAssessmentStore } from '@/infrastructure/assessment/local-self-assessment.store';
import { HttpAuthGateway } from '@/infrastructure/auth/http-auth.gateway';
import { HttpProfileGateway } from '@/infrastructure/profile/http-profile.gateway';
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
const profileGateway = new HttpProfileGateway();
const analysisGateway = new HttpAnalysisGateway();
/** Khách: lưu trên trình duyệt; đăng nhập: gộp lên tài khoản rồi lưu ở server. */
const selfAssessmentStore = new SyncedSelfAssessmentStore(new LocalSelfAssessmentStore(), profileGateway);

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthGatewayProvider gateway={authGateway}>
        <TaxonomyGatewayProvider gateway={taxonomyGateway}>
          <ProfileGatewayProvider gateway={profileGateway}>
            <AnalysisGatewayProvider gateway={analysisGateway}>
              <SelfAssessmentProvider store={selfAssessmentStore}>
                <RouterProvider router={router} />
              </SelfAssessmentProvider>
            </AnalysisGatewayProvider>
          </ProfileGatewayProvider>
        </TaxonomyGatewayProvider>
      </AuthGatewayProvider>
    </QueryClientProvider>
  );
}
