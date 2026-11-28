import { Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useCurrentUser } from '@/application/auth';
import { Logo } from '@/presentation/components/Logo';
import { AccountMenu } from '@/presentation/layout/AccountMenu';
import { loginUrl, registerUrl } from '@/presentation/auth-links';
import { hideBootSplash } from '@/presentation/motion/boot-splash';
import { CompassCursor } from '@/presentation/motion/CompassCursor';
import { ParticleBackdrop } from '@/presentation/motion/ParticleBackdrop';
import { resetScroll, useGoatMotion } from '@/presentation/motion/goat-motion';
import { ThemeToggle } from '@/presentation/theme/ThemeToggle';
import './layout.css';

const NAV = [
  { to: '/', label: 'Trang chủ', end: true },
  { to: '/job-families', label: 'Lĩnh vực', end: false },
  { to: '/skills', label: 'Kỹ năng', end: false },
];

export function AppLayout() {
  const { pathname } = useLocation();
  const main = useRef<HTMLElement>(null);
  useGoatMotion(main);

  useEffect(() => {
    resetScroll();
  }, [pathname]);

  useEffect(() => {
    hideBootSplash();
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="skip-link">
        Bỏ qua tới nội dung
      </a>
      <SiteHeader />
      {/* Khung trang tạo lại theo pathname để chạy hiệu ứng vào trang; đổi query (lọc, tìm) không chạy lại. */}
      <main id="main" ref={main} className="flex-1 pt-[var(--header-h)]">
        <div key={pathname} className="goat-page">
          <Outlet />
        </div>
      </main>
      <SiteFooter />
      <CompassCursor />
    </div>
  );
}

function SiteHeader() {
  const [drawer, setDrawer] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setDrawer(false), [pathname]);

  useEffect(() => {
    if (!drawer) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setDrawer(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawer]);

  return (
    <header className="site-header">
      <div className="page-container site-header__inner">
        <div className="flex min-w-0 items-center gap-2">
          <button type="button" className="icon-btn menu-toggle" aria-label="Mở menu" aria-expanded={drawer} onClick={() => setDrawer(true)}>
            <Menu aria-hidden="true" />
          </button>
          <Link to="/" className="site-header__logo" aria-label="GoatCompass – trang chủ">
            <Logo />
          </Link>
        </div>

        <nav aria-label="Chính" className="site-nav">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className="site-nav__link t-nav">
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="site-header__actions">
          <ThemeToggle />
          <AccountMenu />
        </div>
      </div>

      {/* Ngăn kéo render thẳng vào body: backdrop-filter của header tạo khung chứa cho position: fixed. */}
      {drawer &&
        createPortal(
          <>
            <div className="drawer-backdrop goat-backdrop" onClick={() => setDrawer(false)} aria-hidden="true" />
            <nav className="drawer" aria-label="Menu">
              <div className="drawer__head">
                <Logo />
                <button type="button" className="icon-btn" aria-label="Đóng menu" onClick={() => setDrawer(false)}>
                  <X aria-hidden="true" />
                </button>
              </div>
              {NAV.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end} className="drawer__link">
                  {item.label}
                </NavLink>
              ))}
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
      <ParticleBackdrop variant="wave" className="site-footer__fx" />
      <div className="page-container">
        <div className="site-footer__grid">
          <section className="site-footer__brand" aria-label="GoatCompass">
            <Link to="/" className="inline-flex no-underline" aria-label="Về trang chủ GoatCompass">
              <Logo />
            </Link>
            <p className="mt-4 mb-0 max-w-sm text-[14px] text-body">
              Trợ lý nghề nghiệp cho mọi ngành: biết mình thiếu kỹ năng gì, học gì trước, và nghề nào cần giấy phép hành nghề.
            </p>
          </section>
          <nav aria-label="Khám phá">
            <h2>Khám phá</h2>
            <ul>
              <li><Link to="/">Trang chủ</Link></li>
              <li><Link to="/job-families">Lĩnh vực nghề nghiệp</Link></li>
              <li><Link to="/skills">Tra cứu kỹ năng</Link></li>
            </ul>
          </nav>
          <nav aria-label="Tài khoản">
            <h2>Tài khoản</h2>
            <ul>
              {me.data ? (
                <li><Link to="/account">Tài khoản của bạn</Link></li>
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
          <span>© {new Date().getFullYear()} GoatCompass · Trợ lý nghề nghiệp AI</span>
          <span>Mức độ và thời gian học là ước tính cho người học bán thời gian.</span>
        </div>
      </div>
    </footer>
  );
}
