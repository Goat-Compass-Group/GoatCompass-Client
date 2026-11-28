import { PROFICIENCY_LEVELS, type ProficiencyLevel } from '@/application/taxonomy';
import { LEVEL_DESCRIPTION, LEVEL_LABEL } from '@/presentation/labels';

/** Mức độ 1–4 dạng 4 vạch, kèm nhãn. */
export function LevelMeter({ level, compact = false, onDark = false }: { level: ProficiencyLevel; compact?: boolean; onDark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap" title={`Mức ${level}: ${LEVEL_DESCRIPTION[level]}`}>
      <span className="flex gap-1" aria-hidden="true">
        {PROFICIENCY_LEVELS.map((l) => (
          <span
            key={l}
            className={`h-2 w-[18px] rounded-[3px] ${
              l <= level ? (onDark ? 'bg-accent-bright' : 'bg-primary-fill') : onDark ? 'bg-white/15' : 'bg-surface-strong'
            }`}
          />
        ))}
      </span>
      {!compact && <span className={`t-caption max-sm:hidden ${onDark ? 'text-white/80' : 'text-body'}`}>{LEVEL_LABEL[level]}</span>}
      <span className="sr-only">
        Mức {level}: {LEVEL_LABEL[level]}
      </span>
    </span>
  );
}
