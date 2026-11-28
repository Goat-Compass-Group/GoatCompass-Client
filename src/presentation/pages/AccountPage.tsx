import { KeyRound, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { errorMessage, isStrongPassword, useChangePassword, useCurrentUser, type ChangePasswordInput, type User } from '@/application/auth';
import { useClearSelfLevels, useSelfLevels, useSetSelfLevel } from '@/application/assessment';
import { useSkillSearch } from '@/application/taxonomy';
import { SelfLevelPicker } from '@/presentation/components/Level';
import { PageHeader } from '@/presentation/components/PageHeader';
import { EmptyState, Section } from '@/presentation/components/PageState';
import { FormAlert, PasswordField, PasswordStrength, SubmitButton } from '@/presentation/components/form/FormControls';
import { SELF_LEVEL_LABEL } from '@/presentation/labels';

const ROLE_LABEL: Record<User['role'], string> = { USER: 'Người dùng', ADMIN: 'Quản trị viên' };

function formatDate(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(value.replace(' ', 'T'));
  return Number.isNaN(date.getTime()) ? null : date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/** Tài khoản + hồ sơ kỹ năng tự đánh giá (đã bọc RequireAuth ở router nên luôn có người dùng). */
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
        description="Hồ sơ kỹ năng bạn đã tự đánh giá và thông tin tài khoản." />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="min-w-0">
          <SkillProfile />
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

function SkillProfile() {
  const levels = useSelfLevels();
  const setLevel = useSetSelfLevel();
  const clear = useClearSelfLevels();
  const skills = useSkillSearch('');
  const [confirming, setConfirming] = useState(false);

  const rows = useMemo(() => {
    const names = new Map((skills.data ?? []).map((s) => [s.code, s.nameVi]));
    return Object.entries(levels)
      .map(([code, level]) => ({ code, level, name: names.get(code) ?? code }))
      .sort((a, b) => b.level - a.level || a.name.localeCompare(b.name, 'vi'));
  }, [levels, skills.data]);

  return (
    <Section
      id="ho-so-ky-nang"
      title="Hồ sơ kỹ năng"
      count={rows.length}
      description="Lưu trên trình duyệt này. Khi lộ trình ra mắt, hồ sơ sẽ đồng bộ vào tài khoản."
      action={
        rows.length > 0 &&
        (confirming ? (
          <span className="flex items-center gap-2">
            <span className="text-[14px] text-body">Xoá toàn bộ đánh giá?</span>
            <button type="button" className="btn btn-secondary" onClick={() => setConfirming(false)}>Huỷ</button>
            <button type="button" className="btn bg-danger text-white" onClick={() => { clear(); setConfirming(false); }}>Xoá</button>
          </span>
        ) : (
          <button type="button" className="btn btn-ghost text-danger hover:bg-danger-soft" onClick={() => setConfirming(true)}>
            <Trash2 aria-hidden="true" /> Xoá đánh giá
          </button>
        ))
      }
    >
      {rows.length === 0 ? (
        <EmptyState title="Bạn chưa tự đánh giá kỹ năng nào" action={<Link to="/job-families" className="btn btn-primary">Chọn một nghề để bắt đầu</Link>}>
          Mở một nghề, chọn mức của bạn ở từng kỹ năng; mọi đánh giá sẽ gom về đây.
        </EmptyState>
      ) : (
        <ul className="card c-stagger m-0 list-none overflow-hidden p-0">
          {rows.map((r) => (
            <li key={r.code} className="flex min-h-[64px] flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3 last:border-b-0">
              <span className="min-w-0">
                <Link to={`/skills/${r.code}`} className="block truncate text-[16px] font-semibold text-ink no-underline hover:text-primary">{r.name}</Link>
                <span className="text-[13px] text-body">{SELF_LEVEL_LABEL[r.level]}</span>
              </span>
              <SelfLevelPicker value={r.level} label={`Mức của bạn: ${r.name}`} onChange={(l) => setLevel(r.code, l)} />
            </li>
          ))}
        </ul>
      )}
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
