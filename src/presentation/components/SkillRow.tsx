import { CircleCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { RequiredSkill } from '@/application/taxonomy';
import { useSelfLevels, useSetSelfLevel } from '@/application/assessment';
import { LevelTrack, SelfLevelPicker } from '@/presentation/components/Level';
import { AcquisitionBadge, KindBadge } from '@/presentation/components/SkillBadges';

/**
 * Một kỹ năng của nghề: tên, loại, thời gian học, mức nghề cần (thang) và mức của bạn (chọn trên thang).
 * Đạt yêu cầu thì có dấu tích xanh. Màn hẹp xếp hai tầng.
 */
export function SkillAssessRow({ skill }: { skill: RequiredSkill }) {
  const levels = useSelfLevels();
  const setLevel = useSetSelfLevel();
  const you = levels[skill.code];
  const met = you !== undefined && you >= skill.level;

  return (
    <li className="grid gap-3 border-b border-line px-5 py-4 last:border-b-0 md:grid-cols-[minmax(0,1fr)_auto_auto] md:items-center md:gap-6">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          {met && <CircleCheck className="h-[18px] w-[18px] flex-none text-primary" aria-label="Đã đạt" />}
          <Link to={`/skills/${skill.code}`} className="truncate text-[16px] font-semibold text-ink no-underline hover:text-primary">
            {skill.nameVi}
          </Link>
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <KindBadge kind={skill.kind} />
          <AcquisitionBadge acquisition={skill.acquisition} weeks={skill.weeksToWorking} />
        </div>
      </div>
      <div className="flex items-center gap-3 md:block">
        <span className="t-caption text-body md:hidden">Nghề cần</span>
        <LevelTrack level={skill.level} you={you} />
      </div>
      <div className="flex items-center gap-3">
        <span className="t-caption text-body md:hidden">Bạn</span>
        <SelfLevelPicker value={you} required={skill.level} label={`Mức của bạn: ${skill.nameVi}`} onChange={(l) => setLevel(skill.code, l)} />
      </div>
    </li>
  );
}

/** Danh sách kỹ năng có tiêu đề cột (màn rộng). */
export function SkillAssessList({ skills }: { skills: readonly RequiredSkill[] }) {
  return (
    <div className="card overflow-hidden">
      <div className="hidden grid-cols-[minmax(0,1fr)_auto_auto] gap-6 border-b border-line bg-surface-subtle px-5 py-2.5 text-[13px] font-semibold text-body md:grid">
        <span>Kỹ năng</span>
        <span className="w-[160px]">Nghề cần</span>
        <span className="w-[268px]">Mức của bạn</span>
      </div>
      <ul className="c-stagger m-0 list-none p-0">
        {skills.map((s) => (
          <SkillAssessRow key={s.code} skill={s} />
        ))}
      </ul>
    </div>
  );
}
