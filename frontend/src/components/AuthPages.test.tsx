import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthFormPage, ProfilePage } from './AuthPages';
import type { AuthUser } from '../types/auth';

afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
});

describe('Customer Auth & Profile (T-fegr-auth)', () => {
  it('Criterion 1: creates account on signup and invokes onSuccess', async () => {
    const mockUser: AuthUser = {
      id: 1,
      email: 'alex@example.com',
      fullName: 'Alex Morgan',
      role: 'CUSTOMER',
    };

    const fetchMock = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => mockUser,
    });
    vi.stubGlobal('fetch', fetchMock);

    const onSuccess = vi.fn();
    render(
      <AuthFormPage
        mode="signup"
        onSuccess={onSuccess}
        onSwitchMode={vi.fn()}
        onBackToShop={vi.fn()}
      />
    );

    fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: 'Alex Morgan' } });
    fireEvent.change(screen.getByLabelText(/Email address/i), {
      target: { value: 'alex@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), { target: { value: 'password123' } });

    fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalledWith(mockUser);
    });
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/auth/signup',
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
      })
    );
  });

  it('Criterion 2: signs in with valid credentials and shows error on invalid credentials', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Invalid email or password' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          id: 1,
          email: 'alex@example.com',
          fullName: 'Alex Morgan',
          role: 'CUSTOMER',
        }),
      });
    vi.stubGlobal('fetch', fetchMock);

    const onSuccess = vi.fn();
    render(
      <AuthFormPage
        mode="login"
        onSuccess={onSuccess}
        onSwitchMode={vi.fn()}
        onBackToShop={vi.fn()}
      />
    );

    fireEvent.change(screen.getByLabelText(/Email address/i), {
      target: { value: 'alex@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), { target: { value: 'wrongpass' } });
    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Invalid email or password');
    });

    fireEvent.change(screen.getByLabelText(/Password/i), { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalledWith(
        expect.objectContaining({ fullName: 'Alex Morgan', email: 'alex@example.com' })
      );
    });
  });

  it('Criterion 3: displays profile details, updates profile, and logs out', async () => {
    const user: AuthUser = {
      id: 1,
      email: 'alex@example.com',
      fullName: 'Alex Morgan',
      role: 'CUSTOMER',
    };
    const updatedUser: AuthUser = {
      ...user,
      fullName: 'Alex Mercer',
    };

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => updatedUser,
      })
      .mockResolvedValueOnce({
        ok: true,
      });
    vi.stubGlobal('fetch', fetchMock);

    const onUserUpdated = vi.fn();
    const onLoggedOut = vi.fn();
    render(
      <ProfilePage
        user={user}
        onUserUpdated={onUserUpdated}
        onLoggedOut={onLoggedOut}
        onNavigateAuth={vi.fn()}
        onBackToShop={vi.fn()}
      />
    );

    expect(screen.getByLabelText(/Full name/i)).toHaveValue('Alex Morgan');
    expect(screen.getByLabelText(/Email address/i)).toHaveValue('alex@example.com');

    fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: 'Alex Mercer' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Changes/i }));

    await waitFor(() => {
      expect(onUserUpdated).toHaveBeenCalledWith(updatedUser);
      expect(screen.getByRole('status')).toHaveTextContent(/Profile updated successfully/i);
    });

    fireEvent.click(screen.getByRole('button', { name: /Log Out/i }));
    await waitFor(() => {
      expect(onLoggedOut).toHaveBeenCalledTimes(1);
    });
  });
});
