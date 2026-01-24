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
      expect(screen.getByText('Scout advancement')).toBeTruthy();
    });

    it('logo has correct styling classes', () => {
      render(<AppShell {...defaultProps} />);
      
      const logo = screen.getByAltText('EyrieWatch');
      expect(logo.className).toContain('h-10');
      expect(logo.className).toContain('w-10');
      expect(logo.className).toContain('rounded-lg');
      expect(logo.className).toContain('object-cover');
    });
  });

  describe('Navigation Items', () => {
    it('renders all three navigation items', () => {
      render(<AppShell {...defaultProps} />);
      
      expect(screen.getByText('Scout List')).toBeTruthy();
      expect(screen.getByText('Data Import')).toBeTruthy();
      expect(screen.getByText('Administration')).toBeTruthy();
    });

    it('active navigation item has correct styling classes', () => {
      render(<AppShell {...defaultProps} active="scouts" />);
      
      const scoutListButton = screen.getByText('Scout List');
      
      // Active item should have brand background and border
      expect(scoutListButton.className).toContain('bg-brand/15');
      expect(scoutListButton.className).toContain('text-ink');
      expect(scoutListButton.className).toContain('border-brand/30');
    });

    it('inactive navigation items have correct styling classes', () => {
      render(<AppShell {...defaultProps} active="scouts" />);
      
      const dataImportButton = screen.getByText('Data Import');
      const adminButton = screen.getByText('Administration');
      
      // Inactive items should have default text color and transparent border
      expect(dataImportButton.className).toContain('text-text');
      expect(dataImportButton.className).toContain('hover:bg-bg');
      expect(dataImportButton.className).toContain('border-transparent');
      
      expect(adminButton.className).toContain('text-text');
      expect(adminButton.className).toContain('hover:bg-bg');
      expect(adminButton.className).toContain('border-transparent');
    });

    it('navigation items have base styling classes', () => {
      render(<AppShell {...defaultProps} />);
      
      const scoutListButton = screen.getByText('Scout List');
      
      // All nav items should have these base classes
      expect(scoutListButton.className).toContain('w-full');
      expect(scoutListButton.className).toContain('rounded-lg');
      expect(scoutListButton.className).toContain('px-3');
      expect(scoutListButton.className).toContain('py-2');
      expect(scoutListButton.className).toContain('text-left');
      expect(scoutListButton.className).toContain('text-sm');
      expect(scoutListButton.className).toContain('font-semibold');
      expect(scoutListButton.className).toContain('transition');
    });

    it('clicking navigation item calls onNavigate with correct key', () => {
      const onNavigate = vi.fn();
      
      render(<AppShell {...defaultProps} onNavigate={onNavigate} />);
      
      const dataImportButton = screen.getByText('Data Import');
      fireEvent.click(dataImportButton);
      
      expect(onNavigate).toHaveBeenCalledWith('data');
      expect(onNavigate).toHaveBeenCalledTimes(1);
    });

    it('clicking different navigation items calls onNavigate with correct keys', () => {
      const onNavigate = vi.fn();
      
      render(<AppShell {...defaultProps} onNavigate={onNavigate} />);
      
      fireEvent.click(screen.getByText('Scout List'));
      expect(onNavigate).toHaveBeenCalledWith('scouts');
      
      fireEvent.click(screen.getByText('Data Import'));
      expect(onNavigate).toHaveBeenCalledWith('data');
      
      fireEvent.click(screen.getByText('Administration'));
      expect(onNavigate).toHaveBeenCalledWith('admin');
      
      expect(onNavigate).toHaveBeenCalledTimes(3);
    });

    it('active state changes when active prop changes', () => {
      const { rerender } = render(<AppShell {...defaultProps} active="scouts" />);
      
      let scoutListButton = screen.getByText('Scout List');
      let dataImportButton = screen.getByText('Data Import');
      
      // Initially scouts is active
      expect(scoutListButton.className).toContain('bg-brand/15');
      expect(dataImportButton.className).toContain('border-transparent');
      
      // Change active to data
      rerender(<AppShell {...defaultProps} active="data" />);
      
      scoutListButton = screen.getByText('Scout List');
      dataImportButton = screen.getByText('Data Import');
      
      // Now data should be active
      expect(scoutListButton.className).toContain('border-transparent');
      expect(dataImportButton.className).toContain('bg-brand/15');
    });
  });

  describe('Header - Title, Subtitle, and Actions', () => {
    it('renders title correctly', () => {
      render(<AppShell {...defaultProps} title="Scout List Page" />);
      
      const title = screen.getByText('Scout List Page');
      expect(title).toBeTruthy();
      expect(title.tagName).toBe('H1');
    });

    it('title has correct styling classes', () => {
      render(<AppShell {...defaultProps} />);
      
      const title = screen.getByText('Test Page Title');
      expect(title.className).toContain('text-lg');
      expect(title.className).toContain('font-extrabold');
      expect(title.className).toContain('tracking-tight');
    });

    it('renders subtitle when provided', () => {
      render(<AppShell {...defaultProps} subtitle="View and manage scouts" />);
      
      const subtitle = screen.getByText('View and manage scouts');
      expect(subtitle).toBeTruthy();
      expect(subtitle.tagName).toBe('P');
    });

    it('subtitle has correct styling classes', () => {
      render(<AppShell {...defaultProps} subtitle="Test subtitle" />);
      
      const subtitle = screen.getByText('Test subtitle');
      expect(subtitle.className).toContain('mt-1');
      expect(subtitle.className).toContain('text-sm');
      expect(subtitle.className).toContain('text-muted');
    });

    it('does not render subtitle when not provided', () => {
      const { container } = render(<AppShell {...defaultProps} />);
      
      // Should only have the title, no subtitle paragraph
      const paragraphs = container.querySelectorAll('p');
      const subtitleParagraphs = Array.from(paragraphs).filter(
        p => p.className.includes('text-muted') && p.className.includes('mt-1')
      );
      
      expect(subtitleParagraphs.length).toBe(0);
    });

    it('renders actions when provided', () => {
      const actions = (
        <>
          <button>Action 1</button>
          <button>Action 2</button>
        </>
      );
      
      render(<AppShell {...defaultProps} actions={actions} />);
      
      expect(screen.getByText('Action 1')).toBeTruthy();
      expect(screen.getByText('Action 2')).toBeTruthy();
    });

    it('actions container has correct styling classes', () => {
      const actions = <button>Test Action</button>;
      const { container } = render(<AppShell {...defaultProps} actions={actions} />);
      
      // Find the actions container div
      const actionsContainer = container.querySelector('.flex.items-center.gap-2');
      expect(actionsContainer).toBeTruthy();
      expect(actionsContainer?.className).toContain('flex');
      expect(actionsContainer?.className).toContain('items-center');
      expect(actionsContainer?.className).toContain('gap-2');
    });

    it('header has correct responsive layout classes', () => {
      const { container } = render(<AppShell {...defaultProps} />);
      
      // Find the header content div
      const headerContent = container.querySelector('.flex.flex-col.gap-3');
      expect(headerContent).toBeTruthy();
      expect(headerContent?.className).toContain('flex');
      expect(headerContent?.className).toContain('flex-col');
      expect(headerContent?.className).toContain('gap-3');
      expect(headerContent?.className).toContain('md:flex-row');
      expect(headerContent?.className).toContain('md:items-center');
      expect(headerContent?.className).toContain('md:justify-between');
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
          <div>Section 3</div>
        </AppShell>
      );
      
      expect(screen.getByText('Section 1')).toBeTruthy();
      expect(screen.getByText('Section 2')).toBeTruthy();
      expect(screen.getByText('Section 3')).toBeTruthy();
    });

    it('content area has correct spacing class', () => {
      const { container } = render(<AppShell {...defaultProps} />);
      
      // Find the content wrapper div (should have mt-4 class)
      const contentWrapper = container.querySelector('.mt-4');
      expect(contentWrapper).toBeTruthy();
      expect(contentWrapper?.className).toBe('mt-4');
    });
  });

  describe('Sidebar Responsive Design', () => {
    it('sidebar has responsive classes for mobile hiding', () => {
      const { container } = render(<AppShell {...defaultProps} />);
      
      const sidebar = container.querySelector('aside');
      expect(sidebar).toBeTruthy();
      
      // Sidebar should be hidden on mobile and visible on md+ screens
      expect(sidebar?.className).toContain('hidden');
      expect(sidebar?.className).toContain('md:flex');
    });

    it('sidebar has correct layout classes', () => {
      const { container } = render(<AppShell {...defaultProps} />);
      
      const sidebar = container.querySelector('aside');
      expect(sidebar?.className).toContain('w-64');
      expect(sidebar?.className).toContain('flex-col');
      expect(sidebar?.className).toContain('gap-4');
    });

    it('main content area has flex-1 class for responsive layout', () => {
      const { container } = render(<AppShell {...defaultProps} />);
      
      const main = container.querySelector('main');
      expect(main).toBeTruthy();
      expect(main?.className).toContain('flex-1');
    });

    it('container has responsive padding classes', () => {
      const { container } = render(<AppShell {...defaultProps} />);
      
      // Find the main container div
      const mainContainer = container.querySelector('.mx-auto.flex.max-w-7xl');
      expect(mainContainer).toBeTruthy();
      expect(mainContainer?.className).toContain('p-4');
      expect(mainContainer?.className).toContain('md:p-6');
    });
  });

  describe('Overall Structure', () => {
    it('renders with correct root structure', () => {
      const { container } = render(<AppShell {...defaultProps} />);
      
      const root = container.firstChild as HTMLElement;
      expect(root.className).toContain('min-h-screen');
      expect(root.className).toContain('bg-bg');
    });

    it('header has correct card styling', () => {
      const { container } = render(<AppShell {...defaultProps} />);
      
      const header = container.querySelector('header');
      expect(header).toBeTruthy();
      expect(header?.className).toContain('rounded-xl');
      expect(header?.className).toContain('border');
      expect(header?.className).toContain('border-border');
      expect(header?.className).toContain('bg-surface');
      expect(header?.className).toContain('shadow-soft');
    });

    it('navigation container has correct card styling', () => {
      const { container } = render(<AppShell {...defaultProps} />);
      
      // Find the navigation card (second card in sidebar)
      const navCards = container.querySelectorAll('aside > div');
      const navCard = navCards[1]; // Second card is the navigation
      
      expect(navCard).toBeTruthy();
      expect(navCard.className).toContain('rounded-xl');
      expect(navCard.className).toContain('border');
      expect(navCard.className).toContain('border-border');
      expect(navCard.className).toContain('bg-surface');
      expect(navCard.className).toContain('shadow-soft');
    });

    it('navigation section has correct label', () => {
      render(<AppShell {...defaultProps} />);
      
      const navLabel = screen.getByText('Navigation');
      expect(navLabel).toBeTruthy();
      expect(navLabel.className).toContain('text-xs');
      expect(navLabel.className).toContain('font-semibold');
      expect(navLabel.className).toContain('text-muted');
      expect(navLabel.className).toContain('uppercase');
    });
  });
});
