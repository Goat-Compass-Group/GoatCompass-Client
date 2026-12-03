import { useQuery } from '@tanstack/react-query';
import { useAnalysisGateway } from './analysis-gateway.context';
import { rememberCandidateSkillNames } from './skill-names';

export interface JdAnalysisRequest {
  text: string;
  /** null/undefined = để hệ thống tự nhận ra nghề từ JD. */
  occupationCode?: string | null;
}

/**
 * Phân tích JD (null = chưa phân tích; cần đăng nhập). Kết quả được nhớ theo nội dung + nghề nên đổi qua lại giữa
 * các nghề hoặc quay lại trang không phải gọi lại server.
 */
export function useJdAnalysis(request: JdAnalysisRequest | null) {
  const gateway = useAnalysisGateway();
  return useQuery({
    queryKey: ['analysis', 'jd', request?.text ?? '', request?.occupationCode ?? null],
    queryFn: async () => {
      const result = await gateway.analyzeJd(request!.text, request!.occupationCode);
      rememberCandidateSkillNames(result.skills);
      return result;
    },
    enabled: request !== null,
    staleTime: Infinity,
    gcTime: 30 * 60 * 1000,
    retry: false,
  });
}
