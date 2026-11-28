import type {
  Acquisition,
  CredentialKind,
  CredentialRequirement,
  ProficiencyLevel,
  SkillKind,
} from '@/application/taxonomy';
import type { SelfLevel } from '@/application/assessment';

/** Nhãn tiếng Việt cho các giá trị enum của taxonomy. */
export const SKILL_KIND_LABEL: Record<SkillKind, string> = {
  TECHNICAL: 'Chuyên môn',
  TOOL: 'Công cụ',
  KNOWLEDGE: 'Kiến thức',
  LANGUAGE: 'Ngoại ngữ',
  SOFT: 'Kỹ năng mềm',
};

export const LEVEL_LABEL: Record<ProficiencyLevel, string> = {
  1: 'Cơ bản',
  2: 'Làm được việc',
  3: 'Thành thạo',
  4: 'Chuyên gia',
};

export const LEVEL_DESCRIPTION: Record<ProficiencyLevel, string> = {
  1: 'Biết khái niệm, đã học hoặc làm thử',
  2: 'Tự làm các việc thường gặp, cần ít hướng dẫn',
  3: 'Làm độc lập, xử lý tình huống khó, có kết quả đo được',
  4: 'Dẫn dắt, đào tạo người khác, định hướng chiến lược',
};

export const CREDENTIAL_KIND_LABEL: Record<CredentialKind, string> = {
  CERTIFICATE: 'Chứng chỉ',
  DEGREE: 'Bằng cấp',
  LICENSE: 'Giấy phép hành nghề',
};

export const REQUIREMENT_LABEL: Record<CredentialRequirement, string> = {
  LEGALLY_REQUIRED: 'Bắt buộc theo luật',
  COMMON: 'Thường được yêu cầu',
  PREFERRED: 'Được ưu tiên',
};

export function acquisitionLabel(acquisition: Acquisition, weeks: number | null): string {
  if (acquisition === 'QUICK') {
    return weeks ? `Học nhanh · ~${weeks} tuần` : 'Học nhanh';
  }
  return 'Cần thời gian dài';
}

/** "12 tuần" → "~3 tháng" cho dễ đọc. */
export function durationLabel(weeks: number): string {
  if (weeks < 8) return `~${weeks} tuần`;
  const months = Math.round(weeks / 4.3);
  return months >= 24 ? `~${Math.round(months / 12)} năm` : `~${months} tháng`;
}

/** Mức tự đánh giá: 0 = chưa biết, 1–4 theo thang chung. */
export const SELF_LEVEL_LABEL: Record<SelfLevel, string> = {
  0: 'Chưa biết',
  1: LEVEL_LABEL[1],
  2: LEVEL_LABEL[2],
  3: LEVEL_LABEL[3],
  4: LEVEL_LABEL[4],
};

/** Bỏ dấu, chữ thường: so khớp tìm kiếm tiếng Việt ("ke toan" khớp "Kế toán"). */
export function normalizeText(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0111/g, 'd').replace(/\u0110/g, 'D').toLowerCase().trim();
}
