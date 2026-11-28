import { KeyRound, UserRound } from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  errorMessage,
  isStrongPassword,
  PASSWORD_RULES,
  useChangePassword,
  useCurrentUser,
  type ChangePasswordInput,
  type User,
} from '@/application/auth';
import { FormAlert, PasswordChecklist, PasswordField, SubmitButton } from '@/presentation/components/form/FormControls';

const ROLE_LABEL: Record<User['role'], string> = { USER: 'Người dùng', ADMIN: 'Quản trị viên' };

function formatDate(value: string | null): string | null {
  if (!value) {
    return null;
  }
  const date = new Date(value.replace(' ', 'T'));
  return Number.isNaN(date.getTime()) ? null : date.toLocaleDateString('vi-VN');
}

/** Trang tài khoản (đã bọc RequireAuth ở router nên luôn có người dùng). */
export function AccountPage() {
  const { data: user } = useCurrentUser();
  if (!user) {
    return null;
  }
  const joined = formatDate(user.createdAt);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900">Tài khoản</h1>

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
          <UserRound className="h-5 w-5 text-primary" aria-hidden="true" /> Thông tin
        </h2>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <Info label="Họ và tên" value={user.fullName} />
          <Info label="Tên đăng nhập" value={user.username} />
          <Info label="Email" value={user.email} />
          <Info label="Vai trò" value={ROLE_LABEL[user.role] ?? user.role} />
          {joined && <Info label="Ngày tham gia" value={joined} />}
        </dl>
      </section>

      <ChangePasswordSection />
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-slate-500">{label}</dt>
      <dd className="mt-0.5 break-words font-medium text-slate-900">{value}</dd>
    </div>
  );
}

type Errors = Partial<Record<keyof ChangePasswordInput, string>>;
const EMPTY: ChangePasswordInput = { currentPassword: '', newPassword: '', confirmPassword: '' };

function ChangePasswordSection() {
  const change = useChangePassword();
  const [form, setForm] = useState<ChangePasswordInput>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});

  const set = (field: keyof ChangePasswordInput) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: Errors = {
      currentPassword: form.currentPassword ? undefined : 'Nhập mật khẩu hiện tại',
      newPassword: isStrongPassword(form.newPassword) ? undefined : 'Mật khẩu mới chưa đủ mạnh',
      confirmPassword: form.confirmPassword === form.newPassword ? undefined : 'Mật khẩu xác nhận không khớp',
    };
    setErrors(next);
    if (Object.values(next).some(Boolean)) {
      return;
    }
    change.mutate(form, { onSuccess: () => setForm(EMPTY) });
  };

  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
        <KeyRound className="h-5 w-5 text-primary" aria-hidden="true" /> Đổi mật khẩu
      </h2>
      <form onSubmit={submit} noValidate className="mt-4 max-w-md space-y-4">
        {change.isError && <FormAlert tone="error">{errorMessage(change.error)}</FormAlert>}
        {change.isSuccess && <FormAlert tone="success">Đổi mật khẩu thành công.</FormAlert>}
        <PasswordField
          label="Mật khẩu hiện tại"
          name="currentPassword"
          autoComplete="current-password"
          value={form.currentPassword}
          error={errors.currentPassword}
          onChange={set('currentPassword')}
        />
        <PasswordField
          label="Mật khẩu mới"
          name="newPassword"
          autoComplete="new-password"
          value={form.newPassword}
          error={errors.newPassword}
          hint={<PasswordChecklist password={form.newPassword} rules={PASSWORD_RULES} />}
          onChange={set('newPassword')}
        />
        <PasswordField
          label="Nhập lại mật khẩu mới"
          name="confirmPassword"
          autoComplete="new-password"
          value={form.confirmPassword}
          error={errors.confirmPassword}
          onChange={set('confirmPassword')}
        />
        <div className="sm:w-48">
          <SubmitButton loading={change.isPending}>Lưu mật khẩu</SubmitButton>
        </div>
      </form>
    </section>
  );
}
