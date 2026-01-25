import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import DataPage from '../src/pages/data-page';
import { ImportType } from '../src/types/electron';

/**
 * Unit Tests for DataPage Component
 *
 * These tests verify that DataPage uses Card, Button, and Chip components,
 * displays import functionality correctly, and does not use old CSS classes.
 */

// Mock the electronAPI
const mockElectronAPI = {
  import: {
    getDataFreshness: vi.fn(),
    selectFile: vi.fn(),
    importFile: vi.fn(),
  },
};

beforeEach(() => {
  // Setup window.electronAPI mock
  (window as unknown as { electronAPI: typeof mockElectronAPI }).electronAPI = mockElectronAPI;

  // Reset mock call counts
  vi.clearAllMocks();
});

/**
 * Helper function to render DataPage with Router
 */
const renderDataPage = () => {
  return render(
    <BrowserRouter>
      <DataPage />
    </BrowserRouter>
  );
};

describe('DataPage - Unit Tests', () => {
  /**
   * Test that DataPage uses Card components
   * Validates: Requirement 9.1
   */
  describe('Card Component Usage', () => {
    it('should use Card component for each import section', async () => {
      // Mock data freshness
      mockElectronAPI.import.getDataFreshness.mockResolvedValue({
        [ImportType.SCOUT_LIST]: 0,
        [ImportType.SCOUT_RANK_REQUIREMENTS]: 5,
        [ImportType.SCOUT_MERIT_BADGE_HISTORY]: 10,
        [ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS]: null,
        [ImportType.SCOUT_SERVICE_LOG]: 2,
        [ImportType.SCOUT_LEADERSHIP_LOG]: 15,
      });

      const { container } = renderDataPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading import data...')).toBeFalsy();
      });

      // Verify Card components are rendered (they have specific Tailwind classes)
      const cards = container.querySelectorAll(
        '.rounded-xl.border.border-border.bg-surface.shadow-soft'
      );

      // Should have 6 cards (one for each import type)
      expect(cards.length).toBe(6);
    });

    it('should render import labels inside Card components', async () => {
      // Mock data freshness
      mockElectronAPI.import.getDataFreshness.mockResolvedValue({
        [ImportType.SCOUT_LIST]: 0,
        [ImportType.SCOUT_RANK_REQUIREMENTS]: 5,
        [ImportType.SCOUT_MERIT_BADGE_HISTORY]: 10,
        [ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS]: null,
        [ImportType.SCOUT_SERVICE_LOG]: 2,
        [ImportType.SCOUT_LEADERSHIP_LOG]: 15,
      });

      renderDataPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading import data...')).toBeFalsy();
      });

      // Verify all import labels are present
      expect(screen.getByText('Scout Birthday List')).toBeTruthy();
      expect(screen.getByText('Scout Rank Requirements')).toBeTruthy();
      expect(screen.getByText('Merit Badge History By Scout')).toBeTruthy();
      expect(screen.getByText('Uncompleted Merit Badge Requirements')).toBeTruthy();
      expect(screen.getByText('Scout Community Service Report')).toBeTruthy();
      expect(screen.getByText('Scout Leadership Report')).toBeTruthy();
    });
  });

  /**
   * Test that DataPage uses Button components
   * Validates: Requirement 9.2
   */
  describe('Button Component Usage', () => {
    it('should use Button component for import actions', async () => {
      // Mock data freshness
      mockElectronAPI.import.getDataFreshness.mockResolvedValue({
        [ImportType.SCOUT_LIST]: 0,
        [ImportType.SCOUT_RANK_REQUIREMENTS]: 5,
        [ImportType.SCOUT_MERIT_BADGE_HISTORY]: 10,
        [ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS]: null,
        [ImportType.SCOUT_SERVICE_LOG]: 2,
        [ImportType.SCOUT_LEADERSHIP_LOG]: 15,
      });

      const { container } = renderDataPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading import data...')).toBeFalsy();
      });

      // Verify Button components are used (has Button component classes)
      const buttons = container.querySelectorAll(
        'button.inline-flex.items-center.justify-center.gap-2.rounded-lg'
      );

      // Should have 7 buttons (6 import buttons + 1 back button)
      expect(buttons.length).toBe(7);

      // Verify import buttons have primary variant classes
      const importButtons = Array.from(buttons).filter((btn) => btn.textContent === 'Import');
      expect(importButtons.length).toBe(6);

      importButtons.forEach((button) => {
        expect(button.className).toContain('bg-brand');
        expect(button.className).toContain('text-ink');
      });
    });

    it('should use Button component for back navigation', async () => {
      // Mock data freshness
      mockElectronAPI.import.getDataFreshness.mockResolvedValue({
        [ImportType.SCOUT_LIST]: 0,
        [ImportType.SCOUT_RANK_REQUIREMENTS]: 5,
        [ImportType.SCOUT_MERIT_BADGE_HISTORY]: 10,
        [ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS]: null,
        [ImportType.SCOUT_SERVICE_LOG]: 2,
        [ImportType.SCOUT_LEADERSHIP_LOG]: 15,
      });

      renderDataPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading import data...')).toBeFalsy();
      });

      // Verify back button uses Button component with secondary variant
      const backButton = screen.getByText('← Back to Scout List').closest('button');
      expect(backButton).toBeTruthy();
      expect(backButton?.className).toContain('bg-surface');
      expect(backButton?.className).toContain('text-text');
      expect(backButton?.className).toContain('border');
    });
  });

  /**
   * Test that DataPage uses Chip components for freshness indicators
   * Validates: Requirement 9.3
   */
  describe('Chip Component Usage for Freshness', () => {
    it('should use Chip component with ok tone for fresh data (today)', async () => {
      // Mock data freshness
      mockElectronAPI.import.getDataFreshness.mockResolvedValue({
        [ImportType.SCOUT_LIST]: 0,
        [ImportType.SCOUT_RANK_REQUIREMENTS]: 5,
        [ImportType.SCOUT_MERIT_BADGE_HISTORY]: 10,
        [ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS]: null,
        [ImportType.SCOUT_SERVICE_LOG]: 2,
        [ImportType.SCOUT_LEADERSHIP_LOG]: 15,
      });

      const { container } = renderDataPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading import data...')).toBeFalsy();
      });

      // Verify Chip components are used (has Chip component classes)
      const chips = container.querySelectorAll('span.inline-flex.items-center.rounded-full.border');
      expect(chips.length).toBe(6);

      // Find the chip for "Today"
      const todayChip = Array.from(chips).find((chip) => chip.textContent === 'Today');
      expect(todayChip).toBeTruthy();

      // Verify it has ok tone classes
      expect(todayChip?.className).toContain('border-ok/30');
      expect(todayChip?.className).toContain('bg-ok/10');
      expect(todayChip?.className).toContain('text-ok');
    });

    it('should use Chip component with ok tone for recent data (within 7 days)', async () => {
      // Mock data freshness
      mockElectronAPI.import.getDataFreshness.mockResolvedValue({
        [ImportType.SCOUT_LIST]: 0,
        [ImportType.SCOUT_RANK_REQUIREMENTS]: 5,
        [ImportType.SCOUT_MERIT_BADGE_HISTORY]: 10,
        [ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS]: null,
        [ImportType.SCOUT_SERVICE_LOG]: 2,
        [ImportType.SCOUT_LEADERSHIP_LOG]: 15,
      });

      const { container } = renderDataPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading import data...')).toBeFalsy();
      });

      // Find the chip for "5 days ago"
      const chips = container.querySelectorAll('span.inline-flex.items-center.rounded-full.border');
      const recentChip = Array.from(chips).find((chip) => chip.textContent === '5 days ago');
      expect(recentChip).toBeTruthy();

      // Verify it has ok tone classes
      expect(recentChip?.className).toContain('border-ok/30');
      expect(recentChip?.className).toContain('bg-ok/10');
      expect(recentChip?.className).toContain('text-ok');
    });

    it('should use Chip component with warn tone for stale data (over 7 days)', async () => {
      // Mock data freshness
      mockElectronAPI.import.getDataFreshness.mockResolvedValue({
        [ImportType.SCOUT_LIST]: 0,
        [ImportType.SCOUT_RANK_REQUIREMENTS]: 5,
        [ImportType.SCOUT_MERIT_BADGE_HISTORY]: 10,
        [ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS]: null,
        [ImportType.SCOUT_SERVICE_LOG]: 2,
        [ImportType.SCOUT_LEADERSHIP_LOG]: 15,
      });

      const { container } = renderDataPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading import data...')).toBeFalsy();
      });

      // Find the chip for "10 days ago"
      const chips = container.querySelectorAll('span.inline-flex.items-center.rounded-full.border');
      const staleChip = Array.from(chips).find((chip) => chip.textContent === '10 days ago');
      expect(staleChip).toBeTruthy();

      // Verify it has warn tone classes
      expect(staleChip?.className).toContain('border-warn/30');
      expect(staleChip?.className).toContain('bg-warn/10');
      expect(staleChip?.className).toContain('text-warn');
    });

    it('should use Chip component with neutral tone for never imported data', async () => {
      // Mock data freshness
      mockElectronAPI.import.getDataFreshness.mockResolvedValue({
        [ImportType.SCOUT_LIST]: 0,
        [ImportType.SCOUT_RANK_REQUIREMENTS]: 5,
        [ImportType.SCOUT_MERIT_BADGE_HISTORY]: 10,
        [ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS]: null,
        [ImportType.SCOUT_SERVICE_LOG]: 2,
        [ImportType.SCOUT_LEADERSHIP_LOG]: 15,
      });

      const { container } = renderDataPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading import data...')).toBeFalsy();
      });

      // Find the chip for "Never imported"
      const chips = container.querySelectorAll('span.inline-flex.items-center.rounded-full.border');
      const neverChip = Array.from(chips).find((chip) => chip.textContent === 'Never imported');
      expect(neverChip).toBeTruthy();

      // Verify it has neutral tone classes
      expect(neverChip?.className).toContain('border-border');
      expect(neverChip?.className).toContain('bg-bg');
      expect(neverChip?.className).toContain('text-muted');
    });
  });

  /**
   * Test that import functionality is preserved
   * Validates: Requirement 9.4, 9.5
   */
  describe('Import Functionality Preserved', () => {
    it('should maintain all import functionality with new styling', async () => {
      // Mock data freshness
      mockElectronAPI.import.getDataFreshness.mockResolvedValue({
        [ImportType.SCOUT_LIST]: 0,
        [ImportType.SCOUT_RANK_REQUIREMENTS]: 5,
        [ImportType.SCOUT_MERIT_BADGE_HISTORY]: 10,
        [ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS]: null,
        [ImportType.SCOUT_SERVICE_LOG]: 2,
        [ImportType.SCOUT_LEADERSHIP_LOG]: 15,
      });

      renderDataPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading import data...')).toBeFalsy();
      });

      // Verify all import buttons are present and functional
      const importButtons = screen.getAllByText('Import');
      expect(importButtons.length).toBe(6);

      // Verify each button is enabled (not disabled)
      importButtons.forEach((button) => {
        const buttonElement = button.closest('button');
        expect(buttonElement?.hasAttribute('disabled')).toBe(false);
      });
    });

    it('should display correct freshness text for different time periods', async () => {
      // Mock data freshness
      mockElectronAPI.import.getDataFreshness.mockResolvedValue({
        [ImportType.SCOUT_LIST]: 0,
        [ImportType.SCOUT_RANK_REQUIREMENTS]: 1,
        [ImportType.SCOUT_MERIT_BADGE_HISTORY]: 5,
        [ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS]: null,
        [ImportType.SCOUT_SERVICE_LOG]: 10,
        [ImportType.SCOUT_LEADERSHIP_LOG]: 30,
      });

      renderDataPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading import data...')).toBeFalsy();
      });

      // Verify freshness text
      expect(screen.getByText('Today')).toBeTruthy();
      expect(screen.getByText('1 day ago')).toBeTruthy();
      expect(screen.getByText('5 days ago')).toBeTruthy();
      expect(screen.getByText('Never imported')).toBeTruthy();
      expect(screen.getByText('10 days ago')).toBeTruthy();
      expect(screen.getByText('30 days ago')).toBeTruthy();
    });
  });

  /**
   * Test that no old CSS classes are present
   * Validates: Requirement 9.5
   */
  describe('No Old CSS Classes', () => {
    it('should not use old CSS class names', async () => {
      // Mock data freshness
      mockElectronAPI.import.getDataFreshness.mockResolvedValue({
        [ImportType.SCOUT_LIST]: 0,
        [ImportType.SCOUT_RANK_REQUIREMENTS]: 5,
        [ImportType.SCOUT_MERIT_BADGE_HISTORY]: 10,
        [ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS]: null,
        [ImportType.SCOUT_SERVICE_LOG]: 2,
        [ImportType.SCOUT_LEADERSHIP_LOG]: 15,
      });

      const { container } = renderDataPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading import data...')).toBeFalsy();
      });

      // Verify old CSS classes are not present
      expect(container.querySelector('.data-page')).toBeFalsy();
      expect(container.querySelector('.import-list')).toBeFalsy();
      expect(container.querySelector('.import-row')).toBeFalsy();
      expect(container.querySelector('.import-card')).toBeFalsy();
      expect(container.querySelector('.import-button')).toBeFalsy();
      expect(container.querySelector('.import-button-inline')).toBeFalsy();
      expect(container.querySelector('.import-info-inline')).toBeFalsy();
      expect(container.querySelector('.import-label')).toBeFalsy();
      expect(container.querySelector('.import-freshness')).toBeFalsy();
      expect(container.querySelector('.import-action')).toBeFalsy();
      expect(container.querySelector('.back-button')).toBeFalsy();
      expect(container.querySelector('.toast-container')).toBeFalsy();
    });

    it('should use Tailwind utility classes instead of old CSS classes', async () => {
      // Mock data freshness
      mockElectronAPI.import.getDataFreshness.mockResolvedValue({
        [ImportType.SCOUT_LIST]: 0,
        [ImportType.SCOUT_RANK_REQUIREMENTS]: 5,
        [ImportType.SCOUT_MERIT_BADGE_HISTORY]: 10,
        [ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS]: null,
        [ImportType.SCOUT_SERVICE_LOG]: 2,
        [ImportType.SCOUT_LEADERSHIP_LOG]: 15,
      });

      const { container } = renderDataPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading import data...')).toBeFalsy();
      });

      // Verify Tailwind utility classes are used
      expect(container.querySelector('.space-y-4')).toBeTruthy();
      expect(container.querySelector('.space-y-3')).toBeTruthy();
      expect(container.querySelector('.rounded-xl')).toBeTruthy();
      expect(container.querySelector('.border-border')).toBeTruthy();
      expect(container.querySelector('.bg-surface')).toBeTruthy();
      expect(container.querySelector('.flex')).toBeTruthy();
    });

    it('should use Tailwind flex utilities for import rows', async () => {
      // Mock data freshness
      mockElectronAPI.import.getDataFreshness.mockResolvedValue({
        [ImportType.SCOUT_LIST]: 0,
        [ImportType.SCOUT_RANK_REQUIREMENTS]: 5,
        [ImportType.SCOUT_MERIT_BADGE_HISTORY]: 10,
        [ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS]: null,
        [ImportType.SCOUT_SERVICE_LOG]: 2,
        [ImportType.SCOUT_LEADERSHIP_LOG]: 15,
      });

      const { container } = renderDataPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading import data...')).toBeFalsy();
      });

      // Verify Tailwind flex utilities are used for layout
      const flexContainers = container.querySelectorAll('.flex');
      expect(flexContainers.length).toBeGreaterThan(0);

      // Verify responsive flex classes
      const responsiveFlexContainers = container.querySelectorAll('[class*="sm:flex-row"]');
      expect(responsiveFlexContainers.length).toBeGreaterThan(0);
    });
  });
});
