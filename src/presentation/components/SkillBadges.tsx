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
    <Badge tone="primary" icon={<Zap aria-hidden="true" />}>
      {acquisitionLabel(acquisition, weeks)}
    </Badge>
  ) : (
    <Badge tone="warning" icon={<Hourglass aria-hidden="true" />}>
      {acquisitionLabel(acquisition, weeks)}
    </Badge>
  );
}
