import type { SelfLevel, SelfLevels } from '@/domain/assessment/assessment.model';

/**
 * Port: nơi lưu kết quả tự đánh giá. Hiện tại là trình duyệt (infrastructure/assessment/local-self-assessment.store.ts);
 * khi có module profile ở backend thì thay adapter, application và presentation giữ nguyên.
 */
export interface SelfAssessmentStore {
  read(): SelfLevels;
  /** `null` = xoá đánh giá của kỹ năng. */
  write(skillCode: string, level: SelfLevel | null): void;
  clear(): void;
  /** Báo khi dữ liệu đổi (kể cả từ tab khác). Trả về hàm huỷ đăng ký. */
  subscribe(listener: () => void): () => void;
}
