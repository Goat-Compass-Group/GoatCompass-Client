import type { RequiredSkill } from '@/domain/taxonomy/taxonomy.model';

/** Giới hạn độ dài JD (khớp backend). */
export const JD_MAX_LENGTH = 20_000;

/**
 * Mức yêu cầu lấy từ đâu: AI đọc từ chính JD ("thành thạo", số năm kinh nghiệm), theo nghề dùng để so, hay mức
 * mặc định "Làm được việc".
 */
export type LevelSource = 'JD' | 'OCCUPATION' | 'DEFAULT';

/** AI có tham gia không: USED gộp AI + từ điển; DISABLED chưa bật AI; FAILED gọi AI lỗi. Khác USED: chỉ từ điển. */
export type AiStatus = 'USED' | 'DISABLED' | 'FAILED';

/** Một kỹ năng JD yêu cầu: cùng dạng kỹ năng của nghề (dùng chung công thức mức sẵn sàng) kèm bằng chứng trong JD. */
export interface JdSkill extends RequiredSkill {
  levelSource: LevelSource;
  /** JD bắt buộc (AI đọc), hoặc kỹ năng thiết yếu của nghề dùng để so. */
  essential: boolean;
  /** Cụm chữ trong JD thuộc nhiều kỹ năng, chưa phân định được. */
  ambiguous: boolean;
  /** Mục hệ thống vừa thêm từ JD, chưa kiểm duyệt: chưa có trang riêng trong từ điển. */
  candidate: boolean;
  /** Các câu trong JD nhắc tới kỹ năng. */
  evidence: string[];
}

export interface OccupationRef {
  code: string;
  nameVi: string;
  /** Câu trong JD nhắc tới nghề; null nếu người dùng tự chọn nghề mà JD không nhắc. */
  evidence: string | null;
  candidate: boolean;
}

export type CredentialKind = 'CERTIFICATE' | 'DEGREE' | 'LICENSE';

/** Bằng cấp, chứng chỉ, giấy phép JD yêu cầu. */
export interface JdCredential {
  code: string;
  nameVi: string;
  nameEn: string;
  kind: CredentialKind;
  /** false: JD ghi "ưu tiên". */
  required: boolean;
  candidate: boolean;
  evidence: string;
}

/** Kết quả phân tích JD (không lưu). */
export interface JdAnalysis {
  /** Nghề dùng để lấy mức yêu cầu; null nếu không nhận ra và không chọn. */
  occupation: OccupationRef | null;
  detectedOccupations: OccupationRef[];
  /** Theo thứ tự xuất hiện trong JD. */
  skills: JdSkill[];
  credentials: JdCredential[];
  segmentCount: number;
  ai: AiStatus;
}
