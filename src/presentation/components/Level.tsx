import { useId, useState } from 'react';
import { Ban } from 'lucide-react';
import { PROFICIENCY_LEVELS, type ProficiencyLevel } from '@/application/taxonomy';
import { SELF_LEVELS, type SelfLevel } from '@/application/assessment';
import { LEVEL_DESCRIPTION, LEVEL_LABEL, SELF_LEVEL_LABEL } from '@/presentation/labels';

/**
 * Thang 4 mức: tô màu tới mức nghề cần (`level-1…4`), chấm vàng phía trên ô mức "bạn" tự đánh giá.
 */
export function LevelTrack({ level, you, showLabel = true }: { level: ProficiencyLevel; you?: SelfLevel; showLabel?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap" title={`Nghề cần “${LEVEL_LABEL[level]}”: ${LEVEL_DESCRIPTION[level]}`}>
      <span className="level-track" aria-hidden="true">
        {PROFICIENCY_LEVELS.map((l) => (
          <span key={l} className={`${l <= level ? `on-${l}` : ''} ${you !== undefined && you > 0 && l === you ? 'you' : ''}`} />
        ))}
      </span>
      {showLabel && <span className="t-caption text-body max-sm:hidden">{LEVEL_LABEL[level]}</span>}
      <span className="sr-only">
        Nghề cần: {LEVEL_LABEL[level]}
        {you !== undefined && `. Bạn: ${SELF_LEVEL_LABEL[you]}`}
      </span>
    </span>
  );
}

/**
 * Chọn mức của bạn (radiogroup): nút "Chưa biết" rồi 4 ô tô màu theo thang, tô tới mức đã chọn; tên mức hiện bên
 * phải, xanh khi đã đạt mức nghề cần. Rê chuột để xem trước; bấm lại mức đang chọn để bỏ.
 */
export function SelfLevelPicker({ value, required, onChange, label }: {
  value: SelfLevel | undefined;
  required?: ProficiencyLevel;
  onChange: (level: SelfLevel | null) => void;
  label: string;
}) {
  const id = useId();
  const [preview, setPreview] = useState<SelfLevel | null>(null);
  const shown = preview ?? value;
  const met = required !== undefined && value !== undefined && value >= required;

  const move = (delta: number) => {
    const next = Math.min(4, Math.max(0, (value ?? 0) + delta)) as SelfLevel;
    onChange(next);
    requestAnimationFrame(() => document.getElementById(`${id}-${next}`)?.focus());
  };

  return (
    <span
      className="level-picker"
      role="radiogroup"
      aria-label={label}
      onPointerLeave={() => setPreview(null)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); move(1); }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); move(-1); }
      }}
    >
      {SELF_LEVELS.map((l) => {
        const checked = value === l;
        const filled = l > 0 && shown !== undefined && l <= shown;
        return (
          <button
            key={l}
            id={`${id}-${l}`}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked || (value === undefined && l === 0) ? 0 : -1}
            title={l === 0 ? SELF_LEVEL_LABEL[0] : `${LEVEL_LABEL[l]}: ${LEVEL_DESCRIPTION[l]}${l === required ? ' (nghề cần)' : ''}`}
            className={l === 0 ? 'lp-none' : `lp-step ${filled ? `on-${l}` : ''}`}
            onPointerEnter={(e) => { if (e.pointerType === 'mouse') setPreview(l); }}
            onClick={() => { setPreview(null); onChange(checked ? null : l); }}
          >
            {l === 0 ? <Ban aria-hidden="true" /> : <span className="lp-bar" aria-hidden="true" />}
            <span className="sr-only">{SELF_LEVEL_LABEL[l]}</span>
          </button>
        );
      })}
      <span className={`lp-label ${preview === null && value !== undefined ? (met ? 'is-met' : 'is-set') : ''}`} aria-hidden="true">
        {shown === undefined ? 'Chưa đánh giá' : SELF_LEVEL_LABEL[shown]}
      </span>
    </span>
  );
}

/** Vòng mức sẵn sàng / độ khớp (0–100%), nét chạy mượt khi giá trị đổi. */
export function ReadinessRing({ percent, size = 120, onDark = false, caption = 'sẵn sàng' }: {
  percent: number;
  size?: number;
  onDark?: boolean;
  /** Chữ nhỏ dưới số %, chỉ hiện khi vòng đủ lớn. */
  caption?: string;
}) {
  const r = 44;
  const c = 2 * Math.PI * r;
  return (
    <span className="relative inline-grid flex-none place-items-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="50" cy="50" r={r} fill="none" strokeWidth="8" stroke={onDark ? 'rgb(255 255 255 / 12%)' : 'var(--surface-strong)'} />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          stroke={onDark ? 'var(--north)' : 'var(--primary-fill)'}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - percent / 100)}
          style={{ transition: 'stroke-dashoffset 600ms var(--ease)' }}
        />
      </svg>
      <span className="absolute grid place-items-center text-center">
        <span className={`t-num leading-none ${onDark ? 'text-white' : 'text-ink'}`} style={{ fontSize: size >= 80 ? size * 0.26 : size * 0.3 }}>
          {percent}
          <span style={{ fontSize: size * 0.13 }}>%</span>
        </span>
        {size >= 80 && <span className={`text-[12px] font-semibold ${onDark ? 'text-white/70' : 'text-body'}`}>{caption}</span>}
      </span>
    </span>
  );
}
