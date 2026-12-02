import { ChartNoAxesColumn, KeyRound, LogOut, UserRound } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCurrentUser, useLogout } from '@/application/auth';
import { loginUrl, registerUrl } from '@/presentation/auth-links';

/** Đăng nhập / Bắt đầu cho khách; avatar + menu cho người đã đăng nhập. */
export function AccountMenu() {
  const me = useCurrentUser();

  if (me.isPending) return <span className="skeleton h-9 w-9 rounded-full" aria-hidden="true" />;
  if (!me.data) {
    return (
      <div className="flex items-center gap-2">
        <a href={loginUrl()} className="btn btn-ghost max-[479px]:hidden">Đăng nhập</a>
        <a href={registerUrl()} className="btn btn-primary">Bắt đầu</a>
      </div>
    );
  }
  return <UserDropdown fullName={me.data.fullName} email={me.data.email} />;
}

function initials(fullName: string): string {
  const words = fullName.trim().split(/\s+/).filter(Boolean);
  const picked = words.length > 1 ? [words[words.length - 2], words[words.length - 1]] : words;
  return picked.map((w) => w.charAt(0).toUpperCase()).join('') || '?';
}

function UserDropdown({ fullName, email }: { fullName: string; email: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const logout = useLogout();
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    const onClick = (event: MouseEvent) => ref.current && !ref.current.contains(event.target as Node) && setOpen(false);
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const signOut = () => {
    setOpen(false);
    logout.mutate(undefined, { onSettled: () => navigate('/') });
  };

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={open}
        aria-label={`Tài khoản của ${fullName}`} className="grid h-11 w-11 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0">
        <span className="avatar" aria-hidden="true">{initials(fullName)}</span>
      </button>
      {open && (
        <div role="menu" className="account-menu c-pop">
          <div className="mb-1 border-b border-line px-3 pt-2 pb-3">
            <p className="m-0 truncate text-[15px] font-bold text-ink">{fullName}</p>
            <p className="m-0 truncate text-[13px] text-body">{email}</p>
          </div>
          <Link to="/profile" role="menuitem" onClick={() => setOpen(false)} className="account-menu__item">
            <ChartNoAxesColumn aria-hidden="true" /> Hồ sơ của tôi
          </Link>
          <Link to="/account" role="menuitem" onClick={() => setOpen(false)} className="account-menu__item">
            <UserRound aria-hidden="true" /> Tài khoản
          </Link>
          <Link to="/account#doi-mat-khau" role="menuitem" onClick={() => setOpen(false)} className="account-menu__item">
            <KeyRound aria-hidden="true" /> Đổi mật khẩu
          </Link>
          <button type="button" role="menuitem" onClick={signOut} disabled={logout.isPending} className="account-menu__item is-danger">
            <LogOut aria-hidden="true" /> Đăng xuất
          </button>
        </div>
      )}
    </div>
  );
}
