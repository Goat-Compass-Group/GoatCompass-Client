import { CircleAlert, CircleCheck, Eye, EyeOff, Info, Lock } from 'lucide-react';
import { useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';

/*
 * Ô nhập theo GOAT-DESIGN.md §6 "Inputs & Forms". Giống hệt ở client và auth.
 * Nhãn ở trên (13/800, in hoa); lỗi nằm cùng hàng nhãn, canh phải. Focus KHÔNG đổi viền: con trỏ và icon
 * bên trái chuyển màu primary. `size="lg"` (52px) dùng ở trang đăng nhập/đăng ký.
 */

type Size = 'md' | 'lg';

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'size'> {
  label: string;
  error?: string | null;
  hint?: ReactNode;
  icon?: ReactNode;
  size?: Size;
}

function FieldShell({ id, label, error, hint, children }: { id: string; label: string; error?: string | null; hint?: ReactNode; children: ReactNode }) {
  return (
    <div className="field">
      <div className="field__head">
        <label htmlFor={id} className="t-label">
          {label}
        </label>
        {error && (
          <span id={`${id}-error`} role="alert" className="field__error">
            {error}
          </span>
        )}
      </div>
      {children}
      {hint && !error && (
        <div id={`${id}-hint`} className="field__hint">
          {hint}
        </div>
      )}
    </div>
  );
}

function describedBy(id: string, error?: string | null, hint?: ReactNode) {
  return error ? `${id}-error` : hint ? `${id}-hint` : undefined;
}

export function TextField({ label, error, hint, icon, size = 'md', className = '', ...input }: FieldProps) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} error={error} hint={hint}>
      <div className={`input-wrap ${icon ? 'input-wrap--icon' : ''}`}>
        {icon && <span className="input-wrap__icon [&>svg]:h-5 [&>svg]:w-5">{icon}</span>}
        <input
          id={id}
          aria-invalid={!!error}
          aria-describedby={describedBy(id, error, hint)}
          className={`input ${size === 'lg' ? 'input-lg' : ''} ${className}`}
          {...input}
        />
      </div>
    </FieldShell>
  );
}

export function PasswordField({ label, error, hint, size = 'md', className = '', ...input }: Omit<FieldProps, 'icon'>) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  return (
    <FieldShell id={id} label={label} error={error} hint={hint}>
      <div className="input-wrap input-wrap--icon input-wrap--action">
        <Lock className="input-wrap__icon" aria-hidden="true" />
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          aria-invalid={!!error}
          aria-describedby={describedBy(id, error, hint)}
          className={`input ${size === 'lg' ? 'input-lg' : ''} ${className}`}
          {...input}
        />
        <button
          type="button"
          className="input-wrap__action"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
          aria-pressed={visible}
        >
          {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </button>
      </div>
    </FieldShell>
  );
}

/** Độ mạnh mật khẩu 4 nấc (như password-strength của GoatSports): độ dài, hoa + thường, số, ký tự đặc biệt. */
export function PasswordStrength({ password }: { password: string }) {
  const checks = [
    password.length >= 8,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ];
  const score = checks.filter(Boolean).length;
  return (
    <div className="grid gap-2 rounded-[12px] bg-surface-subtle px-4 py-3" aria-live="polite">
      <div className="flex justify-between text-[12px] font-extrabold uppercase tracking-[.05em] text-body">
        <span>Độ mạnh mật khẩu</span>
        <span className="tabular-nums">{score}/4</span>
      </div>
      <div className="grid h-1.5 grid-cols-4 gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((segment) => (
          <span
            key={segment}
            className={`rounded-full transition-colors duration-200 ${score >= segment ? 'bg-primary-fill' : 'bg-surface-strong'}`}
          />
        ))}
      </div>
      <p className="m-0 text-[13px] text-body">Tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.</p>
    </div>
  );
}

const alertTones = {
  error: { box: 'bg-danger-soft text-danger', icon: CircleAlert },
  success: { box: 'bg-success-soft text-success', icon: CircleCheck },
  info: { box: 'bg-info-soft text-info', icon: Info },
} as const;

/** Thông báo trong form: cặp màu trạng thái, luôn có icon và chữ. */
export function FormAlert({ tone, children }: { tone: keyof typeof alertTones; children: ReactNode }) {
  const { box, icon: Icon } = alertTones[tone];
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`flex gap-2.5 rounded-[12px] px-4 py-3 text-[14px] font-semibold ${box}`}>
      <Icon className="mt-0.5 h-[18px] w-[18px] flex-none" aria-hidden="true" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** Nút gửi: giữ nguyên bề rộng khi đang gửi, hiện vòng xoay và chặn gửi lại. `size="lg"` = 52px, in hoa, full width. */
export function SubmitButton({ loading, children, loadingLabel, size = 'md' }: {
  loading: boolean;
  children: ReactNode;
  loadingLabel?: string;
  size?: Size;
}) {
  return (
    <button type="submit" disabled={loading} aria-busy={loading} className={`btn btn-primary ${size === 'lg' ? 'btn-lg' : ''}`}>
      {loading && <span className="spinner" aria-hidden="true" />}
      {loading && loadingLabel ? loadingLabel : children}
    </button>
  );
}
