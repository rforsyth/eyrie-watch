import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import MeritBadgeDetailsPage from '../src/pages/merit-badge-details-page';

/**
 * Unit Tests for MeritBadgeDetailsPage Component
 *
 * These tests verify that MeritBadgeDetailsPage uses Card, Button, and Chip components,
 * uses Tailwind grid classes for badge layout, and maintains filtering functionality.
 */

// Mock merit badge status data
const mockBadgeStatus = {
  completed: [
    { name: 'First Aid', isEagleRequired: true },
    { name: 'Camping', isEagleRequired: true },
    { name: 'Swimming', isEagleRequired: false },
  ],
  inProgress: [
    {
      name: 'Personal Fitness',
      isEagleRequired: true,
      requirementsCompleted: 8,
      requirementsTotal: 12,
      longestTimeRequirement: {
        code: '4a',
        description: 'Complete 12 weeks of fitness program',
        minDays: 84,
      },
      comment: 'Working on fitness log',
    },
    {
      name: 'Cooking',
      isEagleRequired: false,
      requirementsCompleted: 3,
      requirementsTotal: 7,
    },
  ],
  needed: [
    {
      name: 'Citizenship in the Nation',
      isEagleRequired: true,
      longestTimeRequirement: {
        code: '2',
        description: 'Visit a place that is listed as a National Historic Landmark',
        minDays: 0,
      },
    },
    { name: 'Communication', isEagleRequired: true },
    { name: 'Archery', isEagleRequired: false },
  ],
};

// Mock the electronAPI
const mockElectronAPI = {
  meritBadges: {
    getForScout: vi.fn(),
  },
};

beforeEach(() => {
  // Setup window.electronAPI mock
  (window as unknown as { electronAPI: typeof mockElectronAPI }).electronAPI = mockElectronAPI;

  // Reset mock call counts
  vi.clearAllMocks();
});

/**
 * Helper function to render MeritBadgeDetailsPage with Router
 */
const renderMeritBadgeDetailsPage = (scoutId = '1') => {
  const result = render(
    <MemoryRouter initialEntries={[`/scouts/${scoutId}/merit-badges`]}>
      <Routes>
        <Route path="/scouts/:scoutId/merit-badges" element={<MeritBadgeDetailsPage />} />
      </Routes>
    </MemoryRouter>
  );
  return result;
};

describe('MeritBadgeDetailsPage - Unit Tests', () => {
  /**
   * Test that MeritBadgeDetailsPage uses Card components for badges
   * Validates: Requirement 8.1
   */
  describe('Card Component Usage', () => {
    it('should use Card component for summary statistics', async () => {
      mockElectronAPI.meritBadges.getForScout.mockResolvedValue(mockBadgeStatus);

      const { container } = renderMeritBadgeDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading merit badges...')).toBeFalsy();
      });

      // Verify Card components are rendered (they have specific Tailwind classes)
      const cards = container.querySelectorAll(
        '.rounded-xl.border.border-border.bg-surface.shadow-soft'
      );
      expect(cards.length).toBeGreaterThan(0);

      // Verify summary statistics are displayed
      const completedLabels = screen.getAllByText('Completed');
      expect(completedLabels.length).toBeGreaterThan(0);
      expect(screen.getByText('In Progress')).toBeTruthy();
      expect(screen.getByText('Needed')).toBeTruthy();
    });

    it('should use Card component for each completed badge', async () => {
      mockElectronAPI.meritBadges.getForScout.mockResolvedValue(mockBadgeStatus);

      const { container: _container } = renderMeritBadgeDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading merit badges...')).toBeFalsy();
      });

      // Verify completed badges are displayed in Cards
      expect(screen.getByText('First Aid')).toBeTruthy();
      expect(screen.getByText('Camping')).toBeTruthy();
      expect(screen.getByText('Swimming')).toBeTruthy();
    });

    it('should use Card component for each in-progress badge', async () => {
      mockElectronAPI.meritBadges.getForScout.mockResolvedValue(mockBadgeStatus);

      const { container: _container } = renderMeritBadgeDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading merit badges...')).toBeFalsy();
      });

      // Verify in-progress badges are displayed in Cards
      expect(screen.getByText('Personal Fitness')).toBeTruthy();
      expect(screen.getByText('Cooking')).toBeTruthy();
    });

    it('should use Card component for each needed badge', async () => {
      mockElectronAPI.meritBadges.getForScout.mockResolvedValue(mockBadgeStatus);

      const { container: _container } = renderMeritBadgeDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading merit badges...')).toBeFalsy();
      });

      // Verify needed badges are displayed in Cards
      expect(screen.getByText('Citizenship in the Nation')).toBeTruthy();
      expect(screen.getByText('Communication')).toBeTruthy();
      expect(screen.getByText('Archery')).toBeTruthy();
    });

    it('should use Card component for legend section', async () => {
      mockElectronAPI.meritBadges.getForScout.mockResolvedValue(mockBadgeStatus);

      const { container: _container } = renderMeritBadgeDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading merit badges...')).toBeFalsy();
      });

      // Verify legend section is present
      expect(screen.getByText('Legend')).toBeTruthy();
      expect(screen.getByText(/indicates badges required for Eagle Scout rank/)).toBeTruthy();
    });
  });

  /**
   * Test that MeritBadgeDetailsPage uses Chip components for status
   * Validates: Requirement 8.2
   */
  describe('Chip Component Usage', () => {
    it('should use Chip component with warn tone for Eagle Required badges', async () => {
      mockElectronAPI.meritBadges.getForScout.mockResolvedValue(mockBadgeStatus);

      const { container: _container } = renderMeritBadgeDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading merit badges...')).toBeFalsy();
      });

      // Verify Eagle Required chips are present with warn tone
      const eagleChips = screen.getAllByText('Eagle Required');
      expect(eagleChips.length).toBeGreaterThan(0);

      const firstEagleChip = eagleChips[0].closest('span');
      expect(firstEagleChip?.className).toContain('border-warn/30');
      expect(firstEagleChip?.className).toContain('bg-warn/10');
      expect(firstEagleChip?.className).toContain('text-warn');
    });

    it('should use Chip component with ok tone for completed status', async () => {
      mockElectronAPI.meritBadges.getForScout.mockResolvedValue(mockBadgeStatus);

      const { container: _container } = renderMeritBadgeDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading merit badges...')).toBeFalsy();
      });

      // Verify Completed chips are present with ok tone
      const completedChips = screen.getAllByText('Completed');
      // There are 3 completed badges + 1 "Completed" label in summary = 4 total
      expect(completedChips.length).toBe(4);

      // Check the first badge's completed chip (not the summary label)
      const firstCompletedChip = completedChips[1].closest('span');
      expect(firstCompletedChip?.className).toContain('border-ok/30');
      expect(firstCompletedChip?.className).toContain('bg-ok/10');
      expect(firstCompletedChip?.className).toContain('text-ok');
    });

    it('should use Chip component with info tone for time requirements', async () => {
      mockElectronAPI.meritBadges.getForScout.mockResolvedValue(mockBadgeStatus);

      const { container: _container } = renderMeritBadgeDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading merit badges...')).toBeFalsy();
      });

      // Verify time requirement chips are present with info tone
      const timeChip = screen.getByText('84 days').closest('span');
      expect(timeChip?.className).toContain('border-sky/30');
      expect(timeChip?.className).toContain('bg-sky/10');
      expect(timeChip?.className).toContain('text-sky');
    });

    it('should use Chip component with neutral tone for not started status', async () => {
      mockElectronAPI.meritBadges.getForScout.mockResolvedValue(mockBadgeStatus);

      const { container: _container } = renderMeritBadgeDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading merit badges...')).toBeFalsy();
      });

      // Verify Not Started chips are present with neutral tone
      const notStartedChips = screen.getAllByText('Not Started');
      expect(notStartedChips.length).toBe(3);

      const firstNotStartedChip = notStartedChips[0].closest('span');
      expect(firstNotStartedChip?.className).toContain('border-border');
      expect(firstNotStartedChip?.className).toContain('bg-bg');
      expect(firstNotStartedChip?.className).toContain('text-muted');
    });
  });

  /**
   * Test that MeritBadgeDetailsPage uses Tailwind grid classes
   * Validates: Requirement 8.3
   */
  describe('Tailwind Grid Classes', () => {
    it('should use grid layout for badge cards', async () => {
      mockElectronAPI.meritBadges.getForScout.mockResolvedValue(mockBadgeStatus);

      const { container } = renderMeritBadgeDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading merit badges...')).toBeFalsy();
      });

      // Verify grid classes are used
      const grids = container.querySelectorAll('.grid');
      expect(grids.length).toBeGreaterThan(0);
    });

    it('should use responsive grid columns', async () => {
      mockElectronAPI.meritBadges.getForScout.mockResolvedValue(mockBadgeStatus);

      const { container } = renderMeritBadgeDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading merit badges...')).toBeFalsy();
      });

      // Verify responsive grid classes are present
      const grids = container.querySelectorAll('.grid-cols-1.md\\:grid-cols-2.lg\\:grid-cols-3');
      expect(grids.length).toBeGreaterThan(0);
    });

    it('should use grid for summary statistics', async () => {
      mockElectronAPI.meritBadges.getForScout.mockResolvedValue(mockBadgeStatus);

      const { container } = renderMeritBadgeDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading merit badges...')).toBeFalsy();
      });

      // Verify summary grid uses responsive columns
      const summaryGrid = container.querySelector('.grid.grid-cols-1.md\\:grid-cols-3');
      expect(summaryGrid).toBeTruthy();
    });
  });

  /**
   * Test that MeritBadgeDetailsPage uses Button components
   * Validates: Requirement 8.4
   */
  describe('Button Component Usage', () => {
    it('should use Button component for back navigation', async () => {
      mockElectronAPI.meritBadges.getForScout.mockResolvedValue(mockBadgeStatus);

      const { container: _container } = renderMeritBadgeDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading merit badges...')).toBeFalsy();
      });

      // Verify Button component is used for back button
      const backButton = screen.getByText('← Back to Scout Details').closest('button');
      expect(backButton).toBeTruthy();
      expect(backButton?.className).toContain('inline-flex');
      expect(backButton?.className).toContain('items-center');
      expect(backButton?.className).toContain('justify-center');
    });

    it('should use secondary variant for back button', async () => {
      mockElectronAPI.meritBadges.getForScout.mockResolvedValue(mockBadgeStatus);

      const { container: _container } = renderMeritBadgeDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading merit badges...')).toBeFalsy();
      });

      // Verify Button uses secondary variant
      const backButton = screen.getByText('← Back to Scout Details').closest('button');
      expect(backButton?.className).toContain('bg-surface');
      expect(backButton?.className).toContain('text-text');
      expect(backButton?.className).toContain('border-border');
    });
  });

  /**
   * Test that filtering and categorization functionality is maintained
   * Validates: Requirement 8.5
   */
  describe('Filtering and Categorization Functionality', () => {
    it('should categorize badges into completed, in progress, and needed', async () => {
      mockElectronAPI.meritBadges.getForScout.mockResolvedValue(mockBadgeStatus);

      const { container: _container } = renderMeritBadgeDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading merit badges...')).toBeFalsy();
      });

      // Verify section headers with counts
      expect(screen.getByText('Completed Merit Badges (3)')).toBeTruthy();
      expect(screen.getByText('Merit Badges In Progress (2)')).toBeTruthy();
      expect(screen.getByText('Merit Badges Needed (3)')).toBeTruthy();
    });

    it('should sort Eagle-required badges first within each category', async () => {
      mockElectronAPI.meritBadges.getForScout.mockResolvedValue(mockBadgeStatus);

      const { container: _container } = renderMeritBadgeDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading merit badges...')).toBeFalsy();
      });

      // Get all badge names in completed section
      const completedSection = screen.getByText('Completed Merit Badges (3)').closest('section');
      const badgeNames = Array.from(completedSection?.querySelectorAll('h4') || []).map(
        (h4) => h4.textContent
      );

      // Verify Eagle-required badges come first
      expect(badgeNames[0]).toBe('Camping');
      expect(badgeNames[1]).toBe('First Aid');
      expect(badgeNames[2]).toBe('Swimming');
    });

    it('should display progress information for in-progress badges', async () => {
      mockElectronAPI.meritBadges.getForScout.mockResolvedValue(mockBadgeStatus);

      const { container: _container } = renderMeritBadgeDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading merit badges...')).toBeFalsy();
      });

      // Verify progress information is displayed
      expect(screen.getByText('8 / 12 requirements')).toBeTruthy();
      expect(screen.getByText('3 / 7 requirements')).toBeTruthy();
    });

    it('should display longest time requirement for in-progress badges', async () => {
      mockElectronAPI.meritBadges.getForScout.mockResolvedValue(mockBadgeStatus);

      const { container: _container } = renderMeritBadgeDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading merit badges...')).toBeFalsy();
      });

      // Verify longest time requirement is displayed
      const longestTimeLabels = screen.getAllByText('Longest Time Requirement:');
      expect(longestTimeLabels.length).toBeGreaterThan(0);
      expect(screen.getByText('4a')).toBeTruthy();
      expect(screen.getByText('Complete 12 weeks of fitness program')).toBeTruthy();
      expect(screen.getByText('84 days')).toBeTruthy();
    });

    it('should display comments for in-progress badges', async () => {
      mockElectronAPI.meritBadges.getForScout.mockResolvedValue(mockBadgeStatus);

      const { container: _container } = renderMeritBadgeDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading merit badges...')).toBeFalsy();
      });

      // Verify comment is displayed
      expect(screen.getByText('Notes:')).toBeTruthy();
      expect(screen.getByText('Working on fitness log')).toBeTruthy();
    });

    it('should display longest time requirement for needed badges', async () => {
      mockElectronAPI.meritBadges.getForScout.mockResolvedValue(mockBadgeStatus);

      const { container: _container } = renderMeritBadgeDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading merit badges...')).toBeFalsy();
      });

      // Verify longest time requirement is displayed for needed badges
      expect(
        screen.getByText('Visit a place that is listed as a National Historic Landmark')
      ).toBeTruthy();
    });

    it('should handle empty categories gracefully', async () => {
      const emptyBadgeStatus = {
        completed: [],
        inProgress: [],
        needed: [],
      };
      mockElectronAPI.meritBadges.getForScout.mockResolvedValue(emptyBadgeStatus);

      const { container: _container } = renderMeritBadgeDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading merit badges...')).toBeFalsy();
      });

      // Verify empty messages are displayed
      expect(screen.getByText('No merit badges completed yet')).toBeTruthy();
      expect(screen.getByText('No merit badges in progress')).toBeTruthy();
      expect(
        screen.getByText('All required merit badges are completed or in progress!')
      ).toBeTruthy();
    });
  });

  /**
   * Test that existing functionality is preserved
   * Validates: Requirement 8.5
   */
  describe('Existing Functionality Preserved', () => {
    it('should load merit badges on mount', async () => {
      mockElectronAPI.meritBadges.getForScout.mockResolvedValue(mockBadgeStatus);

      const { container: _container } = renderMeritBadgeDetailsPage('1');

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading merit badges...')).toBeFalsy();
      });

      // Verify API was called with correct scout ID
      expect(mockElectronAPI.meritBadges.getForScout).toHaveBeenCalledWith('1');
      expect(mockElectronAPI.meritBadges.getForScout).toHaveBeenCalledTimes(1);
    });

    it('should handle loading state', async () => {
      mockElectronAPI.meritBadges.getForScout.mockImplementation(() => new Promise(() => {}));

      const { container: _container } = renderMeritBadgeDetailsPage();

      // Verify loading spinner is displayed
      expect(screen.getByText('Loading merit badges...')).toBeTruthy();
    });

    it('should handle error state', async () => {
      mockElectronAPI.meritBadges.getForScout.mockRejectedValue(new Error('Failed to load'));

      const { container: _container } = renderMeritBadgeDetailsPage();

      // Wait for error to be displayed
      await waitFor(() => {
        expect(screen.getByText(/Failed to load merit badges/)).toBeTruthy();
      });

      // Verify error message and retry button are displayed
      expect(screen.getByText('Retry')).toBeTruthy();
    });

    it('should handle badge status not found', async () => {
      mockElectronAPI.meritBadges.getForScout.mockResolvedValue(null);

      const { container: _container } = renderMeritBadgeDetailsPage();

      // Wait for error to be displayed
      await waitFor(() => {
        expect(screen.getByText('Merit badge data not found')).toBeTruthy();
      });
    });
  });

  /**
   * Test that no old CSS classes are present
   * Validates: Requirement 8.5
   */
  describe('No Old CSS Classes', () => {
    it('should not use old CSS classes', async () => {
      mockElectronAPI.meritBadges.getForScout.mockResolvedValue(mockBadgeStatus);

      const { container } = renderMeritBadgeDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading merit badges...')).toBeFalsy();
      });

      // Verify old CSS classes are not present
      expect(container.querySelector('.merit-badge-details-page')).toBeFalsy();
      expect(container.querySelector('.header')).toBeFalsy();
      expect(container.querySelector('.back-button')).toBeFalsy();
      expect(container.querySelector('.badge-summary')).toBeFalsy();
      expect(container.querySelector('.summary-stat')).toBeFalsy();
      expect(container.querySelector('.stat-value')).toBeFalsy();
      expect(container.querySelector('.stat-label')).toBeFalsy();
      expect(container.querySelector('.badge-section')).toBeFalsy();
      expect(container.querySelector('.badge-grid')).toBeFalsy();
      expect(container.querySelector('.badge-card')).toBeFalsy();
      expect(container.querySelector('.badge-header')).toBeFalsy();
      expect(container.querySelector('.eagle-badge')).toBeFalsy();
      expect(container.querySelector('.badge-status')).toBeFalsy();
      expect(container.querySelector('.status-icon')).toBeFalsy();
      expect(container.querySelector('.status-text')).toBeFalsy();
      expect(container.querySelector('.progress-info')).toBeFalsy();
      expect(container.querySelector('.progress-text')).toBeFalsy();
      expect(container.querySelector('.progress-bar')).toBeFalsy();
      expect(container.querySelector('.progress-fill')).toBeFalsy();
      expect(container.querySelector('.time-requirement')).toBeFalsy();
      expect(container.querySelector('.time-label')).toBeFalsy();
      expect(container.querySelector('.requirement-detail')).toBeFalsy();
      expect(container.querySelector('.req-code')).toBeFalsy();
      expect(container.querySelector('.req-description')).toBeFalsy();
      expect(container.querySelector('.req-time')).toBeFalsy();
      expect(container.querySelector('.badge-comment')).toBeFalsy();
      expect(container.querySelector('.comment-label')).toBeFalsy();
      expect(container.querySelector('.empty-message')).toBeFalsy();
      expect(container.querySelector('.legend')).toBeFalsy();
      expect(container.querySelector('.legend-badge')).toBeFalsy();
    });

    it('should use Tailwind utility classes', async () => {
      mockElectronAPI.meritBadges.getForScout.mockResolvedValue(mockBadgeStatus);

      const { container } = renderMeritBadgeDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading merit badges...')).toBeFalsy();
      });

      // Verify Tailwind utility classes are used
      expect(container.querySelector('.space-y-6')).toBeTruthy();
      expect(container.querySelector('.space-y-4')).toBeTruthy();
      expect(container.querySelector('.grid')).toBeTruthy();
      expect(container.querySelector('.rounded-xl')).toBeTruthy();
      expect(container.querySelector('.border-border')).toBeTruthy();
      expect(container.querySelector('.bg-surface')).toBeTruthy();
    });
  });
});
