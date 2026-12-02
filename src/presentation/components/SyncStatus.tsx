import { CloudCheck, CloudOff, HardDrive, RotateCcw } from 'lucide-react';
import { useSelfAssessmentSync, type AssessmentSyncStatus } from '@/application/assessment';
import { Badge } from '@/presentation/components/Badge';
import { loginUrl } from '@/presentation/auth-links';

const LABEL: Record<AssessmentSyncStatus, string> = {
  browser: 'Lưu trên trình duyệt này',
  loading: 'Đang tải hồ sơ…',
  saving: 'Đang lưu…',
  saved: 'Đã lưu vào tài khoản',
  error: 'Chưa lưu được',
};

/** Nhãn nhỏ: tự đánh giá đang nằm ở đâu (trình duyệt hay tài khoản) và đã lưu xong chưa. */
export function SyncBadge() {
  const { status } = useSelfAssessmentSync();
  const icon =
    status === 'browser' ? <HardDrive aria-hidden="true" />
      : status === 'error' ? <CloudOff aria-hidden="true" />
        : status === 'saved' ? <CloudCheck aria-hidden="true" />
          : <span className="spinner h-3 w-3 border-2" aria-hidden="true" />;
  const tone = status === 'saved' ? 'success' : status === 'error' ? 'danger' : 'neutral';
  return (
    <span role="status" aria-live="polite">
      <Badge tone={tone} icon={icon}>{LABEL[status]}</Badge>
    </span>
  );
}

/** Thẻ giải thích nơi lưu; khách được mời đăng nhập, lỗi có nút tải lại. */
export function SyncCard() {
  const { status, retry } = useSelfAssessmentSync();

  if (status === 'browser') {
    return (
      <div className="card card-pad">
        <p className="m-0 flex items-center gap-2 font-semibold text-ink"><HardDrive className="h-[18px] w-[18px] text-body" aria-hidden="true" /> Đang lưu trên trình duyệt này</p>
        <p className="mt-2 mb-0 text-[14px] text-body">
          Chỉ máy này thấy, xoá dữ liệu trình duyệt là mất. Đăng nhập để lưu vào tài khoản: các mức trên máy được gộp vào, cùng
          một kỹ năng thì giữ mức bạn chọn gần nhất.
        </p>
        <a href={loginUrl()} className="btn btn-primary btn-block mt-4">Đăng nhập để lưu hồ sơ</a>
      </div>
    );
  }
  if (status === 'error') {
    return (
      <div className="card card-pad" role="alert">
        <p className="m-0 flex items-center gap-2 font-semibold text-danger"><CloudOff className="h-[18px] w-[18px]" aria-hidden="true" /> Chưa lưu được thay đổi gần nhất</p>
        <p className="mt-2 mb-0 text-[14px] text-body">Mức của kỹ năng đó đã được trả về như cũ. Kiểm tra kết nối rồi tải lại hồ sơ.</p>
        <button type="button" className="btn btn-secondary btn-block mt-4" onClick={retry}><RotateCcw aria-hidden="true" /> Tải lại hồ sơ</button>
      </div>
    );
  }
  return (
    <div className="card card-pad">
      <p className="m-0 flex items-center gap-2 font-semibold text-ink"><CloudCheck className="h-[18px] w-[18px] text-primary" aria-hidden="true" /> Hồ sơ lưu trong tài khoản</p>
      <p className="mt-2 mb-0 text-[14px] text-body">Đăng nhập trên máy khác vẫn thấy đủ. Mỗi thay đổi được lưu ngay khi bạn chọn.</p>
    </div>
  );
}
