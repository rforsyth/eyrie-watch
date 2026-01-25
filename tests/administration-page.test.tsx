import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import AdministrationPage from '../src/pages/administration-page';

/**
 * Unit Tests for AdministrationPage Component
 *
 * These tests verify that AdministrationPage uses Card and Button components,
 * uses Button danger variant for destructive actions, maintains modal functionality,
 * and clearly distinguishes danger zones.
 */

// Mock the electronAPI
const mockElectronAPI = {
  import: {
    importReferenceData: vi.fn(),
  },
  admin: {
    clearDatabase: vi.fn(),
  },
};

// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

beforeEach(() => {
  // Setup window.electronAPI mock
  (window as unknown as { electronAPI: typeof mockElectronAPI }).electronAPI = mockElectronAPI;

  // Reset mock call counts
  vi.clearAllMocks();
});

/**
 * Helper function to render AdministrationPage with Router
 */
const renderAdministrationPage = () => {
  const result = render(
    <BrowserRouter>
      <AdministrationPage />
    </BrowserRouter>
  );
  return result;
};

describe('AdministrationPage - Unit Tests', () => {
  /**
   * Test that AdministrationPage uses Card components
   * Validates: Requirement 10.1
   */
  describe('Card Component Usage', () => {
    it('should use Card component for reference data section', () => {
      const { container } = renderAdministrationPage();

      // Verify Card components are rendered (they have specific Tailwind classes)
      const cards = container.querySelectorAll(
        '.rounded-xl.border.border-border.bg-surface.shadow-soft'
      );

      // Should have at least 3 cards (reference data, danger zone, app info)
      expect(cards.length).toBeGreaterThanOrEqual(3);
    });

    it('should use Card component for application information section', () => {
      const { container: _container } = renderAdministrationPage();

      // Verify application information is displayed
      expect(screen.getByText('Application Information')).toBeTruthy();
      expect(screen.getByText('EyrieWatch')).toBeTruthy();
      expect(screen.getByText('1.0.0')).toBeTruthy();
      expect(screen.getByText('SQLite (Local)')).toBeTruthy();
    });

    it('should use Card component with danger styling for danger zone', () => {
      const { container } = renderAdministrationPage();

      // Find the danger zone card
      const dangerCard = container.querySelector('.border-danger\\/30.bg-danger\\/5');
      expect(dangerCard).toBeTruthy();
    });
  });

  /**
   * Test that AdministrationPage uses Button components with danger variant
   * Validates: Requirement 10.2
   */
  describe('Button Component with Danger Variant', () => {
    it('should use Button component with danger variant for Clear All Data', () => {
      const { container: _container } = renderAdministrationPage();

      // Find the Clear All Data button
      const clearButton = screen.getByText('Clear All Data').closest('button');
      expect(clearButton).toBeTruthy();

      // Verify it has danger variant classes
      expect(clearButton?.className).toContain('bg-danger');
      expect(clearButton?.className).toContain('text-white');
    });

    it('should use Button component with primary variant for import actions', () => {
      const { container: _container } = renderAdministrationPage();

      // Find import buttons
      const rankButton = screen.getByText('Import Rank Requirements').closest('button');
      const badgeButton = screen.getByText('Import Merit Badge Requirements').closest('button');

      expect(rankButton).toBeTruthy();
      expect(badgeButton).toBeTruthy();

      // Verify they have primary variant classes
      expect(rankButton?.className).toContain('bg-brand');
      expect(rankButton?.className).toContain('text-ink');
      expect(badgeButton?.className).toContain('bg-brand');
      expect(badgeButton?.className).toContain('text-ink');
    });

    it('should use Button components in modal with correct variants', async () => {
      const { container: _container } = renderAdministrationPage();

      // Click Clear All Data button to open modal
      const clearButton = screen.getByText('Clear All Data');
      fireEvent.click(clearButton);

      // Wait for modal to appear
      await waitFor(() => {
        expect(screen.getByText('⚠️ Confirm Database Clear')).toBeTruthy();
      });

      // Find modal buttons
      const cancelButton = screen.getByText('Cancel').closest('button');
      const confirmButton = screen.getByText('Yes, Clear All Data').closest('button');

      expect(cancelButton).toBeTruthy();
      expect(confirmButton).toBeTruthy();

      // Verify Cancel button has secondary variant
      expect(cancelButton?.className).toContain('bg-surface');
      expect(cancelButton?.className).toContain('text-text');
      expect(cancelButton?.className).toContain('border');

      // Verify Confirm button has danger variant
      expect(confirmButton?.className).toContain('bg-danger');
      expect(confirmButton?.className).toContain('text-white');
    });
  });

  /**
   * Test that AdministrationPage uses Tailwind utilities for info rows
   * Validates: Requirement 10.3
   */
  describe('Tailwind Utilities for Info Rows', () => {
    it('should use Tailwind flex utilities for application info rows', () => {
      const { container } = renderAdministrationPage();

      // Verify flex utilities are used
      const flexContainers = container.querySelectorAll('.flex.justify-between.items-center');
      expect(flexContainers.length).toBeGreaterThanOrEqual(3); // At least 3 info rows
    });

    it('should display application information with proper styling', () => {
      const { container: _container } = renderAdministrationPage();

      // Verify all info labels and values are present
      expect(screen.getByText('Application Name:')).toBeTruthy();
      expect(screen.getByText('Version:')).toBeTruthy();
      expect(screen.getByText('Database:')).toBeTruthy();
    });

    it('should not use old CSS classes for info rows', () => {
      const { container } = renderAdministrationPage();

      // Verify old CSS classes are not present
      expect(container.querySelector('.info-row')).toBeFalsy();
      expect(container.querySelector('.label')).toBeFalsy();
      expect(container.querySelector('.value')).toBeFalsy();
    });
  });

  /**
   * Test that modal functionality is preserved
   * Validates: Requirement 10.4
   */
  describe('Modal Functionality Preserved', () => {
    it('should open confirmation modal when Clear All Data is clicked', async () => {
      const { container: _container } = renderAdministrationPage();

      // Click Clear All Data button
      const clearButton = screen.getByText('Clear All Data');
      fireEvent.click(clearButton);

      // Wait for modal to appear
      await waitFor(() => {
        expect(screen.getByText('⚠️ Confirm Database Clear')).toBeTruthy();
      });

      // Verify modal content
      expect(screen.getByText(/Are you sure you want to clear all data/)).toBeTruthy();
      expect(screen.getByText(/All scouts, ranks, merit badges/)).toBeTruthy();
    });

    it('should close modal when Cancel is clicked', async () => {
      const { container: _container } = renderAdministrationPage();

      // Open modal
      const clearButton = screen.getByText('Clear All Data');
      fireEvent.click(clearButton);

      await waitFor(() => {
        expect(screen.getByText('⚠️ Confirm Database Clear')).toBeTruthy();
      });

      // Click Cancel
      const cancelButton = screen.getByText('Cancel');
      fireEvent.click(cancelButton);

      // Verify modal is closed
      await waitFor(() => {
        expect(screen.queryByText('⚠️ Confirm Database Clear')).toBeFalsy();
      });
    });

    it('should close modal when clicking overlay', async () => {
      const { container } = renderAdministrationPage();

      // Open modal
      const clearButton = screen.getByText('Clear All Data');
      fireEvent.click(clearButton);

      await waitFor(() => {
        expect(screen.getByText('⚠️ Confirm Database Clear')).toBeTruthy();
      });

      // Click overlay (the fixed inset-0 div)
      const overlay = container.querySelector('.fixed.inset-0');
      expect(overlay).toBeTruthy();
      fireEvent.click(overlay!);

      // Verify modal is closed
      await waitFor(() => {
        expect(screen.queryByText('⚠️ Confirm Database Clear')).toBeFalsy();
      });
    });

    it('should use Tailwind styling for modal', async () => {
      const { container } = renderAdministrationPage();

      // Open modal
      const clearButton = screen.getByText('Clear All Data');
      fireEvent.click(clearButton);

      await waitFor(() => {
        expect(screen.getByText('⚠️ Confirm Database Clear')).toBeTruthy();
      });

      // Verify modal has Tailwind classes
      const modalOverlay = container.querySelector('.fixed.inset-0');
      expect(modalOverlay).toBeTruthy();
      expect(modalOverlay?.className).toContain('bg-text/50');
      expect(modalOverlay?.className).toContain('flex');
      expect(modalOverlay?.className).toContain('items-center');
      expect(modalOverlay?.className).toContain('justify-center');

      const modalContent = container.querySelector(
        '.bg-surface.rounded-xl.border.border-border.shadow-soft'
      );
      expect(modalContent).toBeTruthy();
    });
  });

  /**
   * Test that danger zones are visually distinguished
   * Validates: Requirement 10.5
   */
  describe('Danger Zone Visual Distinction', () => {
    it('should clearly distinguish danger zone with danger color tokens', () => {
      const { container } = renderAdministrationPage();

      // Find the danger zone card
      const dangerCard = container.querySelector('.border-danger\\/30.bg-danger\\/5');
      expect(dangerCard).toBeTruthy();

      // Verify danger zone heading has danger color
      const dangerHeading = screen.getByText('⚠️ Danger Zone');
      expect(dangerHeading.className).toContain('text-danger');
    });

    it('should display warning emoji and text in danger zone', () => {
      const { container: _container } = renderAdministrationPage();

      // Verify danger zone content
      expect(screen.getByText('⚠️ Danger Zone')).toBeTruthy();
      expect(screen.getByText(/Clearing the database will remove all imported data/)).toBeTruthy();
    });

    it('should use danger color for warning text in danger zone', () => {
      const { container: _container } = renderAdministrationPage();

      // Find the warning text
      const warningText = screen.getByText(/Clearing the database will remove all imported data/);
      expect(warningText.className).toContain('text-danger');
    });

    it('should not use old CSS classes for danger zone', () => {
      const { container } = renderAdministrationPage();

      // Verify old CSS classes are not present
      expect(container.querySelector('.danger-zone')).toBeFalsy();
      expect(container.querySelector('.danger-button')).toBeFalsy();
      expect(container.querySelector('.admin-card')).toBeFalsy();
      expect(container.querySelector('.admin-section')).toBeFalsy();
      expect(container.querySelector('.admin-sections')).toBeFalsy();
    });
  });

  /**
   * Test that no old CSS classes are present
   * Validates: Requirement 10.5
   */
  describe('No Old CSS Classes', () => {
    it('should not use old CSS class names', () => {
      const { container } = renderAdministrationPage();

      // Verify old CSS classes are not present
      expect(container.querySelector('.administration-page')).toBeFalsy();
      expect(container.querySelector('.admin-sections')).toBeFalsy();
      expect(container.querySelector('.admin-section')).toBeFalsy();
      expect(container.querySelector('.section-description')).toBeFalsy();
      expect(container.querySelector('.admin-card')).toBeFalsy();
      expect(container.querySelector('.import-row')).toBeFalsy();
      expect(container.querySelector('.import-info')).toBeFalsy();
      expect(container.querySelector('.import-button')).toBeFalsy();
      expect(container.querySelector('.danger-zone')).toBeFalsy();
      expect(container.querySelector('.danger-button')).toBeFalsy();
      expect(container.querySelector('.info-row')).toBeFalsy();
      expect(container.querySelector('.modal-overlay')).toBeFalsy();
      expect(container.querySelector('.modal-content')).toBeFalsy();
      expect(container.querySelector('.modal-actions')).toBeFalsy();
      expect(container.querySelector('.cancel-button')).toBeFalsy();
      expect(container.querySelector('.warning-text')).toBeFalsy();
    });

    it('should use Tailwind utility classes instead of old CSS classes', () => {
      const { container } = renderAdministrationPage();

      // Verify Tailwind utility classes are used
      expect(container.querySelector('.space-y-6')).toBeTruthy();
      expect(container.querySelector('.space-y-4')).toBeTruthy();
      expect(container.querySelector('.rounded-xl')).toBeTruthy();
      expect(container.querySelector('.border-border')).toBeTruthy();
      expect(container.querySelector('.bg-surface')).toBeTruthy();
      expect(container.querySelector('.flex')).toBeTruthy();
    });
  });
});
