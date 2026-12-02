/** Hợp đồng công khai của application/profile cho presentation. */
export * from './profile.queries';
export { ProfileGatewayProvider } from './profile-gateway.context';
export type { ProfileGateway } from './profile.gateway';
export type { SkillAssessment, SkillMergeResult } from '@/domain/profile/profile.model';
export { MAX_TARGETS, addTarget, moveTarget, removeTarget } from '@/domain/profile/profile.model';
