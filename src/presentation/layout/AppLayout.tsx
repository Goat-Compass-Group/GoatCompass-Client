import { Menu, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useCurrentUser } from '@/application/auth';
import { CommandPaletteProvider, useCommandPalette } from '@/presentation/components/CommandPalette';
import { Logo } from '@/presentation/components/Logo';
import { AccountMenu } from '@/presentation/layout/AccountMenu';
import { loginUrl, registerUrl } from '@/presentation/auth-links';
import { ThemeToggle } from '@/presentation/theme/ThemeToggle';
import './layout.css';

const NAV = [
  { to: '/job-families', label: 'Khám phá nghề' },
  { to: '/skills', label: 'Kỹ năng' },
];

export function AppLayout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <CommandPaletteProvider>
      <div className="flex min-h-screen flex-col">
        <a href="#main" className="skip-link">Bỏ qua tới nội dung</a>
        <SiteHeader />
        {/* Khung trang tạo lại theo pathname để chạy hiệu ứng vào trang; đổi query (lọc, tìm) không chạy lại. */}
        <main id="main" className="flex-1">
          <div key={pathname} className="c-page">
            <Outlet />
          </div>
        </main>
        <SiteFooter />
      </div>
    </CommandPaletteProvider>
  );
}

function SiteHeader() {
  const [drawer, setDrawer] = useState(false);
  const { pathname } = useLocation();
  const palette = useCommandPalette();
  const mac = /Mac|iPhone|iPad/.test(navigator.platform);

  useEffect(() => setDrawer(false), [pathname]);

  useEffect(() => {
    if (!drawer) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setDrawer(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawer]);

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <button type="button" className="icon-btn menu-toggle" aria-label="Mở menu" aria-expanded={drawer} onClick={() => setDrawer(true)}>
          <Menu aria-hidden="true" />
        </button>
        <Link to="/" className="mr-4 inline-flex no-underline" aria-label="GoatCompass – trang chủ">
          <Logo />
        </Link>
        <nav aria-label="Chính" className="site-nav">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} className="site-nav__link">{item.label}</NavLink>
          ))}
          <span className="site-nav__link cursor-default text-body hover:bg-transparent hover:text-body" aria-disabled="true">
            Lộ trình<span className="site-nav__soon">Sắp có</span>
          </span>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <button type="button" className="search-trigger" onClick={() => palette.open()} aria-label="Tìm nhanh nghề, kỹ năng">
            <Search aria-hidden="true" />
            <span>Tìm nghề, kỹ năng…</span>
            <span className="kbd">{mac ? '⌘' : 'Ctrl'}</span>
            <span className="kbd">K</span>
          </button>
          <button type="button" className="icon-btn search-icon" onClick={() => palette.open()} aria-label="Tìm nhanh nghề, kỹ năng">
            <Search aria-hidden="true" />
          </button>
          <ThemeToggle />
          <AccountMenu />
        </div>
      </div>

      {/* Ngăn kéo render vào body: backdrop-filter của header tạo khung chứa cho position: fixed. */}
      {drawer &&
        createPortal(
          <>
            <div className="drawer-backdrop c-backdrop" onClick={() => setDrawer(false)} aria-hidden="true" />
            <nav className="drawer" aria-label="Menu">
              <div className="mb-3 flex items-center justify-between">
                <Logo />
                <button type="button" className="icon-btn" aria-label="Đóng menu" onClick={() => setDrawer(false)}>
                  <X aria-hidden="true" />
                </button>
              </div>
              <NavLink to="/" end className="drawer__link">Trang chủ</NavLink>
              {NAV.map((item) => (
                <NavLink key={item.to} to={item.to} className="drawer__link">{item.label}</NavLink>
              ))}
              <NavLink to="/account" className="drawer__link">Hồ sơ kỹ năng</NavLink>
            </nav>
          </>,
          document.body,
        )}
    </header>
  );
}

function SiteFooter() {
  const me = useCurrentUser();
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__grid">
          <section className="site-footer__brand" aria-label="GoatCompass">
            <Logo />
            <p className="mt-4 mb-0 max-w-md text-[15px] text-body">
              Trợ lý nghề nghiệp cho mọi ngành: biết nghề cần gì, mình đang ở đâu, và học gì trước. Mọi kỹ năng lấy từ từ điển
              đã chuẩn hoá, không bịa.
            </p>
          </section>
          <nav aria-label="Khám phá">
            <h2>Khám phá</h2>
            <ul>
              <li><Link to="/job-families">Nghề theo lĩnh vực</Link></li>
              <li><Link to="/skills">Từ điển kỹ năng</Link></li>
              <li><Link to="/account">Hồ sơ kỹ năng của bạn</Link></li>
            </ul>
          </nav>
          <nav aria-label="Tài khoản">
            <h2>Tài khoản</h2>
            <ul>
              {me.data ? (
                <li><Link to="/account">Tài khoản</Link></li>
              ) : (
                <>
                  <li><a href={loginUrl()}>Đăng nhập</a></li>
                  <li><a href={registerUrl()}>Tạo tài khoản</a></li>
                </>
              )}
            </ul>
          </nav>
        </div>
        <div className="site-footer__bottom">
          <span>© {new Date().getFullYear()} GoatCompass</span>
          <span>Mức độ và thời gian học là ước tính cho người học bán thời gian.</span>
        </div>
      </div>
    </footer>
  );
}
