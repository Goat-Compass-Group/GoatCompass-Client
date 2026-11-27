import { Hourglass, Zap } from 'lucide-react';
import type { Acquisition, SkillKind } from '@/application/taxonomy';
import { Badge } from './Badge';
import { SKILL_KIND_LABEL, acquisitionLabel } from '@/presentation/labels';

export function KindBadge({ kind }: { kind: SkillKind }) {
  return <Badge>{SKILL_KIND_LABEL[kind]}</Badge>;
}

/** Học nhanh (vừa lộ trình 4 tuần) hay cần thời gian dài. */
export function AcquisitionBadge({ acquisition, weeks }: { acquisition: Acquisition; weeks: number | null }) {
  return acquisition === 'QUICK' ? (
    <Badge tone="primary" icon={<Zap className="h-3 w-3" />}>
      {acquisitionLabel(acquisition, weeks)}
    </Badge>
  ) : (
    <Badge tone="gold" icon={<Hourglass className="h-3 w-3" />}>
      {acquisitionLabel(acquisition, weeks)}
    </Badge>
  );
}
