import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';

function mockFetchForApp(healthResponse: object | Error) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const url = typeof input === 'string' ? input : (input as Request).url ?? input.toString();
    if (url.includes('/api/auth/me')) {
      return { ok: false, status: 401, json: async () => ({ message: 'Authentication required' }) } as Response;
    }
    if (url.includes('/api/health')) {
      if (healthResponse instanceof Error) throw healthResponse;
      return { ok: true, json: async () => healthResponse } as Response;
    }
    return { ok: true, json: async () => [] } as Response;
  });
}

describe('App', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('renders storefront hero and displays UP health status from /api/health', async () => {
    mockFetchForApp({
      status: 'UP',
      service: 'test-adm-app-backend',
      database: 'UP',
    });

    render(<App />);

    expect(
      screen.getByRole('heading', { name: /Curated Essentials for Modern Living/i })
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('UP')).toBeInTheDocument();
    });
    expect(screen.getByText(/Service: test-adm-app-backend/i)).toBeInTheDocument();
  });

  it('shows offline error state with retry button when /api/health fails', async () => {
    let healthCalls = 0;
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : (input as Request).url ?? input.toString();
      if (url.includes('/api/auth/me')) {
        return { ok: false, status: 401, json: async () => ({ message: 'Authentication required' }) } as Response;
      }
      if (url.includes('/api/health')) {
        healthCalls += 1;
        if (healthCalls === 1) {
          throw new Error('Network error');
        }
        return {
          ok: true,
          json: async () => ({
            status: 'UP',
            service: 'test-adm-app-backend',
            database: 'UP',
          }),
        } as Response;
      }
      return { ok: true, json: async () => [] } as Response;
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Offline')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Retry Connection/i }));

    await waitFor(() => {
      expect(screen.getByText('UP')).toBeInTheDocument();
    });
    expect(healthCalls).toBe(2);
  });

  it('toggles between light and dark theme', async () => {
    mockFetchForApp({ status: 'UP', service: 'test-adm-app-backend' });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('UP')).toBeInTheDocument();
    });

    const toggleBtn = screen.getByRole('button', { name: /Switch to dark mode/i });
    fireEvent.click(toggleBtn);

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(window.localStorage.getItem('theme')).toBe('dark');
  });
});
