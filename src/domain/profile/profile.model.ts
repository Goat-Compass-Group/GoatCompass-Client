import type { SelfLevel } from '@/domain/assessment/assessment.model';

/**
 * Hồ sơ của người dùng đã đăng nhập, khớp ProfileViews của module profile ở backend.
 * Thuần TypeScript: không phụ thuộc React, HTTP hay thư viện nào.
 */
export type AssessmentSource = 'SELF';

export interface SkillAssessment {
  skillCode: string;
  level: SelfLevel;
  source: AssessmentSource;
  assessedAt: string;
}

export interface SkillMergeResult {
  skills: SkillAssessment[];
  /** Mã bị bỏ qua: không còn trong từ điển hoặc mức không hợp lệ. */
  skipped: string[];
}

/** Tối đa 3 nghề mục tiêu; nghề đầu tiên là mục tiêu chính. Cùng quy tắc với CareerTargets ở backend. */
export const MAX_TARGETS = 3;

export function addTarget(codes: readonly string[], code: string): string[] {
  return codes.includes(code) || codes.length >= MAX_TARGETS ? [...codes] : [...codes, code];
}

export function removeTarget(codes: readonly string[], code: string): string[] {
  return codes.filter((c) => c !== code);
}

/** Đổi chỗ với nghề kề trước (delta −1) hoặc kề sau (+1). */
export function moveTarget(codes: readonly string[], code: string, delta: -1 | 1): string[] {
  const from = codes.indexOf(code);
  const to = from + delta;
  if (from < 0 || to < 0 || to >= codes.length) return [...codes];
  const next = [...codes];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}
