import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import { LoginPage } from '../pages/LoginPage';
import { ProtectedRoute, AdminRoute } from '../components/RouteGuards';

describe('Auth UI & Route Guards', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('redirects unauthenticated users from ProtectedRoute to /login', () => {
    render(
      <AuthProvider>
        <ToastProvider>
          <MemoryRouter initialEntries={['/']}>
            <Routes>
              <Route path="/login" element={<div>Login Screen</div>} />
              <Route element={<ProtectedRoute />}>
                <Route path="/" element={<div>Dashboard</div>} />
              </Route>
            </Routes>
          </MemoryRouter>
        </ToastProvider>
      </AuthProvider>
    );

    expect(screen.getByText('Login Screen')).toBeInTheDocument();
  });

  it('redirects non-admin users from AdminRoute to /', () => {
    localStorage.setItem('auth_token', 'tok');
    localStorage.setItem(
      'auth_user',
      JSON.stringify({ id: '1', name: 'Bob', email: 'bob@test.com', role: 'USER' })
    );

    render(
      <AuthProvider>
        <ToastProvider>
          <MemoryRouter initialEntries={['/admin']}>
            <Routes>
              <Route path="/" element={<div>Dashboard</div>} />
              <Route element={<AdminRoute />}>
                <Route path="/admin" element={<div>Admin Panel</div>} />
              </Route>
            </Routes>
          </MemoryRouter>
        </ToastProvider>
      </AuthProvider>
    );

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });

  it('shows validation errors on empty login submit', async () => {
    const user = userEvent.setup();
    render(
      <AuthProvider>
        <ToastProvider>
          <MemoryRouter>
            <LoginPage />
          </MemoryRouter>
        </ToastProvider>
      </AuthProvider>
    );

    await user.click(screen.getByRole('button', { name: /sign in/i }));
    expect(await screen.findByText(/enter a valid email address/i)).toBeInTheDocument();
    expect(await screen.findByText(/password is required/i)).toBeInTheDocument();
  });
});
