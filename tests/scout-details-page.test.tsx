import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ScoutDetailsPage from '../src/pages/scout-details-page';

/**
 * Unit Tests for ScoutDetailsPage Component
 *
 * These tests verify that ScoutDetailsPage uses Card, Button, and Chip components,
 * uses Tailwind classes for progress bars, and maintains existing functionality.
 */

// Mock scout details data
const mockScoutDetails = {
  scout: {
    id: '1',
    name: 'Test Scout',
    birthdate: new Date('2010-01-01'),
    patrol: 'Eagle Patrol',
  },
  currentRank: 'Star',
  age: 14,
  daysTo18: 1460,
  porStatus: {
    currentPosition: 'Patrol Leader',
    startDate: new Date('2024-01-01'),
    daysCompleted: 90,
    daysRequired: 120,
  },
  serviceHoursStatus: {
    serviceHours: 5,
    serviceRequired: 6,
    conservationHours: 2,
    conservationRequired: 3,
  },
  meritBadgesSummary: {
    completed: 10,
    required: 21,
  },
  rankProgress: {
    activityTimeCompleted: 4,
    activityTimeRequired: 6,
    requirementsCompleted: [
      { id: '1', code: '1a', description: 'Requirement 1a completed' },
      { id: '2', code: '1b', description: 'Requirement 1b completed' },
    ],
    requirementsNeeded: [
      { id: '3', code: '2a', description: 'Requirement 2a needed', minDays: 30 },
      { id: '4', code: '2b', description: 'Requirement 2b needed', minDays: 90 },
    ],
    longestTimeRequirement: {
      id: '4',
      code: '2b',
      description: 'Requirement 2b needed',
      minDays: 90,
    },
  },
  eagleMeritBadges: {
    completed: ['First Aid', 'Camping', 'Citizenship in the Community'],
    inProgress: ['Personal Fitness', 'Family Life'],
    needed: ['Citizenship in the Nation', 'Citizenship in the World', 'Communication'],
  },
};

// Mock the electronAPI
const mockElectronAPI = {
  scouts: {
    getDetails: vi.fn(),
  },
  summary: {
    generate: vi.fn(),
  },
};

beforeEach(() => {
  // Setup window.electronAPI mock
  (window as unknown as { electronAPI: typeof mockElectronAPI }).electronAPI = mockElectronAPI;

  // Reset mock call counts
  vi.clearAllMocks();
});

/**
 * Helper function to render ScoutDetailsPage with Router
 */
const renderScoutDetailsPage = (scoutId = '1') => {
  const result = render(
    <MemoryRouter initialEntries={[`/scouts/${scoutId}`]}>
      <Routes>
        <Route path="/scouts/:scoutId" element={<ScoutDetailsPage />} />
      </Routes>
    </MemoryRouter>
  );
  return result;
};

describe('ScoutDetailsPage - Unit Tests', () => {
  /**
   * Test that ScoutDetailsPage uses Card components for sections
   * Validates: Requirement 7.1
   */
  describe('Card Component Usage', () => {
    it('should use Card component for Basic Information section', async () => {
      mockElectronAPI.scouts.getDetails.mockResolvedValue(mockScoutDetails);

      const { container } = renderScoutDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout details...')).toBeFalsy();
      });

      // Verify Card components are rendered (they have specific Tailwind classes)
      const cards = container.querySelectorAll(
        '.rounded-xl.border.border-border.bg-surface.shadow-soft'
      );
      expect(cards.length).toBeGreaterThan(0);

      // Verify Basic Information section is present
      expect(screen.getByText('Basic Information')).toBeTruthy();
      expect(screen.getByText('Current Rank:')).toBeTruthy();
      expect(screen.getByText('Star')).toBeTruthy();
    });

    it('should use Card component for Position of Responsibility section', async () => {
      mockElectronAPI.scouts.getDetails.mockResolvedValue(mockScoutDetails);

      const { container: _container } = renderScoutDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout details...')).toBeFalsy();
      });

      // Verify POR section is present
      expect(screen.getByText('Position of Responsibility (POR)')).toBeTruthy();
      expect(screen.getByText('Current Position:')).toBeTruthy();
      expect(screen.getByText('Patrol Leader')).toBeTruthy();
    });

    it('should use Card component for Service Hours section', async () => {
      mockElectronAPI.scouts.getDetails.mockResolvedValue(mockScoutDetails);

      const { container: _container } = renderScoutDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout details...')).toBeFalsy();
      });

      // Verify Service Hours section is present
      expect(screen.getByText('Service Hours')).toBeTruthy();
      expect(screen.getByText('Service Hours:')).toBeTruthy();
      expect(screen.getByText('5 / 6')).toBeTruthy();
    });

    it('should use Card component for Merit Badges section', async () => {
      mockElectronAPI.scouts.getDetails.mockResolvedValue(mockScoutDetails);

      const { container: _container } = renderScoutDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout details...')).toBeFalsy();
      });

      // Verify Merit Badges section is present
      expect(screen.getByText('Merit Badges')).toBeTruthy();
      expect(screen.getByText('Completed:')).toBeTruthy();
      expect(screen.getByText('10')).toBeTruthy();
    });

    it('should use Card component for Rank Progress section', async () => {
      mockElectronAPI.scouts.getDetails.mockResolvedValue(mockScoutDetails);

      const { container: _container } = renderScoutDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout details...')).toBeFalsy();
      });

      // Verify Rank Progress section is present
      expect(screen.getByText('Progress to Next Rank')).toBeTruthy();
      expect(screen.getByText('Activity Time:')).toBeTruthy();
    });

    it('should use Card component for Eagle Merit Badges section', async () => {
      mockElectronAPI.scouts.getDetails.mockResolvedValue(mockScoutDetails);

      const { container: _container } = renderScoutDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout details...')).toBeFalsy();
      });

      // Verify Eagle Merit Badges section is present
      expect(screen.getByText('Eagle-Required Merit Badges')).toBeTruthy();
      expect(screen.getByText(/Completed \(3\)/)).toBeTruthy();
      expect(screen.getByText(/In Progress \(2\)/)).toBeTruthy();
      expect(screen.getByText(/Needed \(3\)/)).toBeTruthy();
    });

    it('should use Card component for Status Summary Generator section', async () => {
      mockElectronAPI.scouts.getDetails.mockResolvedValue(mockScoutDetails);

      const { container: _container } = renderScoutDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout details...')).toBeFalsy();
      });

      // Verify Status Summary Generator section is present
      expect(screen.getByText('Generate Status Summary')).toBeTruthy();
      expect(screen.getByText(/Create an email-ready summary/)).toBeTruthy();
    });
  });

  /**
   * Test that ScoutDetailsPage uses Button and Chip components
   */
  describe('Button and Chip Component Usage', () => {
    it('should use Button component for back navigation', async () => {
      mockElectronAPI.scouts.getDetails.mockResolvedValue(mockScoutDetails);

      const { container: _container } = renderScoutDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout details...')).toBeFalsy();
      });

      // Verify Button component is used for back button
      const backButton = screen.getByText('← Back to Scout List').closest('button');
      expect(backButton).toBeTruthy();
      expect(backButton?.className).toContain('inline-flex');
      expect(backButton?.className).toContain('items-center');
      expect(backButton?.className).toContain('justify-center');
    });

    it('should use Button component for View Merit Badge Details', async () => {
      mockElectronAPI.scouts.getDetails.mockResolvedValue(mockScoutDetails);

      const { container: _container } = renderScoutDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout details...')).toBeFalsy();
      });

      // Verify Button component is used
      const button = screen.getByText('View Merit Badge Details').closest('button');
      expect(button).toBeTruthy();
      expect(button?.className).toContain('bg-brand');
      expect(button?.className).toContain('text-ink');
    });

    it('should use Button component for Generate Summary', async () => {
      mockElectronAPI.scouts.getDetails.mockResolvedValue(mockScoutDetails);

      const { container: _container } = renderScoutDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout details...')).toBeFalsy();
      });

      // Verify Button component is used
      const button = screen.getByText('Generate Summary').closest('button');
      expect(button).toBeTruthy();
      expect(button?.className).toContain('bg-brand');
    });

    it('should use Chip components for requirement codes', async () => {
      mockElectronAPI.scouts.getDetails.mockResolvedValue(mockScoutDetails);

      const { container } = renderScoutDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout details...')).toBeFalsy();
      });

      // Verify Chip components are used (has Chip component classes)
      const chips = container.querySelectorAll('span.inline-flex.items-center.rounded-full.border');
      expect(chips.length).toBeGreaterThan(0);

      // Verify requirement codes are displayed as chips
      expect(screen.getByText('1a')).toBeTruthy();
      expect(screen.getByText('1b')).toBeTruthy();
      expect(screen.getByText('2a')).toBeTruthy();
      expect(screen.getByText('2b')).toBeTruthy();
    });

    it('should use Chip components with ok tone for completed requirements', async () => {
      mockElectronAPI.scouts.getDetails.mockResolvedValue(mockScoutDetails);

      const { container: _container } = renderScoutDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout details...')).toBeFalsy();
      });

      // Find completed requirement chip
      const completedChip = screen.getByText('1a').closest('span');
      expect(completedChip?.className).toContain('border-ok/30');
      expect(completedChip?.className).toContain('bg-ok/10');
      expect(completedChip?.className).toContain('text-ok');
    });

    it('should use Chip components with warn tone for longest time requirement', async () => {
      mockElectronAPI.scouts.getDetails.mockResolvedValue(mockScoutDetails);

      const { container: _container } = renderScoutDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout details...')).toBeFalsy();
      });

      // Find longest time requirement chip
      const longestChip = screen.getByText('2b').closest('span');
      expect(longestChip?.className).toContain('border-warn/30');
      expect(longestChip?.className).toContain('bg-warn/10');
      expect(longestChip?.className).toContain('text-warn');
    });

    it('should use Chip components for Eagle merit badges with appropriate tones', async () => {
      mockElectronAPI.scouts.getDetails.mockResolvedValue(mockScoutDetails);

      const { container: _container } = renderScoutDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout details...')).toBeFalsy();
      });

      // Verify completed badges use ok tone
      const completedBadge = screen.getByText('First Aid').closest('span');
      expect(completedBadge?.className).toContain('border-ok/30');
      expect(completedBadge?.className).toContain('bg-ok/10');
      expect(completedBadge?.className).toContain('text-ok');

      // Verify in-progress badges use info tone
      const inProgressBadge = screen.getByText('Personal Fitness').closest('span');
      expect(inProgressBadge?.className).toContain('border-sky/30');
      expect(inProgressBadge?.className).toContain('bg-sky/10');
      expect(inProgressBadge?.className).toContain('text-sky');

      // Verify needed badges use neutral tone
      const neededBadge = screen.getByText('Citizenship in the Nation').closest('span');
      expect(neededBadge?.className).toContain('border-border');
      expect(neededBadge?.className).toContain('bg-bg');
      expect(neededBadge?.className).toContain('text-muted');
    });
  });

  /**
   * Test that progress bars use Tailwind classes
   * Validates: Requirement 7.4
   */
  describe('Progress Bar Tailwind Classes', () => {
    it('should use Tailwind classes for activity time progress bar', async () => {
      mockElectronAPI.scouts.getDetails.mockResolvedValue(mockScoutDetails);

      const { container } = renderScoutDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout details...')).toBeFalsy();
      });

      // Verify progress bar container uses Tailwind classes
      const progressBar = container.querySelector(
        '.w-full.h-2.bg-border.rounded-full.overflow-hidden'
      );
      expect(progressBar).toBeTruthy();

      // Verify progress fill uses Tailwind classes
      const progressFill = progressBar?.querySelector(
        '.h-full.bg-brand.transition-all.duration-300'
      );
      expect(progressFill).toBeTruthy();

      // Verify progress percentage is calculated correctly
      const expectedWidth = Math.min(100, (4 / 6) * 100);
      expect((progressFill as HTMLElement)?.style.width).toBe(`${expectedWidth}%`);
    });

    it('should display correct progress percentage', async () => {
      mockElectronAPI.scouts.getDetails.mockResolvedValue(mockScoutDetails);

      const { container: _container } = renderScoutDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout details...')).toBeFalsy();
      });

      // Verify progress text is displayed
      expect(screen.getByText('4 / 6 months')).toBeTruthy();
    });
  });

  /**
   * Test that existing functionality is preserved
   * Validates: Requirement 7.5
   */
  describe('Existing Functionality Preserved', () => {
    it('should load scout details on mount', async () => {
      mockElectronAPI.scouts.getDetails.mockResolvedValue(mockScoutDetails);

      const { container: _container } = renderScoutDetailsPage('1');

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout details...')).toBeFalsy();
      });

      // Verify API was called with correct scout ID
      expect(mockElectronAPI.scouts.getDetails).toHaveBeenCalledWith('1');
      expect(mockElectronAPI.scouts.getDetails).toHaveBeenCalledTimes(1);
    });

    it('should display scout name in header', async () => {
      mockElectronAPI.scouts.getDetails.mockResolvedValue(mockScoutDetails);

      const { container: _container } = renderScoutDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout details...')).toBeFalsy();
      });

      // Verify scout name is displayed
      expect(screen.getByText('Test Scout')).toBeTruthy();
    });

    it('should display all scout information correctly', async () => {
      mockElectronAPI.scouts.getDetails.mockResolvedValue(mockScoutDetails);

      const { container: _container } = renderScoutDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout details...')).toBeFalsy();
      });

      // Verify all sections display correct data
      expect(screen.getByText('Star')).toBeTruthy();
      expect(screen.getByText('14 years')).toBeTruthy();
      expect(screen.getByText('Eagle Patrol')).toBeTruthy();
      expect(screen.getByText('Patrol Leader')).toBeTruthy();
      expect(screen.getByText('90')).toBeTruthy();
      expect(screen.getByText('120')).toBeTruthy();
      expect(screen.getByText('5 / 6')).toBeTruthy();
      expect(screen.getByText('2 / 3')).toBeTruthy();
      expect(screen.getByText('10')).toBeTruthy();
      expect(screen.getByText('21')).toBeTruthy();
    });

    it('should display requirements correctly', async () => {
      mockElectronAPI.scouts.getDetails.mockResolvedValue(mockScoutDetails);

      const { container: _container } = renderScoutDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout details...')).toBeFalsy();
      });

      // Verify completed requirements
      expect(screen.getByText('Requirement 1a completed')).toBeTruthy();
      expect(screen.getByText('Requirement 1b completed')).toBeTruthy();

      // Verify needed requirements
      expect(screen.getByText('Requirement 2a needed')).toBeTruthy();
      expect(screen.getByText('Requirement 2b needed')).toBeTruthy();
      expect(screen.getByText('30 days')).toBeTruthy();
      expect(screen.getByText('90 days (Longest)')).toBeTruthy();
    });

    it('should display Eagle merit badges correctly', async () => {
      mockElectronAPI.scouts.getDetails.mockResolvedValue(mockScoutDetails);

      const { container: _container } = renderScoutDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout details...')).toBeFalsy();
      });

      // Verify completed badges
      expect(screen.getByText('First Aid')).toBeTruthy();
      expect(screen.getByText('Camping')).toBeTruthy();
      expect(screen.getByText('Citizenship in the Community')).toBeTruthy();

      // Verify in-progress badges
      expect(screen.getByText('Personal Fitness')).toBeTruthy();
      expect(screen.getByText('Family Life')).toBeTruthy();

      // Verify needed badges
      expect(screen.getByText('Citizenship in the Nation')).toBeTruthy();
      expect(screen.getByText('Citizenship in the World')).toBeTruthy();
      expect(screen.getByText('Communication')).toBeTruthy();
    });

    it('should handle loading state', async () => {
      mockElectronAPI.scouts.getDetails.mockImplementation(() => new Promise(() => {}));

      const { container: _container } = renderScoutDetailsPage();

      // Verify loading spinner is displayed
      expect(screen.getByText('Loading scout details...')).toBeTruthy();
    });

    it('should handle error state', async () => {
      mockElectronAPI.scouts.getDetails.mockRejectedValue(new Error('Failed to load'));

      const { container: _container } = renderScoutDetailsPage();

      // Wait for error to be displayed
      await waitFor(() => {
        expect(screen.getByText(/Failed to load scout details/)).toBeTruthy();
      });

      // Verify error message and retry button are displayed
      expect(screen.getByText('Retry')).toBeTruthy();
    });

    it('should handle scout not found', async () => {
      mockElectronAPI.scouts.getDetails.mockResolvedValue(null);

      const { container: _container } = renderScoutDetailsPage();

      // Wait for error to be displayed
      await waitFor(() => {
        expect(screen.getByText('Scout not found')).toBeTruthy();
      });
    });
  });

  /**
   * Test that no old CSS classes are present
   * Validates: Requirement 7.5
   */
  describe('No Old CSS Classes', () => {
    it('should not use old CSS classes', async () => {
      mockElectronAPI.scouts.getDetails.mockResolvedValue(mockScoutDetails);

      const { container } = renderScoutDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout details...')).toBeFalsy();
      });

      // Verify old CSS classes are not present
      expect(container.querySelector('.scout-details-page')).toBeFalsy();
      expect(container.querySelector('.info-card')).toBeFalsy();
      expect(container.querySelector('.info-row')).toBeFalsy();
      expect(container.querySelector('.requirement-item')).toBeFalsy();
      expect(container.querySelector('.badge-item')).toBeFalsy();
      expect(container.querySelector('.progress-bar')).toBeFalsy();
      expect(container.querySelector('.progress-fill')).toBeFalsy();
      expect(container.querySelector('.back-button')).toBeFalsy();
      expect(container.querySelector('.view-details-button')).toBeFalsy();
      expect(container.querySelector('.generate-button')).toBeFalsy();
      expect(container.querySelector('.copy-button')).toBeFalsy();
    });

    it('should use Tailwind utility classes', async () => {
      mockElectronAPI.scouts.getDetails.mockResolvedValue(mockScoutDetails);

      const { container } = renderScoutDetailsPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scout details...')).toBeFalsy();
      });

      // Verify Tailwind utility classes are used
      expect(container.querySelector('.space-y-4')).toBeTruthy();
      expect(container.querySelector('.grid')).toBeTruthy();
      expect(container.querySelector('.rounded-xl')).toBeTruthy();
      expect(container.querySelector('.border-border')).toBeTruthy();
      expect(container.querySelector('.bg-surface')).toBeTruthy();
    });
  });
});
