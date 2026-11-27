import { PROFICIENCY_LEVELS, type ProficiencyLevel } from '@/application/taxonomy';
import { LEVEL_DESCRIPTION, LEVEL_LABEL } from '@/presentation/labels';

/** Mức độ 1–4 dạng 4 vạch, kèm nhãn. */
export function LevelMeter({ level, compact = false }: { level: ProficiencyLevel; compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2" title={`Mức ${level}: ${LEVEL_DESCRIPTION[level]}`}>
      <span className="flex gap-0.5" aria-hidden="true">
        {PROFICIENCY_LEVELS.map((l) => (
          <span key={l} className={`h-2 w-4 rounded-sm ${l <= level ? 'bg-primary' : 'bg-slate-200'}`} />
        ))}
      </span>
      {!compact && <span className="text-xs text-slate-600">{LEVEL_LABEL[level]}</span>}
      <span className="sr-only">
        Mức {level}: {LEVEL_LABEL[level]}
      </span>
    </span>
  );
}
