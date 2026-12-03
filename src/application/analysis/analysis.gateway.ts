import type { JdAnalysis } from '@/domain/analysis/analysis.model';

/** Port: phân tích JD. Hiện thực: infrastructure/analysis/http-analysis.gateway.ts. */
export interface AnalysisGateway {
  /** @param occupationCode nghề dùng để lấy mức yêu cầu; bỏ trống thì dùng nghề nhận ra từ JD */
  analyzeJd(text: string, occupationCode?: string | null): Promise<JdAnalysis>;
}
