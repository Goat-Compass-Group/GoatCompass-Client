import { CircleAlert, CircleCheck, Eye, EyeOff, Info, Lock } from 'lucide-react';
import { useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';

/*
 * Ô nhập theo Compass Design (docs/COMPASS-DESIGN.md §6). Giống hệt ở client và auth.
 * Nhãn viết thường như câu ở trên ô; lỗi canh phải cùng hàng nhãn. Focus: viền primary + vòng mờ.
 * `size="lg"` (52px) cho trang đăng nhập/đăng ký.
 */

type Size = 'md' | 'lg';

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'size'> {
  label: string;
  error?: string | null;
  hint?: ReactNode;
  icon?: ReactNode;
  size?: Size;
  /** Phần tử nằm bên phải hàng nhãn (ví dụ link "Quên mật khẩu?"). */
  labelAside?: ReactNode;
}

function FieldShell({ id, label, error, hint, labelAside, children }: {
  id: string;
  label: string;
  error?: string | null;
  hint?: ReactNode;
  labelAside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="field">
      <div className="field__head">
        <label htmlFor={id} className="field__label">{label}</label>
        {error ? (
          <span id={`${id}-error`} role="alert" className="field__error">{error}</span>
        ) : (
          labelAside
        )}
      </div>
      {children}
      {hint && !error && <div id={`${id}-hint`} className="field__hint">{hint}</div>}
    </div>
  );
}

function describedBy(id: string, error?: string | null, hint?: ReactNode) {
  return error ? `${id}-error` : hint ? `${id}-hint` : undefined;
}

export function TextField({ label, error, hint, icon, size = 'md', labelAside, className = '', ...input }: FieldProps) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} labelAside={labelAside}>
      <div className={`input-wrap ${icon ? 'input-wrap--icon' : ''}`}>
        {icon && <span className="input-wrap__icon">{icon}</span>}
        <input id={id} aria-invalid={!!error} aria-describedby={describedBy(id, error, hint)}
          className={`input ${size === 'lg' ? 'input-lg' : ''} ${className}`} {...input} />
      </div>
    </FieldShell>
  );
}

export function PasswordField({ label, error, hint, size = 'md', labelAside, className = '', ...input }: Omit<FieldProps, 'icon'>) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} labelAside={labelAside}>
      <div className="input-wrap input-wrap--icon input-wrap--action">
        <span className="input-wrap__icon"><Lock aria-hidden="true" /></span>
        <input id={id} type={visible ? 'text' : 'password'} aria-invalid={!!error} aria-describedby={describedBy(id, error, hint)}
          className={`input ${size === 'lg' ? 'input-lg' : ''} ${className}`} {...input} />
        <button type="button" className="input-wrap__action" onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} aria-pressed={visible}>
          {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </button>
      </div>
    </FieldShell>
  );
}

const STRENGTH = ['Rất yếu', 'Yếu', 'Khá', 'Tốt', 'Mạnh'];

/** Độ mạnh mật khẩu 4 nấc kèm danh sách điều kiện còn thiếu. */
export function PasswordStrength({ password }: { password: string }) {
  const rules = [
    { ok: password.length >= 8, text: 'Ít nhất 8 ký tự' },
    { ok: /[a-z]/.test(password) && /[A-Z]/.test(password), text: 'Chữ hoa và chữ thường' },
    { ok: /\d/.test(password), text: 'Có chữ số' },
    { ok: /[^A-Za-z0-9]/.test(password), text: 'Có ký tự đặc biệt' },
  ];
  const score = rules.filter((r) => r.ok).length;
  return (
    <div className="grid gap-2" aria-live="polite">
      <div className="flex items-center gap-3">
        <div className="grid h-1.5 flex-1 grid-cols-4 gap-1" aria-hidden="true">
          {[1, 2, 3, 4].map((s) => (
            <span key={s} className={`rounded-full transition-colors duration-200 ${score >= s ? (score >= 4 ? 'bg-primary-fill' : 'bg-north') : 'bg-surface-strong'}`} />
          ))}
        </div>
        <span className="w-16 text-right text-[13px] font-semibold text-body">{password ? STRENGTH[score] : ''}</span>
      </div>
      <ul className="m-0 grid list-none grid-cols-2 gap-x-4 gap-y-1 p-0 text-[13px]">
        {rules.map((rule) => (
          <li key={rule.text} className={`flex items-center gap-1.5 ${rule.ok ? 'text-primary' : 'text-body'}`}>
            {rule.ok ? <CircleCheck className="h-3.5 w-3.5" aria-hidden="true" /> : <span className="h-3.5 w-3.5 rounded-full border border-line-strong" aria-hidden="true" />}
            {rule.text}
            <span className="sr-only">{rule.ok ? '(đã đạt)' : '(chưa đạt)'}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const alertTones = {
  error: { box: 'bg-danger-soft text-danger', icon: CircleAlert },
  success: { box: 'bg-success-soft text-success', icon: CircleCheck },
  info: { box: 'bg-info-soft text-info', icon: Info },
} as const;

export function FormAlert({ tone, children }: { tone: keyof typeof alertTones; children: ReactNode }) {
  const { box, icon: Icon } = alertTones[tone];
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`flex gap-2.5 rounded-[12px] px-4 py-3 text-[14px] font-medium ${box}`}>
      <Icon className="mt-0.5 h-[18px] w-[18px] flex-none" aria-hidden="true" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** Nút gửi: giữ bề rộng khi đang gửi, hiện vòng xoay và chặn gửi lại. */
export function SubmitButton({ loading, children, loadingLabel, size = 'md', block = false }: {
  loading: boolean;
  children: ReactNode;
  loadingLabel?: string;
  size?: Size;
  block?: boolean;
}) {
  return (
    <button type="submit" disabled={loading} aria-busy={loading}
      className={`btn btn-primary ${size === 'lg' ? 'btn-lg' : ''} ${block ? 'btn-block' : ''}`}>
      {loading && <span className="spinner" aria-hidden="true" />}
      {loading && loadingLabel ? loadingLabel : children}
    </button>
  );
}
