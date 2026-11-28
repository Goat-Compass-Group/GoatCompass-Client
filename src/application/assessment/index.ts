/** Hợp đồng công khai của application/assessment cho presentation. */
export { SelfAssessmentProvider, useClearSelfLevels, useSelfLevels, useSetSelfLevel } from './self-assessment.context';
export type { SelfAssessmentStore } from './self-assessment.store';
export type { Readiness, SelfLevel, SelfLevels, SkillGap } from '@/domain/assessment/assessment.model';
export { SELF_LEVELS, computeReadiness } from '@/domain/assessment/assessment.model';
