import { ChevronDown, KeyRound, LogOut, UserRound } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCurrentUser, useLogout } from '@/application/auth';
import { loginUrl, registerUrl } from '@/presentation/auth-links';

/** Góc phải header: Đăng nhập/Đăng ký cho khách, avatar + menu tài khoản cho người đã đăng nhập. */
export function AccountMenu() {
  const me = useCurrentUser();

  if (me.isPending) {
    return <span className="skeleton h-10 w-10 rounded-full" aria-hidden="true" />;
  }
  if (!me.data) {
    return (
      <div className="flex items-center gap-2">
        <a href={loginUrl()} className="btn btn-secondary max-[479px]:hidden">
          Đăng nhập
        </a>
        <a href={registerUrl()} className="btn btn-primary max-[479px]:hidden">
          Đăng ký
        </a>
        <a href={loginUrl()} className="btn btn-primary min-[480px]:hidden">
          Đăng nhập
        </a>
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
    const onClick = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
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

  const avatar = initials(fullName);

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={open}
        aria-label={`Tài khoản của ${fullName}`} className="account-trigger">
        <span className="avatar" aria-hidden="true">{avatar}</span>
        <ChevronDown className="h-4 w-4 text-body" aria-hidden="true" />
      </button>
      {open && (
        <div role="menu" className="account-menu goat-menu">
          <div className="account-menu__me">
            <span className="avatar" aria-hidden="true">{avatar}</span>
            <span className="grid min-w-0">
              <strong className="truncate text-[15px] font-extrabold text-ink">{fullName}</strong>
              <span className="truncate text-[13px] font-semibold text-body">{email}</span>
            </span>
          </div>
          <div className="account-menu__group">Tài khoản</div>
          <Link to="/account" role="menuitem" onClick={() => setOpen(false)} className="account-menu__item">
            <UserRound aria-hidden="true" /> Thông tin tài khoản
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
