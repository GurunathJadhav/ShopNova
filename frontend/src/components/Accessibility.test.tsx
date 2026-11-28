/// <reference types="vite/client" />
import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';
import { Modal } from './ui/Modal';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

describe('Accessibility audit (T-wbd8-a11y)', () => {
  it('provides skip-to-main link, main landmark, and ARIA labels on header controls', () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ status: 'UP', database: 'UP' }),
      })
    );

    render(<App />);

    const skipLink = screen.getByRole('link', { name: /skip to main content/i });
    expect(skipLink).toHaveAttribute('href', '#main-content');

    const main = screen.getByRole('main');
    expect(main).toHaveAttribute('id', 'main-content');
    expect(main).toHaveAttribute('tabindex', '-1');

    expect(screen.getByRole('navigation', { name: 'Primary navigation' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /shopping cart:/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /switch to dark mode/i })).toBeInTheDocument();
  });

  it('moves focus into Modal on open, closes on Escape, and restores focus', () => {
    function ModalHarness() {
      const [open, setOpen] = useState(false);
      return (
        <div>
          <button type="button" onClick={() => setOpen(true)}>
            Open Dialog
          </button>
          <Modal open={open} onClose={() => setOpen(false)} title="Accessible Dialog">
            <p>Dialog content</p>
          </Modal>
        </div>
      );
    }

    render(<ModalHarness />);
    const trigger = screen.getByRole('button', { name: 'Open Dialog' });
    trigger.focus();
    fireEvent.click(trigger);

    const dialog = screen.getByRole('dialog', { name: 'Accessible Dialog' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(document.activeElement).toBe(dialog);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(trigger);
  });

  it('meets WCAG 2.1 AA minimum contrast ratios (4.5:1) for light and dark design tokens', () => {
    // Mirrors frontend/src/styles/tokens.css
    const light = {
      surface: '#ffffff',
      'surface-elevated': '#f3f4f6',
      text: '#111827',
      'text-muted': '#4b5563',
      accent: '#111827',
      'accent-contrast': '#ffffff',
      success: '#047857',
      'success-bg': '#ecfdf5',
      warning: '#b45309',
      'warning-bg': '#fffbeb',
      danger: '#b91c1c',
      'danger-bg': '#fef2f2',
    };

    const dark = {
      surface: '#14161b',
      text: '#f9fafb',
      'text-muted': '#9ca3af',
      accent: '#f9fafb',
      'accent-contrast': '#111827',
      success: '#34d399',
      warning: '#fbbf24',
      danger: '#f87171',
    };

    // Light mode checks (>= 4.5:1)
    expect(contrastRatio(light['text'], light['surface'])).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(light['text-muted'], light['surface'])).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(light['text-muted'], light['surface-elevated'])).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(light['accent-contrast'], light['accent'])).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(light['success'], light['success-bg'])).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(light['warning'], light['warning-bg'])).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(light['danger'], light['danger-bg'])).toBeGreaterThanOrEqual(4.5);

    // Dark mode checks (>= 4.5:1)
    expect(contrastRatio(dark['text'], dark['surface'])).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(dark['text-muted'], dark['surface'])).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(dark['accent-contrast'], dark['accent'])).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(dark['success'], dark['surface'])).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(dark['warning'], dark['surface'])).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(dark['danger'], dark['surface'])).toBeGreaterThanOrEqual(4.5);
  });
});
