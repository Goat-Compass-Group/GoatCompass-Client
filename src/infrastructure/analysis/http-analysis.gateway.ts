import type { AnalysisGateway } from '@/application/analysis';
import type { JdAnalysis } from '@/domain/analysis/analysis.model';
import { apiRequest } from '@/infrastructure/http/api-client';

/** Adapter: hiện thực AnalysisGateway bằng REST API /api/v1/analysis của backend. */
export class HttpAnalysisGateway implements AnalysisGateway {
  analyzeJd(text: string, occupationCode?: string | null): Promise<JdAnalysis> {
    return apiRequest('POST', '/analysis/jd', { body: { text, occupationCode: occupationCode ?? null } });
  }
}
