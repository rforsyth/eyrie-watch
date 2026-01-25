import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import HomePage from '../src/pages/home-page';
import { ImportType } from '../src/types/electron';

/**
 * Unit Tests for HomePage Component
 *
 * These tests verify that HomePage uses Card, Button, and Chip components,
 * displays data freshness banner correctly, and does not use old CSS classes.
 */

// Mock the electronAPI
const mockElectronAPI = {
  scouts: {
    getAll: vi.fn(),
  },
  import: {
    getDataFreshness: vi.fn(),
  },
};

beforeEach(() => {
  // Setup window.electronAPI mock
  (window as unknown as { electronAPI: typeof mockElectronAPI }).electronAPI = mockElectronAPI;

  // Reset mock call counts
  vi.clearAllMocks();
});

/**
 * Helper function to render HomePage with Router
 */
const renderHomePage = () => {
  const result = render(
    <BrowserRouter>
      <HomePage />
    </BrowserRouter>
  );
  return result;
};

describe('HomePage - Unit Tests', () => {
  /**
   * Test that HomePage uses Card components
   * Validates: Requirement 5.1
   */
  describe('Card Component Usage', () => {
    it('should use Card component for welcome screen', async () => {
      // Mock empty scout list
      mockElectronAPI.scouts.getAll.mockResolvedValue([]);
      mockElectronAPI.import.getDataFreshness.mockResolvedValue({
        [ImportType.SCOUT_LIST]: null,
        [ImportType.SCOUT_RANK_REQUIREMENTS]: null,
        [ImportType.SCOUT_MERIT_BADGE_HISTORY]: null,
        [ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS]: null,
        [ImportType.SCOUT_SERVICE_LOG]: null,
        [ImportType.SCOUT_LEADERSHIP_LOG]: null,
      });

      const { container } = renderHomePage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout data...')).toBeFalsy();
      });

      // Verify Card components are rendered (they have specific Tailwind classes)
      const cards = container.querySelectorAll(
        '.rounded-xl.border.border-border.bg-surface.shadow-soft'
      );
      expect(cards.length).toBeGreaterThan(0);

      // Verify welcome content is present
      expect(screen.getByText('Welcome to EyrieWatch')).toBeTruthy();
      expect(screen.getByText('📊 Import Your Data')).toBeTruthy();
    });

    it('should use Card component for data freshness banner', async () => {
      // Mock scout list with data
      mockElectronAPI.scouts.getAll.mockResolvedValue([
        {
          id: '1',
          name: 'Test Scout',
          currentRank: 'Star',
          age: 14,
          daysTo18: 1460,
          rankRequirementsCompleted: 5,
          rankRequirementsTotal: 7,
          porDaysCompleted: 30,
          porDaysRequired: 120,
          meritBadgesCompleted: 10,
          meritBadgesRequired: 21,
          serviceHoursCompleted: 5,
          serviceHoursRequired: 6,
          needsAttention: false,
        },
      ]);
      mockElectronAPI.import.getDataFreshness.mockResolvedValue({
        [ImportType.SCOUT_LIST]: 0,
        [ImportType.SCOUT_RANK_REQUIREMENTS]: 0,
        [ImportType.SCOUT_MERIT_BADGE_HISTORY]: 0,
        [ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS]: 0,
        [ImportType.SCOUT_SERVICE_LOG]: 0,
        [ImportType.SCOUT_LEADERSHIP_LOG]: 0,
      });

      const { container } = renderHomePage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout data...')).toBeFalsy();
      });

      // Verify Card components are rendered
      const cards = container.querySelectorAll(
        '.rounded-xl.border.border-border.bg-surface.shadow-soft'
      );
      expect(cards.length).toBeGreaterThan(0);

      // Verify data freshness banner is present
      expect(screen.getByText('📅')).toBeTruthy();
      const freshnessTexts = screen.getAllByText('Data updated today');
      expect(freshnessTexts.length).toBeGreaterThan(0);
    });

    it('should use Card component for scout table container', async () => {
      // Mock scout list with data
      mockElectronAPI.scouts.getAll.mockResolvedValue([
        {
          id: '1',
          name: 'Test Scout',
          currentRank: 'Star',
          age: 14,
          daysTo18: 1460,
          rankRequirementsCompleted: 5,
          rankRequirementsTotal: 7,
          porDaysCompleted: 30,
          porDaysRequired: 120,
          meritBadgesCompleted: 10,
          meritBadgesRequired: 21,
          serviceHoursCompleted: 5,
          serviceHoursRequired: 6,
          needsAttention: false,
        },
      ]);
      mockElectronAPI.import.getDataFreshness.mockResolvedValue({
        [ImportType.SCOUT_LIST]: 0,
        [ImportType.SCOUT_RANK_REQUIREMENTS]: 0,
        [ImportType.SCOUT_MERIT_BADGE_HISTORY]: 0,
        [ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS]: 0,
        [ImportType.SCOUT_SERVICE_LOG]: 0,
        [ImportType.SCOUT_LEADERSHIP_LOG]: 0,
      });

      const { container } = renderHomePage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout data...')).toBeFalsy();
      });

      // Verify table is inside a Card component
      const table = container.querySelector('table');
      expect(table).toBeTruthy();

      // The table should be inside a Card (element with Card classes)
      const cardParent = table?.closest('.rounded-xl.border.border-border.bg-surface.shadow-soft');
      expect(cardParent).toBeTruthy();
    });

    it('should use Card component for legend', async () => {
      // Mock scout list with data
      mockElectronAPI.scouts.getAll.mockResolvedValue([
        {
          id: '1',
          name: 'Test Scout',
          currentRank: 'Star',
          age: 14,
          daysTo18: 1460,
          rankRequirementsCompleted: 5,
          rankRequirementsTotal: 7,
          porDaysCompleted: 30,
          porDaysRequired: 120,
          meritBadgesCompleted: 10,
          meritBadgesRequired: 21,
          serviceHoursCompleted: 5,
          serviceHoursRequired: 6,
          needsAttention: false,
        },
      ]);
      mockElectronAPI.import.getDataFreshness.mockResolvedValue({
        [ImportType.SCOUT_LIST]: 0,
        [ImportType.SCOUT_RANK_REQUIREMENTS]: 0,
        [ImportType.SCOUT_MERIT_BADGE_HISTORY]: 0,
        [ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS]: 0,
        [ImportType.SCOUT_SERVICE_LOG]: 0,
        [ImportType.SCOUT_LEADERSHIP_LOG]: 0,
      });

      const { container: _container } = renderHomePage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout data...')).toBeFalsy();
      });

      // Verify legend is present
      expect(screen.getByText('Legend')).toBeTruthy();
      expect(screen.getByText(/Yellow text/)).toBeTruthy();
    });
  });

  /**
   * Test that HomePage uses Button components
   * Validates: Requirement 5.2
   */
  describe('Button Component Usage', () => {
    it('should use Button component for "Go to Data Import" action', async () => {
      // Mock empty scout list
      mockElectronAPI.scouts.getAll.mockResolvedValue([]);
      mockElectronAPI.import.getDataFreshness.mockResolvedValue({
        [ImportType.SCOUT_LIST]: null,
        [ImportType.SCOUT_RANK_REQUIREMENTS]: null,
        [ImportType.SCOUT_MERIT_BADGE_HISTORY]: null,
        [ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS]: null,
        [ImportType.SCOUT_SERVICE_LOG]: null,
        [ImportType.SCOUT_LEADERSHIP_LOG]: null,
      });

      const { container } = renderHomePage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout data...')).toBeFalsy();
      });

      // Verify Button component is used (has Button component classes)
      const button = container.querySelector(
        'button.inline-flex.items-center.justify-center.gap-2.rounded-lg'
      );
      expect(button).toBeTruthy();
      expect(button?.textContent).toContain('Go to Data Import');

      // Verify it has primary variant classes
      expect(button?.className).toContain('bg-brand');
      expect(button?.className).toContain('text-ink');
    });

    it('should use Button component for "Update Data" action', async () => {
      // Mock scout list with data
      mockElectronAPI.scouts.getAll.mockResolvedValue([
        {
          id: '1',
          name: 'Test Scout',
          currentRank: 'Star',
          age: 14,
          daysTo18: 1460,
          rankRequirementsCompleted: 5,
          rankRequirementsTotal: 7,
          porDaysCompleted: 30,
          porDaysRequired: 120,
          meritBadgesCompleted: 10,
          meritBadgesRequired: 21,
          serviceHoursCompleted: 5,
          serviceHoursRequired: 6,
          needsAttention: false,
        },
      ]);
      mockElectronAPI.import.getDataFreshness.mockResolvedValue({
        [ImportType.SCOUT_LIST]: 5,
        [ImportType.SCOUT_RANK_REQUIREMENTS]: 5,
        [ImportType.SCOUT_MERIT_BADGE_HISTORY]: 5,
        [ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS]: 5,
        [ImportType.SCOUT_SERVICE_LOG]: 5,
        [ImportType.SCOUT_LEADERSHIP_LOG]: 5,
      });

      const { container: _container } = renderHomePage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout data...')).toBeFalsy();
      });

      // Verify Button component is used for Update Data
      const button = screen.getByText('Update Data →').closest('button');
      expect(button).toBeTruthy();

      // Verify it has secondary variant classes
      expect(button?.className).toContain('bg-surface');
      expect(button?.className).toContain('text-text');
      expect(button?.className).toContain('border');
    });
  });

  /**
   * Test that HomePage uses Chip components for status indicators
   * Validates: Requirement 5.3
   */
  describe('Chip Component Usage', () => {
    it('should use Chip component for data freshness - today (ok tone)', async () => {
      // Mock scout list with data
      mockElectronAPI.scouts.getAll.mockResolvedValue([
        {
          id: '1',
          name: 'Test Scout',
          currentRank: 'Star',
          age: 14,
          daysTo18: 1460,
          rankRequirementsCompleted: 5,
          rankRequirementsTotal: 7,
          porDaysCompleted: 30,
          porDaysRequired: 120,
          meritBadgesCompleted: 10,
          meritBadgesRequired: 21,
          serviceHoursCompleted: 5,
          serviceHoursRequired: 6,
          needsAttention: false,
        },
      ]);
      mockElectronAPI.import.getDataFreshness.mockResolvedValue({
        [ImportType.SCOUT_LIST]: 0,
        [ImportType.SCOUT_RANK_REQUIREMENTS]: 0,
        [ImportType.SCOUT_MERIT_BADGE_HISTORY]: 0,
        [ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS]: 0,
        [ImportType.SCOUT_SERVICE_LOG]: 0,
        [ImportType.SCOUT_LEADERSHIP_LOG]: 0,
      });

      const { container } = renderHomePage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout data...')).toBeFalsy();
      });

      // Verify Chip component is used (has Chip component classes)
      const chip = container.querySelector('span.inline-flex.items-center.rounded-full.border');
      expect(chip).toBeTruthy();

      // Verify it has ok tone classes
      expect(chip?.className).toContain('border-ok/30');
      expect(chip?.className).toContain('bg-ok/10');
      expect(chip?.className).toContain('text-ok');
    });

    it('should use Chip component for data freshness - moderate (warn tone)', async () => {
      // Mock scout list with data
      mockElectronAPI.scouts.getAll.mockResolvedValue([
        {
          id: '1',
          name: 'Test Scout',
          currentRank: 'Star',
          age: 14,
          daysTo18: 1460,
          rankRequirementsCompleted: 5,
          rankRequirementsTotal: 7,
          porDaysCompleted: 30,
          porDaysRequired: 120,
          meritBadgesCompleted: 10,
          meritBadgesRequired: 21,
          serviceHoursCompleted: 5,
          serviceHoursRequired: 6,
          needsAttention: false,
        },
      ]);
      mockElectronAPI.import.getDataFreshness.mockResolvedValue({
        [ImportType.SCOUT_LIST]: 15,
        [ImportType.SCOUT_RANK_REQUIREMENTS]: 15,
        [ImportType.SCOUT_MERIT_BADGE_HISTORY]: 15,
        [ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS]: 15,
        [ImportType.SCOUT_SERVICE_LOG]: 15,
        [ImportType.SCOUT_LEADERSHIP_LOG]: 15,
      });

      const { container } = renderHomePage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout data...')).toBeFalsy();
      });

      // Verify Chip component is used with warn tone
      const chip = container.querySelector('span.inline-flex.items-center.rounded-full.border');
      expect(chip).toBeTruthy();

      // Verify it has warn tone classes
      expect(chip?.className).toContain('border-warn/30');
      expect(chip?.className).toContain('bg-warn/10');
      expect(chip?.className).toContain('text-warn');
    });

    it('should use Chip component for data freshness - stale (danger tone)', async () => {
      // Mock scout list with data
      mockElectronAPI.scouts.getAll.mockResolvedValue([
        {
          id: '1',
          name: 'Test Scout',
          currentRank: 'Star',
          age: 14,
          daysTo18: 1460,
          rankRequirementsCompleted: 5,
          rankRequirementsTotal: 7,
          porDaysCompleted: 30,
          porDaysRequired: 120,
          meritBadgesCompleted: 10,
          meritBadgesRequired: 21,
          serviceHoursCompleted: 5,
          serviceHoursRequired: 6,
          needsAttention: false,
        },
      ]);
      mockElectronAPI.import.getDataFreshness.mockResolvedValue({
        [ImportType.SCOUT_LIST]: 45,
        [ImportType.SCOUT_RANK_REQUIREMENTS]: 45,
        [ImportType.SCOUT_MERIT_BADGE_HISTORY]: 45,
        [ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS]: 45,
        [ImportType.SCOUT_SERVICE_LOG]: 45,
        [ImportType.SCOUT_LEADERSHIP_LOG]: 45,
      });

      const { container } = renderHomePage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout data...')).toBeFalsy();
      });

      // Verify Chip component is used with danger tone
      const chip = container.querySelector('span.inline-flex.items-center.rounded-full.border');
      expect(chip).toBeTruthy();

      // Verify it has danger tone classes
      expect(chip?.className).toContain('border-danger/30');
      expect(chip?.className).toContain('bg-danger/10');
      expect(chip?.className).toContain('text-danger');
    });
  });

  /**
   * Test that data freshness banner renders correctly
   * Validates: Requirement 5.4
   */
  describe('Data Freshness Banner', () => {
    it('should display data freshness banner when scouts exist', async () => {
      // Mock scout list with data
      mockElectronAPI.scouts.getAll.mockResolvedValue([
        {
          id: '1',
          name: 'Test Scout',
          currentRank: 'Star',
          age: 14,
          daysTo18: 1460,
          rankRequirementsCompleted: 5,
          rankRequirementsTotal: 7,
          porDaysCompleted: 30,
          porDaysRequired: 120,
          meritBadgesCompleted: 10,
          meritBadgesRequired: 21,
          serviceHoursCompleted: 5,
          serviceHoursRequired: 6,
          needsAttention: false,
        },
      ]);
      mockElectronAPI.import.getDataFreshness.mockResolvedValue({
        [ImportType.SCOUT_LIST]: 0,
        [ImportType.SCOUT_RANK_REQUIREMENTS]: 0,
        [ImportType.SCOUT_MERIT_BADGE_HISTORY]: 0,
        [ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS]: 0,
        [ImportType.SCOUT_SERVICE_LOG]: 0,
        [ImportType.SCOUT_LEADERSHIP_LOG]: 0,
      });

      const { container: _container } = renderHomePage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout data...')).toBeFalsy();
      });

      // Verify data freshness banner elements are present
      expect(screen.getByText('📅')).toBeTruthy();
      const freshnessTexts = screen.getAllByText('Data updated today');
      expect(freshnessTexts.length).toBeGreaterThan(0);
      expect(screen.getByText('Update Data →')).toBeTruthy();
    });

    it('should display correct freshness text for different time periods', async () => {
      // Mock scout list with data
      mockElectronAPI.scouts.getAll.mockResolvedValue([
        {
          id: '1',
          name: 'Test Scout',
          currentRank: 'Star',
          age: 14,
          daysTo18: 1460,
          rankRequirementsCompleted: 5,
          rankRequirementsTotal: 7,
          porDaysCompleted: 30,
          porDaysRequired: 120,
          meritBadgesCompleted: 10,
          meritBadgesRequired: 21,
          serviceHoursCompleted: 5,
          serviceHoursRequired: 6,
          needsAttention: false,
        },
      ]);
      mockElectronAPI.import.getDataFreshness.mockResolvedValue({
        [ImportType.SCOUT_LIST]: 5,
        [ImportType.SCOUT_RANK_REQUIREMENTS]: 5,
        [ImportType.SCOUT_MERIT_BADGE_HISTORY]: 5,
        [ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS]: 5,
        [ImportType.SCOUT_SERVICE_LOG]: 5,
        [ImportType.SCOUT_LEADERSHIP_LOG]: 5,
      });

      const { container: _container } = renderHomePage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout data...')).toBeFalsy();
      });

      // Verify freshness text
      const freshnessTexts = screen.getAllByText('Data updated 5 days ago');
      expect(freshnessTexts.length).toBeGreaterThan(0);
    });
  });

  /**
   * Test that no old CSS classes are present
   * Validates: Requirement 5.5
   */
  describe('No Old CSS Classes', () => {
    it('should not use old CSS class "home-page"', async () => {
      // Mock scout list with data
      mockElectronAPI.scouts.getAll.mockResolvedValue([
        {
          id: '1',
          name: 'Test Scout',
          currentRank: 'Star',
          age: 14,
          daysTo18: 1460,
          rankRequirementsCompleted: 5,
          rankRequirementsTotal: 7,
          porDaysCompleted: 30,
          porDaysRequired: 120,
          meritBadgesCompleted: 10,
          meritBadgesRequired: 21,
          serviceHoursCompleted: 5,
          serviceHoursRequired: 6,
          needsAttention: false,
        },
      ]);
      mockElectronAPI.import.getDataFreshness.mockResolvedValue({
        [ImportType.SCOUT_LIST]: 0,
        [ImportType.SCOUT_RANK_REQUIREMENTS]: 0,
        [ImportType.SCOUT_MERIT_BADGE_HISTORY]: 0,
        [ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS]: 0,
        [ImportType.SCOUT_SERVICE_LOG]: 0,
        [ImportType.SCOUT_LEADERSHIP_LOG]: 0,
      });

      const { container } = renderHomePage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout data...')).toBeFalsy();
      });

      // Verify old CSS classes are not present
      expect(container.querySelector('.home-page')).toBeFalsy();
      expect(container.querySelector('.welcome-screen')).toBeFalsy();
      expect(container.querySelector('.welcome-card')).toBeFalsy();
      expect(container.querySelector('.import-button-large')).toBeFalsy();
      expect(container.querySelector('.freshness-today')).toBeFalsy();
      expect(container.querySelector('.freshness-recent')).toBeFalsy();
      expect(container.querySelector('.freshness-moderate')).toBeFalsy();
      expect(container.querySelector('.freshness-stale')).toBeFalsy();
      expect(container.querySelector('.freshness-never')).toBeFalsy();
      expect(container.querySelector('.data-freshness-banner')).toBeFalsy();
      expect(container.querySelector('.scout-table')).toBeFalsy();
      expect(container.querySelector('.table-container')).toBeFalsy();
      expect(container.querySelector('.legend')).toBeFalsy();
    });

    it('should use Tailwind utility classes instead of old CSS classes', async () => {
      // Mock scout list with data
      mockElectronAPI.scouts.getAll.mockResolvedValue([
        {
          id: '1',
          name: 'Test Scout',
          currentRank: 'Star',
          age: 14,
          daysTo18: 1460,
          rankRequirementsCompleted: 5,
          rankRequirementsTotal: 7,
          porDaysCompleted: 30,
          porDaysRequired: 120,
          meritBadgesCompleted: 10,
          meritBadgesRequired: 21,
          serviceHoursCompleted: 5,
          serviceHoursRequired: 6,
          needsAttention: false,
        },
      ]);
      mockElectronAPI.import.getDataFreshness.mockResolvedValue({
        [ImportType.SCOUT_LIST]: 0,
        [ImportType.SCOUT_RANK_REQUIREMENTS]: 0,
        [ImportType.SCOUT_MERIT_BADGE_HISTORY]: 0,
        [ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS]: 0,
        [ImportType.SCOUT_SERVICE_LOG]: 0,
        [ImportType.SCOUT_LEADERSHIP_LOG]: 0,
      });

      const { container } = renderHomePage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout data...')).toBeFalsy();
      });

      // Verify Tailwind utility classes are used
      expect(container.querySelector('.max-w-7xl')).toBeTruthy();
      expect(container.querySelector('.mx-auto')).toBeTruthy();
      expect(container.querySelector('.rounded-xl')).toBeTruthy();
      expect(container.querySelector('.border-border')).toBeTruthy();
      expect(container.querySelector('.bg-surface')).toBeTruthy();
    });
  });
});
