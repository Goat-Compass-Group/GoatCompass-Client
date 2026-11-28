import { AtSign, CalendarDays, KeyRound, Mail, ShieldCheck, UserRound } from 'lucide-react';
import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import {
  errorMessage,
  isStrongPassword,
  useChangePassword,
  useCurrentUser,
  type ChangePasswordInput,
  type User,
} from '@/application/auth';
import { PageHeader } from '@/presentation/components/PageHeader';
import { FormAlert, PasswordField, PasswordStrength, SubmitButton } from '@/presentation/components/form/FormControls';
import { scrollToTarget } from '@/presentation/motion/goat-motion';

const ROLE_LABEL: Record<User['role'], string> = { USER: 'Người dùng', ADMIN: 'Quản trị viên' };

function formatDate(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(value.replace(' ', 'T'));
  return Number.isNaN(date.getTime()) ? null : date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/** Trang tài khoản (đã bọc RequireAuth ở router nên luôn có người dùng). */
export function AccountPage() {
  const { data: user } = useCurrentUser();
  const { hash } = useLocation();

  useEffect(() => {
    if (hash === '#doi-mat-khau') {
      const target = document.getElementById('doi-mat-khau');
      if (target) scrollToTarget(target, -88);
    }
  }, [hash]);

  if (!user) return null;
  const joined = formatDate(user.createdAt);

  return (
    <div className="page-container page-block max-w-[1100px]">
      <PageHeader crumbs={[{ label: 'Trang chủ', to: '/' }, { label: 'Tài khoản' }]} title="Tài khoản" description="Thông tin đăng nhập và bảo mật của bạn." />

      {/* Mọi thông tin về một người nằm trong MỘT thẻ, chia nhóm có tiêu đề (GOAT-DESIGN.md "Horizontal first"). */}
      <section className="card overflow-hidden" aria-labelledby="info-title">
        <h2 id="info-title" className="m-0 border-b border-hairline bg-surface-subtle px-5 py-3 text-[14px] font-extrabold text-ink">
          Thông tin cá nhân
        </h2>
        <dl className="m-0 grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] overflow-hidden">
          <InfoCell icon={<UserRound />} label="Họ và tên" value={user.fullName} />
          <InfoCell icon={<AtSign />} label="Tên đăng nhập" value={user.username} />
          <InfoCell icon={<Mail />} label="Email" value={user.email} wide />
        </dl>
        <h2 className="m-0 border-y border-hairline bg-surface-subtle px-5 py-3 text-[14px] font-extrabold text-ink">Tài khoản</h2>
        <dl className="m-0 grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] overflow-hidden">
          <InfoCell icon={<ShieldCheck />} label="Vai trò" value={ROLE_LABEL[user.role] ?? user.role} />
          {joined && <InfoCell icon={<CalendarDays />} label="Ngày tham gia" value={joined} />}
        </dl>
      </section>

      <ChangePasswordSection />
    </div>
  );
}

/** Một ô thông tin: icon tô màu 36px · nhãn 13px trên giá trị 15/700 một dòng. Đường chia là bóng 1px bị thẻ cắt. */
function InfoCell({ icon, label, value, wide = false }: { icon: ReactNode; label: string; value: string; wide?: boolean }) {
  return (
    <div className={`flex min-h-[76px] min-w-0 items-center gap-3 px-5 py-3 shadow-[-1px_0_0_var(--hairline),0_-1px_0_var(--hairline)] ${wide ? 'sm:col-span-2' : ''}`}>
      <span className="grid h-9 w-9 flex-none place-items-center rounded-[10px] bg-primary-light text-primary [&>svg]:h-[18px] [&>svg]:w-[18px]" aria-hidden="true">
        {icon}
      </span>
      <span className="grid min-w-0">
        <dt className="text-[13px] font-semibold text-body">{label}</dt>
        <dd className="m-0 truncate text-[15px] font-bold text-ink">{value}</dd>
      </span>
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
      currentPassword: form.currentPassword ? undefined : 'Bắt buộc',
      newPassword: isStrongPassword(form.newPassword) ? undefined : 'Chưa đủ mạnh',
      confirmPassword: form.confirmPassword === form.newPassword ? undefined : 'Không khớp',
    };
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;
    change.mutate(form, { onSuccess: () => setForm(EMPTY) });
  };

  return (
    <section id="doi-mat-khau" className="card card-pad mt-6 scroll-mt-[88px]" aria-labelledby="password-title">
      <h2 id="password-title" className="t-heading-md m-0 flex items-center gap-2 text-ink">
        <KeyRound className="h-5 w-5 text-primary" aria-hidden="true" /> Đổi mật khẩu
      </h2>
      <p className="mt-1 mb-5 text-[14px] text-body">Mật khẩu được mã hoá trước khi gửi đi.</p>
      <form onSubmit={submit} noValidate className="grid max-w-[720px] gap-4">
        {change.isError && <FormAlert tone="error">{errorMessage(change.error)}</FormAlert>}
        {change.isSuccess && <FormAlert tone="success">Đổi mật khẩu thành công.</FormAlert>}
        <PasswordField label="Mật khẩu hiện tại" name="currentPassword" autoComplete="current-password"
          value={form.currentPassword} error={errors.currentPassword} onChange={set('currentPassword')} />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
          <PasswordField label="Mật khẩu mới" name="newPassword" autoComplete="new-password"
            value={form.newPassword} error={errors.newPassword} onChange={set('newPassword')} />
          <PasswordField label="Nhập lại mật khẩu mới" name="confirmPassword" autoComplete="new-password"
            value={form.confirmPassword} error={errors.confirmPassword} onChange={set('confirmPassword')} />
        </div>
        {form.newPassword && <PasswordStrength password={form.newPassword} />}
        <div>
          <SubmitButton loading={change.isPending} loadingLabel="Đang lưu…">Lưu mật khẩu</SubmitButton>
        </div>
      </form>
    </section>
  );
}
