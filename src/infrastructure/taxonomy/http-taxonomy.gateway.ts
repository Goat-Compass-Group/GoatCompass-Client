import type { TaxonomyGateway } from '@/application/taxonomy';
import type {
  JobFamily,
  JobFamilyDetail,
  OccupationDetail,
  SkillDetail,
  SkillListItem,
} from '@/domain/taxonomy/taxonomy.model';
import { apiGet, apiGetOrNull } from '@/infrastructure/http/api-client';

/** Adapter: hiện thực TaxonomyGateway bằng REST API /api/v1/taxonomy của backend. */
export class HttpTaxonomyGateway implements TaxonomyGateway {
  listJobFamilies(): Promise<JobFamily[]> {
    return apiGet('/taxonomy/job-families');
  }

  getJobFamily(code: string): Promise<JobFamilyDetail | null> {
    return apiGetOrNull(`/taxonomy/job-families/${encodeURIComponent(code)}`);
  }

  getOccupation(code: string): Promise<OccupationDetail | null> {
    return apiGetOrNull(`/taxonomy/occupations/${encodeURIComponent(code)}`);
  }

  searchSkills(query: string): Promise<SkillListItem[]> {
    return apiGet('/taxonomy/skills', query.trim() ? { q: query.trim() } : undefined);
  }

  getSkill(code: string): Promise<SkillDetail | null> {
    return apiGetOrNull(`/taxonomy/skills/${encodeURIComponent(code)}`);
  }
}
