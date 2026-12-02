import { Check, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import { errorMessage } from '@/application/auth';
import { MAX_TARGETS, addTarget, removeTarget, useCareerTargets, useSetCareerTargets } from '@/application/profile';
import { loginUrl } from '@/presentation/auth-links';

/** Đặt / bỏ một nghề khỏi danh sách nghề mục tiêu. Khách được mời đăng nhập (mục tiêu lưu trên tài khoản). */
export function TargetToggle({ occupationCode }: { occupationCode: string }) {
  const targets = useCareerTargets();
  const save = useSetCareerTargets();

  if (targets.isGuest) {
    return (
      <a href={loginUrl()} className="btn btn-secondary btn-block">
        <Target aria-hidden="true" /> Đăng nhập để đặt làm mục tiêu
      </a>
    );
  }
  if (targets.isSessionPending || targets.isPending) {
    return <span className="skeleton block h-11 w-full rounded-[12px]" aria-hidden="true" />;
  }
  if (targets.isError) {
    return (
      <p className="m-0 text-[13px] text-body">
        Chưa tải được nghề mục tiêu.{' '}
        <button type="button" className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-primary" onClick={() => targets.refetch()}>
          Thử lại
        </button>
      </p>
    );
  }

  const codes = targets.data ?? [];
  const position = codes.indexOf(occupationCode);
  const active = position >= 0;
  const full = !active && codes.length >= MAX_TARGETS;

  return (
    <div className="grid gap-2">
      <button
        type="button"
        aria-pressed={active}
        disabled={full || save.isPending}
        className={`btn btn-block ${active ? 'btn-secondary' : 'btn-primary'} disabled:cursor-not-allowed disabled:opacity-60`}
        onClick={() => save.mutate(active ? removeTarget(codes, occupationCode) : addTarget(codes, occupationCode))}
      >
        {active ? <Check aria-hidden="true" /> : <Target aria-hidden="true" />}
        {active ? 'Đang là nghề mục tiêu' : 'Đặt làm nghề mục tiêu'}
      </button>
      {active && (
        <p className="m-0 text-[13px] text-body">
          {position === 0 ? 'Mục tiêu chính của bạn' : `Mục tiêu thứ ${position + 1}`}. Bấm lần nữa để bỏ ·{' '}
          <Link to="/profile#nghe-muc-tieu" className="font-semibold text-primary">Xem hồ sơ</Link>
        </p>
      )}
      {full && (
        <p className="m-0 text-[13px] text-body">
          Bạn đã chọn đủ {MAX_TARGETS} nghề.{' '}
          <Link to="/profile#nghe-muc-tieu" className="font-semibold text-primary">Bỏ bớt ở Hồ sơ</Link>
        </p>
      )}
      {save.isError && <p role="alert" className="m-0 text-[13px] text-danger">{errorMessage(save.error)}</p>}
    </div>
  );
}
