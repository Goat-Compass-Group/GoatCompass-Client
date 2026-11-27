import type {
  JobFamily,
  JobFamilyDetail,
  OccupationDetail,
  SkillDetail,
  SkillListItem,
} from '@/domain/taxonomy/taxonomy.model';

/**
 * Port: nguồn dữ liệu taxonomy. Application không biết nguồn là HTTP, mock hay cache.
 * Hiện thực: infrastructure/taxonomy/http-taxonomy.gateway.ts.
 * Các method trả về null khi không tìm thấy.
 */
export interface TaxonomyGateway {
  listJobFamilies(): Promise<JobFamily[]>;
  getJobFamily(code: string): Promise<JobFamilyDetail | null>;
  getOccupation(code: string): Promise<OccupationDetail | null>;
  searchSkills(query: string): Promise<SkillListItem[]>;
  getSkill(code: string): Promise<SkillDetail | null>;
}
