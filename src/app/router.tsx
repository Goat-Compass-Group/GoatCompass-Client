import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '@/presentation/layout/AppLayout';
import { JobFamiliesPage } from '@/presentation/pages/JobFamiliesPage';
import { JobFamilyPage } from '@/presentation/pages/JobFamilyPage';
import { OccupationPage } from '@/presentation/pages/OccupationPage';
import { SkillsPage } from '@/presentation/pages/SkillsPage';
import { SkillPage } from '@/presentation/pages/SkillPage';
import { NotFoundPage } from '@/presentation/pages/NotFoundPage';
import { AccountPage } from '@/presentation/pages/AccountPage';
import { RequireAuth } from '@/presentation/components/RequireAuth';

/** Trang chủ (landing) kéo theo GSAP: tải riêng để các trang khác không phải tải GSAP. */
const HomePage = lazy(() => import('@/presentation/pages/home/HomePage').then((m) => ({ default: m.HomePage })));

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      {
        path: '/',
        element: (
          <Suspense fallback={<div className="min-h-[clamp(620px,calc(100svh-64px),880px)] bg-sports-navy" />}>
            <HomePage />
          </Suspense>
        ),
      },
      { path: '/job-families', element: <JobFamiliesPage /> },
      { path: '/job-families/:code', element: <JobFamilyPage /> },
      { path: '/occupations/:code', element: <OccupationPage /> },
      { path: '/skills', element: <SkillsPage /> },
      { path: '/skills/:code', element: <SkillPage /> },
      {
        path: '/account',
        element: (
          <RequireAuth>
            <AccountPage />
          </RequireAuth>
        ),
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
