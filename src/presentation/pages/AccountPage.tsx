import { ArrowRight, KeyRound } from 'lucide-react';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { errorMessage, isStrongPassword, useChangePassword, useCurrentUser, type ChangePasswordInput, type User } from '@/application/auth';
import { useSelfAssessmentSync, useSelfLevels } from '@/application/assessment';
import { MAX_TARGETS, useCareerTargets } from '@/application/profile';
import { PageHeader } from '@/presentation/components/PageHeader';
import { Section } from '@/presentation/components/PageState';
import { FormAlert, PasswordField, PasswordStrength, SubmitButton } from '@/presentation/components/form/FormControls';

const ROLE_LABEL: Record<User['role'], string> = { USER: 'Người dùng', ADMIN: 'Quản trị viên' };

function formatDate(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(value.replace(' ', 'T'));
  return Number.isNaN(date.getTime()) ? null : date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/** Thông tin tài khoản, lối vào hồ sơ, đổi mật khẩu (đã bọc RequireAuth ở router nên luôn có người dùng). */
export function AccountPage() {
  const { data: user } = useCurrentUser();
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
  }, [hash]);

  if (!user) return null;
  const joined = formatDate(user.createdAt);

  return (
    <div className="container page">
      <PageHeader crumbs={[{ label: 'Trang chủ', to: '/' }, { label: 'Tài khoản' }]} title={`Chào ${user.fullName.trim().split(/\s+/).pop()}`}
        description="Thông tin tài khoản và bảo mật. Hồ sơ nghề nghiệp nằm ở trang Hồ sơ của tôi." />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="min-w-0">
          <ProfileSummary />
          <ChangePasswordSection />
        </div>

        <aside className="card card-pad lg:sticky lg:top-[calc(var(--header-h)+24px)]" aria-label="Thông tin tài khoản">
          <p className="t-overline m-0">Tài khoản</p>
          <dl className="m-0 mt-4 grid gap-4 text-[15px]">
            <Info label="Họ và tên" value={user.fullName} />
            <Info label="Tên đăng nhập" value={user.username} />
            <Info label="Email" value={user.email} />
            <Info label="Vai trò" value={ROLE_LABEL[user.role] ?? user.role} />
            {joined && <Info label="Ngày tham gia" value={joined} />}
          </dl>
        </aside>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[13px] text-body">{label}</dt>
      <dd className="m-0 truncate font-semibold text-ink">{value}</dd>
    </div>
  );
}

/** Tóm tắt hồ sơ; chi tiết (nghề mục tiêu, kỹ năng) ở trang /profile. */
function ProfileSummary() {
  const levels = useSelfLevels();
  const { status } = useSelfAssessmentSync();
  const targets = useCareerTargets();
  const loading = status === 'loading' || targets.isPending;
  const skillCount = Object.keys(levels).length;
  const targetCount = targets.data?.length ?? 0;

  return (
    <Section id="ho-so" title="Hồ sơ nghề nghiệp" description="Nghề mục tiêu và mức kỹ năng của bạn, lưu trong tài khoản.">
      <Link to="/profile" className="card card-link card-pad flex items-center justify-between gap-4 no-underline">
        <span className="min-w-0 flex-1">
          {loading ? (
            <span className="skeleton block h-6 w-64 max-w-full rounded-[8px]" aria-label="Đang tải hồ sơ" />
          ) : (
          <strong className="block text-[17px] text-ink">
            <span className="t-num">{skillCount}</span> kỹ năng đã đánh giá · <span className="t-num">{targetCount}</span>/{MAX_TARGETS} nghề mục tiêu
          </strong>
          )}
          <span className="text-[14px] text-body">Xem mức sẵn sàng và bước tiếp theo</span>
        </span>
        <ArrowRight className="h-5 w-5 flex-none text-primary" aria-hidden="true" />
      </Link>
    </Section>
  );
}

type Errors = Partial<Record<keyof ChangePasswordInput, string>>;
const EMPTY: ChangePasswordInput = { currentPassword: '', newPassword: '', confirmPassword: '' };

function ChangePasswordSection() {
  const change = useChangePassword();
  const [form, setForm] = useState<ChangePasswordInput>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const set = (field: keyof ChangePasswordInput) => (e: ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [field]: e.target.value }));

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
    <Section id="doi-mat-khau" title="Đổi mật khẩu" description="Mật khẩu được mã hoá trước khi gửi đi.">
      <form onSubmit={submit} noValidate className="card card-pad grid max-w-[720px] gap-4">
        {change.isError && <FormAlert tone="error">{errorMessage(change.error)}</FormAlert>}
        {change.isSuccess && <FormAlert tone="success">Đổi mật khẩu thành công.</FormAlert>}
        <PasswordField label="Mật khẩu hiện tại" name="currentPassword" autoComplete="current-password" value={form.currentPassword} error={errors.currentPassword} onChange={set('currentPassword')} />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
          <PasswordField label="Mật khẩu mới" name="newPassword" autoComplete="new-password" value={form.newPassword} error={errors.newPassword} onChange={set('newPassword')} />
          <PasswordField label="Nhập lại mật khẩu mới" name="confirmPassword" autoComplete="new-password" value={form.confirmPassword} error={errors.confirmPassword} onChange={set('confirmPassword')} />
        </div>
        {form.newPassword && <PasswordStrength password={form.newPassword} />}
        <div>
          <SubmitButton loading={change.isPending} loadingLabel="Đang lưu…"><KeyRound aria-hidden="true" /> Lưu mật khẩu</SubmitButton>
        </div>
      </form>
    </Section>
  );
}
