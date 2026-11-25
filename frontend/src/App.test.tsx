import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';

describe('App', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('renders storefront hero and displays UP health status from /api/health', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        status: 'UP',
        service: 'test-adm-app-backend',
        database: 'UP',
      }),
    } as Response);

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
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          status: 'UP',
          service: 'test-adm-app-backend',
          database: 'UP',
        }),
      } as Response);

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Offline')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Retry Connection/i }));

    await waitFor(() => {
      expect(screen.getByText('UP')).toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('toggles between light and dark theme', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({ status: 'UP', service: 'test-adm-app-backend' }),
    } as Response);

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
