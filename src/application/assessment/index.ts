/** Hợp đồng công khai của application/assessment cho presentation (và composition root). */
export {
  SelfAssessmentProvider,
  useClearSelfLevels,
  useSelfAssessmentSync,
  useSelfLevels,
  useSetSelfLevel,
} from './self-assessment.context';
export { SyncedSelfAssessmentStore } from './synced-self-assessment.store';
export type { BrowserAssessmentStore, SelfAssessmentStore } from './self-assessment.store';
export type {
  AssessmentEntry,
  AssessmentSyncStatus,
  Readiness,
  SelfLevel,
  SelfLevels,
  SkillGap,
} from '@/domain/assessment/assessment.model';
export { SELF_LEVELS, computeReadiness } from '@/domain/assessment/assessment.model';
