import type { AssessmentEntry, SelfLevel, SelfLevels } from '@/domain/assessment/assessment.model';

/**
 * Port: nơi lưu kết quả tự đánh giá mà presentation dùng (đọc đồng bộ, báo khi đổi).
 * Hiện thực: {@link SyncedSelfAssessmentStore} (khách: trình duyệt; đã đăng nhập: tài khoản).
 */
export interface SelfAssessmentStore {
  read(): SelfLevels;
  /** `null` = xoá đánh giá của kỹ năng. */
  write(skillCode: string, level: SelfLevel | null): void;
  clear(): void;
  /** Báo khi dữ liệu đổi (kể cả từ tab khác). Trả về hàm huỷ đăng ký. */
  subscribe(listener: () => void): () => void;
}

/**
 * Port: kho trên trình duyệt (infrastructure/assessment/local-self-assessment.store.ts). Ngoài các thao tác thường còn
 * trả đánh giá kèm thời điểm để gộp lên tài khoản khi đăng nhập.
 */
export interface BrowserAssessmentStore extends SelfAssessmentStore {
  entries(): AssessmentEntry[];
  /** Xoá các mục đã gộp lên tài khoản, trừ mục người dùng sửa lại trong lúc đang gộp. */
  forget(entries: readonly AssessmentEntry[]): void;
}
