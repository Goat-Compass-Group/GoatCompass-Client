import type { ProfileGateway } from '@/application/profile';
import type { AssessmentEntry, SelfLevel } from '@/domain/assessment/assessment.model';
import type { SkillAssessment, SkillMergeResult } from '@/domain/profile/profile.model';
import { apiRequest } from '@/infrastructure/http/api-client';

/** Adapter: hiện thực ProfileGateway bằng REST API /api/v1/profile của backend. */
export class HttpProfileGateway implements ProfileGateway {
  getSkills(): Promise<SkillAssessment[]> {
    return apiRequest('GET', '/profile/skills');
  }

  assessSkill(skillCode: string, level: SelfLevel): Promise<SkillAssessment> {
    return apiRequest('PUT', `/profile/skills/${encodeURIComponent(skillCode)}`, { body: { level } });
  }

  removeSkill(skillCode: string): Promise<void> {
    return apiRequest('DELETE', `/profile/skills/${encodeURIComponent(skillCode)}`);
  }

  clearSkills(): Promise<void> {
    return apiRequest('DELETE', '/profile/skills');
  }

  mergeSkills(entries: AssessmentEntry[]): Promise<SkillMergeResult> {
    return apiRequest('POST', '/profile/skills/merge', { body: { entries } });
  }

  async getTargets(): Promise<string[]> {
    return (await apiRequest<{ occupationCodes: string[] }>('GET', '/profile/targets')).occupationCodes;
  }

  async setTargets(occupationCodes: string[]): Promise<string[]> {
    return (await apiRequest<{ occupationCodes: string[] }>('PUT', '/profile/targets', { body: { occupationCodes } }))
      .occupationCodes;
  }
}
