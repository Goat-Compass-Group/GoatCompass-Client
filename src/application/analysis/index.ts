/** Hợp đồng công khai của application/analysis cho presentation (và composition root). */
export * from './analysis.queries';
export { AnalysisGatewayProvider } from './analysis-gateway.context';
export { candidateSkillNames, rememberCandidateSkillNames } from './skill-names';
export type { AnalysisGateway } from './analysis.gateway';
export type { AiStatus, CredentialKind, JdAnalysis, JdCredential, JdSkill, LevelSource, OccupationRef } from '@/domain/analysis/analysis.model';
export { JD_MAX_LENGTH } from '@/domain/analysis/analysis.model';
