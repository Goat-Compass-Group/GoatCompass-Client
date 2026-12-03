import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '@/presentation/layout/AppLayout';
import { HomePage } from '@/presentation/pages/HomePage';
import { JobFamiliesPage } from '@/presentation/pages/JobFamiliesPage';
import { JobFamilyPage } from '@/presentation/pages/JobFamilyPage';
import { OccupationPage } from '@/presentation/pages/OccupationPage';
import { SkillsPage } from '@/presentation/pages/SkillsPage';
import { SkillPage } from '@/presentation/pages/SkillPage';
import { NotFoundPage } from '@/presentation/pages/NotFoundPage';
import { AccountPage } from '@/presentation/pages/AccountPage';
import { ProfilePage } from '@/presentation/pages/ProfilePage';
import { AnalysisPage } from '@/presentation/pages/AnalysisPage';
import { RequireAuth } from '@/presentation/components/RequireAuth';

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/job-families', element: <JobFamiliesPage /> },
      { path: '/job-families/:code', element: <JobFamilyPage /> },
      { path: '/occupations/:code', element: <OccupationPage /> },
      { path: '/skills', element: <SkillsPage /> },
      { path: '/skills/:code', element: <SkillPage /> },
      { path: '/analysis', element: <AnalysisPage /> },
      { path: '/profile', element: <ProfilePage /> },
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
