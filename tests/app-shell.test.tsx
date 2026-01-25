import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AppShell } from '../src/components/app-shell';

describe('AppShell Component - Unit Tests', () => {
  const defaultProps = {
    logoSrc: '/logo.png',
    active: 'scouts' as const,
    onNavigate: vi.fn(),
    title: 'Test Page Title',
    children: <div>Page Content</div>,
  };

  describe('Logo and Branding', () => {
    it('renders logo with correct src and alt text', () => {
      render(<AppShell {...defaultProps} />);

      const logo = screen.getByAltText('EyrieWatch');
      expect(logo).toBeTruthy();
      expect(logo.getAttribute('src')).toBe('/logo.png');
      expect(logo.tagName).toBe('IMG');
    });

    it('renders EyrieWatch branding text', () => {
      render(<AppShell {...defaultProps} />);

      expect(screen.getByText('EyrieWatch')).toBeTruthy();
    });
  });

  describe('Navigation Items', () => {
    it('renders all three navigation items', () => {
      render(<AppShell {...defaultProps} />);

      expect(screen.getByText('Scouts')).toBeTruthy();
      expect(screen.getByText('Data')).toBeTruthy();
      expect(screen.getByText('Administration')).toBeTruthy();
    });

    it('active navigation item has correct styling', () => {
      render(<AppShell {...defaultProps} active="scouts" />);

      const scoutsButton = screen.getByText('Scouts');
      expect(scoutsButton.className).toContain('bg-brand/15');
      expect(scoutsButton.className).toContain('text-brand');
    });

    it('inactive navigation items have muted styling', () => {
      render(<AppShell {...defaultProps} active="scouts" />);

      const dataButton = screen.getByText('Data');
      const adminButton = screen.getByText('Administration');

      expect(dataButton.className).toContain('text-muted');
      expect(adminButton.className).toContain('text-muted');
    });

    it('clicking navigation item calls onNavigate with correct key', () => {
      const onNavigate = vi.fn();

      render(<AppShell {...defaultProps} onNavigate={onNavigate} />);

      fireEvent.click(screen.getByText('Data'));
      expect(onNavigate).toHaveBeenCalledWith('data');

      fireEvent.click(screen.getByText('Scouts'));
      expect(onNavigate).toHaveBeenCalledWith('scouts');

      fireEvent.click(screen.getByText('Administration'));
      expect(onNavigate).toHaveBeenCalledWith('admin');
    });

    it('active state changes when active prop changes', () => {
      const { rerender } = render(<AppShell {...defaultProps} active="scouts" />);

      expect(screen.getByText('Scouts').className).toContain('bg-brand/15');
      expect(screen.getByText('Data').className).toContain('text-muted');

      rerender(<AppShell {...defaultProps} active="data" />);

      expect(screen.getByText('Scouts').className).toContain('text-muted');
      expect(screen.getByText('Data').className).toContain('bg-brand/15');
    });
  });

  describe('Header - Title, Subtitle, and Actions', () => {
    it('renders title correctly', () => {
      render(<AppShell {...defaultProps} title="Scout List Page" />);

      const title = screen.getByText('Scout List Page');
      expect(title).toBeTruthy();
      expect(title.tagName).toBe('H1');
    });

    it('renders subtitle when provided', () => {
      render(<AppShell {...defaultProps} subtitle="View and manage scouts" />);

      expect(screen.getByText('View and manage scouts')).toBeTruthy();
    });

    it('does not render subtitle when not provided', () => {
      const { container } = render(<AppShell {...defaultProps} />);

      const subtitles = container.querySelectorAll('p.text-muted');
      expect(subtitles.length).toBe(0);
    });

    it('renders actions when provided', () => {
      const actions = <button>Test Action</button>;

      render(<AppShell {...defaultProps} actions={actions} />);

      expect(screen.getByText('Test Action')).toBeTruthy();
    });
  });

  describe('Content Area', () => {
    it('renders children content', () => {
      render(
        <AppShell {...defaultProps}>
          <div>Custom Page Content</div>
        </AppShell>
      );

      expect(screen.getByText('Custom Page Content')).toBeTruthy();
    });

    it('renders multiple children elements', () => {
      render(
        <AppShell {...defaultProps}>
          <div>Section 1</div>
          <div>Section 2</div>
        </AppShell>
      );

      expect(screen.getByText('Section 1')).toBeTruthy();
      expect(screen.getByText('Section 2')).toBeTruthy();
    });
  });

  describe('Overall Structure', () => {
    it('renders with correct root structure', () => {
      const { container } = render(<AppShell {...defaultProps} />);

      const root = container.firstChild as HTMLElement;
      expect(root.className).toContain('min-h-screen');
      expect(root.className).toContain('bg-bg');
    });

    it('has header and main elements', () => {
      const { container } = render(<AppShell {...defaultProps} />);

      expect(container.querySelector('header')).toBeTruthy();
      expect(container.querySelector('main')).toBeTruthy();
    });
  });
});
