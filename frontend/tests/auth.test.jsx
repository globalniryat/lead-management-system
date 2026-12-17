import { describe, expect, it } from 'vitest';
import { Route, Routes } from 'react-router-dom';
import { screen } from '@testing-library/react';
import { canModifyLead } from '../src/auth/permissions';
import ProtectedRoute from '../src/auth/ProtectedRoute';
import RoleGate from '../src/auth/RoleGate';
import { admin, regularUser, renderWithProviders } from './renderWithProviders';

describe('canModifyLead', () => {
  it('lets admins modify any lead', () => {
    expect(canModifyLead(admin, { created_by: 99 })).toBe(true);
  });

  it('lets a user modify only their own leads', () => {
    expect(canModifyLead(regularUser, { created_by: 2 })).toBe(true);
    expect(canModifyLead(regularUser, { created_by: 1 })).toBe(false);
  });

  it('compares ids regardless of string or number type', () => {
    expect(canModifyLead(regularUser, { created_by: '2' })).toBe(true);
  });

  it('denies when there is no user or lead', () => {
    expect(canModifyLead(null, { created_by: 1 })).toBe(false);
    expect(canModifyLead(admin, null)).toBe(false);
  });
});

describe('RoleGate', () => {
  it('renders children for an allowed role', () => {
    renderWithProviders(<RoleGate roles={['admin']}>Secret</RoleGate>, { user: admin });
    expect(screen.getByText('Secret')).toBeInTheDocument();
  });

  it('renders the fallback for other roles', () => {
    renderWithProviders(
      <RoleGate roles={['admin']} fallback="Nope">
        Secret
      </RoleGate>,
      { user: regularUser },
    );
    expect(screen.queryByText('Secret')).not.toBeInTheDocument();
    expect(screen.getByText('Nope')).toBeInTheDocument();
  });
});

describe('ProtectedRoute', () => {
  const tree = (
    <Routes>
      <Route path="/login" element={<div>Login page</div>} />
      <Route path="/dashboard" element={<div>Home</div>} />
      <Route element={<ProtectedRoute />}>
        <Route path="/private" element={<div>Private page</div>} />
      </Route>
      <Route element={<ProtectedRoute roles={['admin']} />}>
        <Route path="/admin" element={<div>Admin page</div>} />
      </Route>
    </Routes>
  );

  it('redirects anonymous visitors to the login page', () => {
    renderWithProviders(tree, { route: '/private' });
    expect(screen.getByText('Login page')).toBeInTheDocument();
  });

  it('shows a loader while the session is restored', () => {
    renderWithProviders(tree, { route: '/private', loading: true });
    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument();
  });

  it('renders the page for a signed-in user', () => {
    renderWithProviders(tree, { route: '/private', user: regularUser });
    expect(screen.getByText('Private page')).toBeInTheDocument();
  });

  it('sends non-admins away from admin routes', () => {
    renderWithProviders(tree, { route: '/admin', user: regularUser });
    expect(screen.queryByText('Admin page')).not.toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
  });

  it('lets admins into admin routes', () => {
    renderWithProviders(tree, { route: '/admin', user: admin });
    expect(screen.getByText('Admin page')).toBeInTheDocument();
  });
});
