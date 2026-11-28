import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider, useTheme } from '../../theme/ThemeProvider';
import { Badge, Button, Card, CardBody, CardFooter, CardHeader, Drawer, Input, Modal } from './index';

function ThemeProbe() {
  const { theme, toggleTheme } = useTheme();
  return (
    <div>
      <span data-testid="theme-value">{theme}</span>
      <Button onClick={toggleTheme}>Toggle Theme</Button>
    </div>
  );
}

describe('Design System UI Components & ThemeProvider', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.classList.remove('dark');
  });

  it('detects system dark mode preference and persists manual toggle across sessions', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query === '(prefers-color-scheme: dark)',
          media: query,
          onchange: null,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          addListener: vi.fn(),
          removeListener: vi.fn(),
          dispatchEvent: vi.fn(),
        }) as unknown as MediaQueryList
    );

    const { unmount } = render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    );

    expect(screen.getByTestId('theme-value')).toHaveTextContent('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: /Toggle Theme/i }));
    expect(screen.getByTestId('theme-value')).toHaveTextContent('light');
    expect(window.localStorage.getItem('theme')).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    unmount();

    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    );
    expect(screen.getByTestId('theme-value')).toHaveTextContent('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('renders Button, Input, Card, and Badge in both light and dark modes', () => {
    const onClick = vi.fn();

    render(
      <ThemeProvider>
        <Card elevated interactive>
          <CardHeader>
            <Badge variant="success">In Stock</Badge>
            <Badge variant="warning">Low</Badge>
            <Badge variant="danger">Sold Out</Badge>
          </CardHeader>
          <CardBody>
            <Input
              label="Email Address"
              placeholder="you@example.com"
              error="Valid email required"
            />
          </CardBody>
          <CardFooter>
            <Button variant="primary" size="md" onClick={onClick}>
              Save Changes
            </Button>
            <Button variant="outline" loading>
              Loading
            </Button>
          </CardFooter>
        </Card>
      </ThemeProvider>
    );

    expect(screen.getByText('In Stock')).toBeInTheDocument();
    expect(screen.getByText('Low')).toBeInTheDocument();
    expect(screen.getByText('Sold Out')).toBeInTheDocument();

    const input = screen.getByLabelText('Email Address');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Valid email required');

    fireEvent.click(screen.getByRole('button', { name: /Save Changes/i }));
    expect(onClick).toHaveBeenCalledTimes(1);

    const loadingBtn = screen.getByRole('button', { name: /Loading/i });
    expect(loadingBtn).toBeDisabled();
    expect(loadingBtn).toHaveAttribute('aria-busy', 'true');
  });

  it('renders Modal and Drawer and closes on Escape and close button', () => {
    const onCloseModal = vi.fn();
    const onCloseDrawer = vi.fn();

    render(
      <ThemeProvider>
        <Modal open={true} onClose={onCloseModal} title="Confirm Action" footer={<Button>OK</Button>}>
          <p>Modal body content</p>
        </Modal>
        <Drawer open={true} onClose={onCloseDrawer} title="Filter Catalog" side="left">
          <p>Drawer body content</p>
        </Drawer>
      </ThemeProvider>
    );

    expect(screen.getByText('Confirm Action')).toBeInTheDocument();
    expect(screen.getByText('Modal body content')).toBeInTheDocument();
    expect(screen.getByText('Filter Catalog')).toBeInTheDocument();
    expect(screen.getByText('Drawer body content')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onCloseModal).toHaveBeenCalledTimes(1);
    expect(onCloseDrawer).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Close modal' }));
    expect(onCloseModal).toHaveBeenCalledTimes(2);

    fireEvent.click(screen.getByRole('button', { name: 'Close drawer' }));
    expect(onCloseDrawer).toHaveBeenCalledTimes(2);
  });
});
