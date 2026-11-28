import type { Acquisition, ProficiencyLevel, RequiredSkill } from '@/domain/taxonomy/taxonomy.model';

/**
 * Tự đánh giá kỹ năng: người dùng tự chọn mức của mình cho từng kỹ năng (0 = chưa biết, 1–4 theo thang chung).
 * Lưu theo mã kỹ năng nên đánh giá một lần dùng được cho mọi nghề. Thuần TypeScript, không phụ thuộc React.
 */
export type SelfLevel = 0 | ProficiencyLevel;
export const SELF_LEVELS: readonly SelfLevel[] = [0, 1, 2, 3, 4];

/** Mức tự đánh giá theo mã kỹ năng; kỹ năng chưa đánh giá thì không có khoá. */
export type SelfLevels = Readonly<Record<string, SelfLevel>>;

export interface SkillGap {
  code: string;
  nameVi: string;
  required: ProficiencyLevel;
  current: SelfLevel;
  /** Số mức còn thiếu (required − current). */
  missing: number;
  acquisition: Acquisition;
  weeksToWorking: number | null;
}

export interface Readiness {
  /** Σ min(bạn, cần) / Σ cần, làm tròn 0–100. Kỹ năng chưa đánh giá tính là 0. */
  percent: number;
  /** Số kỹ năng đã tự đánh giá / tổng. */
  assessed: number;
  total: number;
  /** Số kỹ năng đã đạt mức nghề cần. */
  met: number;
  /** Kỹ năng còn thiếu (chỉ tính kỹ năng đã đánh giá), ưu tiên: học nhanh trước, thiếu nhiều trước. */
  gaps: SkillGap[];
}

export function computeReadiness(skills: readonly RequiredSkill[], levels: SelfLevels): Readiness {
  let have = 0;
  let need = 0;
  let assessed = 0;
  let met = 0;
  const gaps: SkillGap[] = [];

  for (const skill of skills) {
    const current = levels[skill.code];
    need += skill.level;
    if (current === undefined) continue;
    assessed++;
    have += Math.min(current, skill.level);
    if (current >= skill.level) {
      met++;
    } else {
      gaps.push({
        code: skill.code,
        nameVi: skill.nameVi,
        required: skill.level,
        current,
        missing: skill.level - current,
        acquisition: skill.acquisition,
        weeksToWorking: skill.weeksToWorking,
      });
    }
  }

  gaps.sort((a, b) =>
    a.acquisition !== b.acquisition ? (a.acquisition === 'QUICK' ? -1 : 1) : b.missing - a.missing || a.nameVi.localeCompare(b.nameVi, 'vi'),
  );

  return { percent: need ? Math.round((have / need) * 100) : 0, assessed, total: skills.length, met, gaps };
}
