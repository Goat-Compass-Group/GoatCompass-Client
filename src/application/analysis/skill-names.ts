/**
 * Tên của kỹ năng chưa kiểm duyệt (tự thêm từ JD) mà người dùng đã gặp. Các kỹ năng này chưa có trong từ điển công
 * khai, nên trang hồ sơ dùng tên nhớ ở đây thay vì hiện mã.
 */
const KEY = 'goatcompass.candidateSkillNames';
const MAX_ENTRIES = 300;

export function rememberCandidateSkillNames(skills: readonly { code: string; nameVi: string; candidate: boolean }[]): void {
  const fresh = skills.filter((s) => s.candidate);
  if (fresh.length === 0) return;
  try {
    const merged = { ...candidateSkillNames(), ...Object.fromEntries(fresh.map((s) => [s.code, s.nameVi])) };
    const entries = Object.entries(merged).slice(-MAX_ENTRIES);
    localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    /* localStorage bị chặn: chỉ mất tên hiển thị */
  }
}

export function candidateSkillNames(): Record<string, string> {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}
