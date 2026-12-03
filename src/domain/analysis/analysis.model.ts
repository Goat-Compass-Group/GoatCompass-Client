import type { RequiredSkill } from '@/domain/taxonomy/taxonomy.model';

/** Giới hạn độ dài JD (khớp backend). */
export const JD_MAX_LENGTH = 20_000;

/** Mức yêu cầu lấy theo nghề dùng để so, hay mức mặc định "Làm được việc" (nghề không có kỹ năng này). */
export type LevelSource = 'OCCUPATION' | 'DEFAULT';

/** Một kỹ năng JD yêu cầu: cùng dạng kỹ năng của nghề (dùng chung công thức mức sẵn sàng) kèm bằng chứng trong JD. */
export interface JdSkill extends RequiredSkill {
  levelSource: LevelSource;
  /** Kỹ năng thiết yếu của nghề dùng để so. */
  essential: boolean;
  /** Cụm chữ trong JD thuộc nhiều kỹ năng, chưa phân định được. */
  ambiguous: boolean;
  /** Các câu trong JD nhắc tới kỹ năng. */
  evidence: string[];
}

export interface OccupationRef {
  code: string;
  nameVi: string;
  /** Câu trong JD nhắc tới nghề; null nếu người dùng tự chọn nghề mà JD không nhắc. */
  evidence: string | null;
}

/** Kết quả phân tích JD bằng từ điển (chưa lưu). */
export interface JdAnalysis {
  /** Nghề dùng để lấy mức yêu cầu; null nếu không nhận ra và không chọn. */
  occupation: OccupationRef | null;
  detectedOccupations: OccupationRef[];
  /** Theo thứ tự xuất hiện trong JD. */
  skills: JdSkill[];
  segmentCount: number;
}
