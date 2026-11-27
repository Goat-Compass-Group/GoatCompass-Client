/**
 * Hợp đồng công khai của application cho presentation: hook, provider và kiểu dữ liệu.
 * Presentation chỉ import từ đây, không import thẳng domain hay infrastructure.
 */
export * from './taxonomy.queries';
export { TaxonomyGatewayProvider } from './taxonomy-gateway.context';
export type { TaxonomyGateway } from './taxonomy.gateway';
export type {
  Acquisition,
  CredentialKind,
  CredentialRequirement,
  JobFamily,
  JobFamilyDetail,
  OccupationCredential,
  OccupationDetail,
  OccupationSummary,
  ProficiencyLevel,
  Ref,
  RequiredSkill,
  SkillDetail,
  SkillKind,
  SkillListItem,
} from '@/domain/taxonomy/taxonomy.model';
export { PROFICIENCY_LEVELS, ROADMAP_WEEKS, SKILL_KINDS } from '@/domain/taxonomy/taxonomy.model';
