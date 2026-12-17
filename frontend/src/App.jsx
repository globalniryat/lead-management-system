import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import AppLayout from './components/AppLayout';
import FullPageLoader from './components/FullPageLoader';
import ProtectedRoute from './auth/ProtectedRoute';
import { ROLES, ROUTES } from './utils/constants';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Landing = lazy(() => import('./pages/Landing'));
const Import = lazy(() => import('./pages/Import'));
const LeadDetail = lazy(() => import('./pages/LeadDetail'));
const LeadForm = lazy(() => import('./pages/LeadForm'));
const Leads = lazy(() => import('./pages/Leads'));
const Login = lazy(() => import('./pages/Login'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Statuses = lazy(() => import('./pages/Statuses'));
const Users = lazy(() => import('./pages/Users'));

export default function App() {
  return (
    <Suspense fallback={<FullPageLoader />}>
      <Routes>
        <Route path={ROUTES.home} element={<Landing />} />
        <Route path={ROUTES.login} element={<Login />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path={ROUTES.dashboard} element={<Dashboard />} />
            <Route path={ROUTES.leads} element={<Leads />} />
            <Route path={ROUTES.leadNew} element={<LeadForm />} />
            <Route path={ROUTES.leadView} element={<LeadDetail />} />
            <Route path={ROUTES.leadEdit} element={<LeadForm />} />
            <Route element={<ProtectedRoute roles={[ROLES.ADMIN]} />}>
              <Route path={ROUTES.import} element={<Import />} />
              <Route path={ROUTES.users} element={<Users />} />
              <Route path={ROUTES.statuses} element={<Statuses />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
