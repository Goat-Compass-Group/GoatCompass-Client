import type { AssessmentEntry, SelfLevel } from '@/domain/assessment/assessment.model';
import type { SkillAssessment, SkillMergeResult } from '@/domain/profile/profile.model';

/**
 * Port: hồ sơ trên tài khoản (cần đăng nhập). Hiện thực: infrastructure/profile/http-profile.gateway.ts.
 */
export interface ProfileGateway {
  getSkills(): Promise<SkillAssessment[]>;
  /** Kỹ năng đã ngừng dùng được lưu dưới mã kỹ năng thay thế: xem `skillCode` trong kết quả. */
  assessSkill(skillCode: string, level: SelfLevel): Promise<SkillAssessment>;
  removeSkill(skillCode: string): Promise<void>;
  clearSkills(): Promise<void>;
  /** Gộp đánh giá trên trình duyệt: cùng kỹ năng thì giữ đánh giá mới hơn. */
  mergeSkills(entries: AssessmentEntry[]): Promise<SkillMergeResult>;
  getTargets(): Promise<string[]>;
  /** Thay cả danh sách theo thứ tự ưu tiên; trả danh sách đã lưu. */
  setTargets(occupationCodes: string[]): Promise<string[]>;
}
