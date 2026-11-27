import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useTaxonomyGateway } from './taxonomy-gateway.context';

/** Use case ĐỌC taxonomy cho trang công khai. Cache theo key; dữ liệu ít thay đổi nên giữ lâu. */
const keys = {
  jobFamilies: ['taxonomy', 'job-families'] as const,
  jobFamily: (code: string) => ['taxonomy', 'job-family', code] as const,
  occupation: (code: string) => ['taxonomy', 'occupation', code] as const,
  skills: (query: string) => ['taxonomy', 'skills', query] as const,
  skill: (code: string) => ['taxonomy', 'skill', code] as const,
};

export function useJobFamilies() {
  const gateway = useTaxonomyGateway();
  return useQuery({ queryKey: keys.jobFamilies, queryFn: () => gateway.listJobFamilies() });
}

export function useJobFamily(code: string) {
  const gateway = useTaxonomyGateway();
  return useQuery({ queryKey: keys.jobFamily(code), queryFn: () => gateway.getJobFamily(code) });
}

export function useOccupation(code: string) {
  const gateway = useTaxonomyGateway();
  return useQuery({ queryKey: keys.occupation(code), queryFn: () => gateway.getOccupation(code) });
}

/** Giữ kết quả cũ trong lúc tải kết quả mới để danh sách không nhấp nháy khi gõ. */
export function useSkillSearch(query: string) {
  const gateway = useTaxonomyGateway();
  return useQuery({
    queryKey: keys.skills(query),
    queryFn: () => gateway.searchSkills(query),
    placeholderData: keepPreviousData,
  });
}

export function useSkill(code: string) {
  const gateway = useTaxonomyGateway();
  return useQuery({ queryKey: keys.skill(code), queryFn: () => gateway.getSkill(code) });
}
