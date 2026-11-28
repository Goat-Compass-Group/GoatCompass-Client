import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Logo } from '@/presentation/components/Logo';
import { AccountMenu } from '@/presentation/layout/AccountMenu';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? 'bg-primary-light text-primary-strong' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`;

export function AppLayout() {
  const { pathname } = useLocation();
  // Thân hàm phải trong ngoặc nhọn: Chrome mới trả Promise từ scrollTo, React sẽ tưởng đó là hàm dọn dẹp
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">
        Bỏ qua tới nội dung
      </a>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link to="/" aria-label="GoatCompass – trang chủ">
            <Logo />
          </Link>
          <div className="flex items-center gap-2 sm:gap-4">
            <nav aria-label="Chính" className="flex items-center gap-1">
              <NavLink to="/" end className={navClass}>
                Lĩnh vực
              </NavLink>
              <NavLink to="/skills" className={navClass}>
                Kỹ năng
              </NavLink>
            </nav>
            <AccountMenu />
          </div>
        </div>
      </header>

      <main id="main" className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} GoatCompass · Trợ lý nghề nghiệp AI</span>
          <span>Mức độ, thời gian học là ước tính cho người học bán thời gian.</span>
        </div>
      </footer>
    </div>
  );
}
