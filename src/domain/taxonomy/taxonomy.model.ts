/**
 * Mô hình taxonomy phía frontend, khớp read model của backend (TaxonomyBrowseViews).
 * Thuần TypeScript: không phụ thuộc React, HTTP hay thư viện nào.
 */

export type SkillKind = 'TECHNICAL' | 'TOOL' | 'KNOWLEDGE' | 'LANGUAGE' | 'SOFT';
export type Acquisition = 'QUICK' | 'EXTENDED';
export type CredentialKind = 'CERTIFICATE' | 'DEGREE' | 'LICENSE';
export type CredentialRequirement = 'LEGALLY_REQUIRED' | 'COMMON' | 'PREFERRED';
/** Thang chung 1–4: Cơ bản · Làm được việc · Thành thạo · Chuyên gia. */
export type ProficiencyLevel = 1 | 2 | 3 | 4;

export const SKILL_KINDS: readonly SkillKind[] = ['TECHNICAL', 'TOOL', 'KNOWLEDGE', 'LANGUAGE', 'SOFT'];
export const PROFICIENCY_LEVELS: readonly ProficiencyLevel[] = [1, 2, 3, 4];
/** Lộ trình MVP dài 4 tuần: kỹ năng QUICK đạt mức "làm được việc" trong khoảng này. */
export const ROADMAP_WEEKS = 4;

export interface Ref {
  code: string;
  nameVi: string;
}

export interface JobFamily {
  code: string;
  nameVi: string;
  nameEn: string;
  descriptionVi: string | null;
  occupationCount: number;
}

export interface OccupationSummary {
  code: string;
  nameVi: string;
  nameEn: string;
  descriptionVi: string | null;
  regulated: boolean;
  essentialSkillCount: number;
  optionalSkillCount: number;
}

export interface JobFamilyDetail {
  code: string;
  nameVi: string;
  nameEn: string;
  descriptionVi: string | null;
  occupations: OccupationSummary[];
}

export interface RequiredSkill {
  code: string;
  nameVi: string;
  nameEn: string;
  kind: SkillKind;
  acquisition: Acquisition;
  weeksToWorking: number | null;
  level: ProficiencyLevel;
}

export interface OccupationCredential {
  code: string;
  nameVi: string;
  nameEn: string;
  kind: CredentialKind;
  issuer: string | null;
  url: string | null;
  prepWeeks: number | null;
  validityMonths: number | null;
  requirement: CredentialRequirement;
  noteVi: string | null;
}

export interface OccupationDetail {
  code: string;
  nameVi: string;
  nameEn: string;
  descriptionVi: string | null;
  jobFamily: Ref;
  regulated: boolean;
  aliases: string[];
  essentialSkills: RequiredSkill[];
  optionalSkills: RequiredSkill[];
  credentials: OccupationCredential[];
}

export interface SkillListItem {
  code: string;
  nameVi: string;
  nameEn: string;
  kind: SkillKind;
  acquisition: Acquisition;
  weeksToWorking: number | null;
  deprecated: boolean;
}

export interface SkillDetail {
  code: string;
  nameVi: string;
  nameEn: string;
  descriptionVi: string | null;
  kind: SkillKind;
  acquisition: Acquisition;
  weeksToWorking: number | null;
  fitsRoadmap: boolean;
  deprecated: boolean;
  replacedBy: Ref | null;
  aliases: { text: string; lang: 'vi' | 'en' }[];
  broader: Ref[];
  narrower: Ref[];
  related: (Ref & { weight: number })[];
  prerequisites: Ref[];
  prerequisiteFor: Ref[];
  occupations: { code: string; nameVi: string; essential: boolean; level: ProficiencyLevel }[];
  credentials: { code: string; nameVi: string; kind: CredentialKind; level: ProficiencyLevel }[];
}
