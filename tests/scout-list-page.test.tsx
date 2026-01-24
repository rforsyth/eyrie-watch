import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import ScoutListPage from '../src/pages/scout-list-page';

/**
 * Unit Tests for ScoutListPage Component
 * 
 * These tests verify that ScoutListPage uses Tailwind classes, Card components,
 * Chip components for status, maintains sorting functionality, and has responsive classes.
 */

// Mock the electronAPI
const mockElectronAPI = {
  scouts: {
    getAll: vi.fn(),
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
  (window as any).electronAPI = mockElectronAPI;
  
  // Reset mock call counts
  vi.clearAllMocks();
});

/**
 * Helper function to render ScoutListPage with Router
 */
const renderScoutListPage = () => {
  return render(
    <BrowserRouter>
      <ScoutListPage />
    </BrowserRouter>
  );
};

/**
 * Sample scout data for testing
 */
const mockScouts = [
  {
    id: '1',
    name: 'Alice Anderson',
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
  {
    id: '2',
    name: 'Bob Brown',
    currentRank: 'Life',
    age: 17,
    daysTo18: 300,
    rankRequirementsCompleted: 3,
    rankRequirementsTotal: 6,
    porDaysCompleted: 90,
    porDaysRequired: 180,
    meritBadgesCompleted: 18,
    meritBadgesRequired: 21,
    serviceHoursCompleted: 4,
    serviceHoursRequired: 6,
    needsAttention: true,
  },
  {
    id: '3',
    name: 'Charlie Chen',
    currentRank: 'Eagle',
    age: 16,
    daysTo18: 730,
    rankRequirementsCompleted: 6,
    rankRequirementsTotal: 6,
    porDaysCompleted: 180,
    porDaysRequired: 180,
    meritBadgesCompleted: 21,
    meritBadgesRequired: 21,
    serviceHoursCompleted: 6,
    serviceHoursRequired: 6,
    needsAttention: false,
  },
];

describe('ScoutListPage - Unit Tests', () => {
  /**
   * Test that table uses Tailwind classes
   * Validates: Requirement 6.1
   */
  describe('Tailwind Table Classes', () => {
    it('should use Card component for table container', async () => {
      mockElectronAPI.scouts.getAll.mockResolvedValue(mockScouts);

      const { container } = renderScoutListPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scouts...')).toBeFalsy();
      });

      // Verify Card component is used (has Card component classes)
      const card = container.querySelector('.rounded-xl.border.border-border.bg-surface.shadow-soft');
      expect(card).toBeTruthy();

      // Verify table is inside the Card
      const table = container.querySelector('table');
      expect(table).toBeTruthy();
      expect(card?.contains(table!)).toBe(true);
    });

    it('should use Tailwind utility classes for table styling', async () => {
      mockElectronAPI.scouts.getAll.mockResolvedValue(mockScouts);

      const { container } = renderScoutListPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scouts...')).toBeFalsy();
      });

      // Verify table has Tailwind classes
      const table = container.querySelector('table');
      expect(table?.className).toContain('w-full');

      // Verify thead has Tailwind classes
      const thead = container.querySelector('thead');
      expect(thead?.className).toContain('bg-bg');
      expect(thead?.className).toContain('border-b');
      expect(thead?.className).toContain('border-border');

      // Verify tbody has Tailwind classes
      const tbody = container.querySelector('tbody');
      expect(tbody?.className).toContain('divide-y');
      expect(tbody?.className).toContain('divide-border');
    });

    it('should use Tailwind classes for table headers', async () => {
      mockElectronAPI.scouts.getAll.mockResolvedValue(mockScouts);

      const { container } = renderScoutListPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scouts...')).toBeFalsy();
      });

      // Verify th elements have Tailwind classes
      const headers = container.querySelectorAll('th');
      expect(headers.length).toBeGreaterThan(0);

      headers.forEach(header => {
        expect(header.className).toContain('px-4');
        expect(header.className).toContain('py-3');
        expect(header.className).toContain('text-left');
        expect(header.className).toContain('text-xs');
        expect(header.className).toContain('font-semibold');
        expect(header.className).toContain('text-muted');
        expect(header.className).toContain('uppercase');
        expect(header.className).toContain('tracking-wide');
        expect(header.className).toContain('cursor-pointer');
        expect(header.className).toContain('hover:bg-border/50');
        expect(header.className).toContain('transition');
      });
    });

    it('should use Tailwind classes for table cells', async () => {
      mockElectronAPI.scouts.getAll.mockResolvedValue(mockScouts);

      const { container } = renderScoutListPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scouts...')).toBeFalsy();
      });

      // Verify td elements have Tailwind classes
      const cells = container.querySelectorAll('td');
      expect(cells.length).toBeGreaterThan(0);

      cells.forEach(cell => {
        expect(cell.className).toContain('px-4');
        expect(cell.className).toContain('py-3');
      });
    });

    it('should use Tailwind classes for table rows', async () => {
      mockElectronAPI.scouts.getAll.mockResolvedValue(mockScouts);

      const { container } = renderScoutListPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scouts...')).toBeFalsy();
      });

      // Verify tr elements have Tailwind classes
      const rows = container.querySelectorAll('tbody tr');
      expect(rows.length).toBe(mockScouts.length);

      rows.forEach(row => {
        expect(row.className).toContain('cursor-pointer');
        expect(row.className).toContain('hover:bg-bg');
        expect(row.className).toContain('transition');
      });
    });

    it('should not use old CSS classes', async () => {
      mockElectronAPI.scouts.getAll.mockResolvedValue(mockScouts);

      const { container } = renderScoutListPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scouts...')).toBeFalsy();
      });

      // Verify old CSS classes are not present
      expect(container.querySelector('.scout-list-page')).toBeFalsy();
      expect(container.querySelector('.scout-table')).toBeFalsy();
      expect(container.querySelector('.table-container')).toBeFalsy();
      expect(container.querySelector('.sortable')).toBeFalsy();
      expect(container.querySelector('.scout-name')).toBeFalsy();
      expect(container.querySelector('.warning')).toBeFalsy();
      expect(container.querySelector('.needs-attention')).toBeFalsy();
      expect(container.querySelector('.legend')).toBeFalsy();
      expect(container.querySelector('.legend-item')).toBeFalsy();
      expect(container.querySelector('.empty-state')).toBeFalsy();
    });
  });

  /**
   * Test that Chip components are used for status
   * Validates: Requirement 6.2, 6.3
   */
  describe('Chip Component Usage for Status', () => {
    it('should use Chip components for completion status', async () => {
      mockElectronAPI.scouts.getAll.mockResolvedValue(mockScouts);

      const { container } = renderScoutListPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scouts...')).toBeFalsy();
      });

      // Verify Chip components are used (has Chip component classes)
      const chips = container.querySelectorAll('span.inline-flex.items-center.rounded-full.border');
      expect(chips.length).toBeGreaterThan(0);
    });

    it('should use Chip with ok tone for completed requirements', async () => {
      mockElectronAPI.scouts.getAll.mockResolvedValue(mockScouts);

      const { container } = renderScoutListPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scouts...')).toBeFalsy();
      });

      // Find chips with ok tone (100% completion)
      const okChips = container.querySelectorAll('span.border-ok\\/30.bg-ok\\/10.text-ok');
      expect(okChips.length).toBeGreaterThan(0);
    });

    it('should use Chip with warn tone for partially completed requirements', async () => {
      mockElectronAPI.scouts.getAll.mockResolvedValue(mockScouts);

      const { container } = renderScoutListPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scouts...')).toBeFalsy();
      });

      // Find chips with warn tone (50-99% completion)
      const warnChips = container.querySelectorAll('span.border-warn\\/30.bg-warn\\/10.text-warn');
      expect(warnChips.length).toBeGreaterThan(0);
    });

    it('should use Chip with danger tone for low completion requirements', async () => {
      mockElectronAPI.scouts.getAll.mockResolvedValue(mockScouts);

      const { container } = renderScoutListPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scouts...')).toBeFalsy();
      });

      // Find chips with danger tone (<50% completion)
      const dangerChips = container.querySelectorAll('span.border-danger\\/30.bg-danger\\/10.text-danger');
      expect(dangerChips.length).toBeGreaterThan(0);
    });

    it('should use Chip with warn tone for scouts approaching age 18', async () => {
      mockElectronAPI.scouts.getAll.mockResolvedValue(mockScouts);

      const { container } = renderScoutListPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scouts...')).toBeFalsy();
      });

      // Bob Brown has daysTo18 = 300 (less than 365), should have warn chip
      const bobRow = screen.getByText('Bob Brown').closest('tr');
      expect(bobRow).toBeTruthy();

      const warnChip = bobRow?.querySelector('span.border-warn\\/30.bg-warn\\/10.text-warn');
      expect(warnChip).toBeTruthy();
    });
  });

  /**
   * Test that sorting functionality is preserved
   * Validates: Requirement 6.4
   */
  describe('Sorting Functionality', () => {
    it('should sort by name when name header is clicked', async () => {
      mockElectronAPI.scouts.getAll.mockResolvedValue(mockScouts);

      renderScoutListPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scouts...')).toBeFalsy();
      });

      // Name is the default sort column (ascending), so it should show ▲
      const nameHeader = screen.getByText(/Name/);
      expect(nameHeader.textContent).toContain('▲');

      // Click to reverse sort to descending
      fireEvent.click(nameHeader);
      expect(nameHeader.textContent).toContain('▼');

      // Click again to go back to ascending
      fireEvent.click(nameHeader);
      expect(nameHeader.textContent).toContain('▲');
    });

    it('should sort by current rank when rank header is clicked', async () => {
      mockElectronAPI.scouts.getAll.mockResolvedValue(mockScouts);

      renderScoutListPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scouts...')).toBeFalsy();
      });

      // Click rank header to sort
      const rankHeader = screen.getByText(/Current Rank/);
      fireEvent.click(rankHeader);

      // Verify sort indicator is present
      expect(rankHeader.textContent).toContain('▲');
    });

    it('should sort by age when age header is clicked', async () => {
      mockElectronAPI.scouts.getAll.mockResolvedValue(mockScouts);

      renderScoutListPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scouts...')).toBeFalsy();
      });

      // Click age header to sort
      const ageHeader = screen.getByText(/^Age/);
      fireEvent.click(ageHeader);

      // Verify sort indicator is present
      expect(ageHeader.textContent).toContain('▲');
    });

    it('should sort by time to 18 when time to 18 header is clicked', async () => {
      mockElectronAPI.scouts.getAll.mockResolvedValue(mockScouts);

      renderScoutListPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scouts...')).toBeFalsy();
      });

      // Click time to 18 header to sort
      const timeHeader = screen.getByText(/Time to 18/);
      fireEvent.click(timeHeader);

      // Verify sort indicator is present
      expect(timeHeader.textContent).toContain('▲');
    });

    it('should have hover states on sortable headers', async () => {
      mockElectronAPI.scouts.getAll.mockResolvedValue(mockScouts);

      const { container } = renderScoutListPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scouts...')).toBeFalsy();
      });

      // Verify all headers have hover classes
      const headers = container.querySelectorAll('th');
      headers.forEach(header => {
        expect(header.className).toContain('hover:bg-border/50');
        expect(header.className).toContain('cursor-pointer');
      });
    });
  });

  /**
   * Test that responsive classes are present
   * Validates: Requirement 6.5
   */
  describe('Responsive Design', () => {
    it('should have overflow-x-auto for responsive table behavior', async () => {
      mockElectronAPI.scouts.getAll.mockResolvedValue(mockScouts);

      const { container } = renderScoutListPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scouts...')).toBeFalsy();
      });

      // Verify overflow-x-auto is present on table container
      const tableContainer = container.querySelector('.overflow-x-auto');
      expect(tableContainer).toBeTruthy();

      // Verify table is inside the overflow container
      const table = container.querySelector('table');
      expect(tableContainer?.contains(table!)).toBe(true);
    });

    it('should use responsive padding classes', async () => {
      mockElectronAPI.scouts.getAll.mockResolvedValue(mockScouts);

      const { container } = renderScoutListPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scouts...')).toBeFalsy();
      });

      // Verify responsive padding is used in legend card
      const legendCard = screen.getByText('Legend').closest('.rounded-xl');
      expect(legendCard).toBeTruthy();
      
      const legendContent = legendCard?.querySelector('.p-4.md\\:p-6');
      expect(legendContent).toBeTruthy();
    });

    it('should maintain table functionality on mobile', async () => {
      mockElectronAPI.scouts.getAll.mockResolvedValue(mockScouts);

      const { container } = renderScoutListPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scouts...')).toBeFalsy();
      });

      // Verify table structure is maintained
      const table = container.querySelector('table');
      expect(table).toBeTruthy();
      
      const thead = table?.querySelector('thead');
      const tbody = table?.querySelector('tbody');
      expect(thead).toBeTruthy();
      expect(tbody).toBeTruthy();

      // Verify all scout rows are present
      const rows = tbody?.querySelectorAll('tr');
      expect(rows?.length).toBe(mockScouts.length);
    });
  });

  /**
   * Test navigation functionality
   */
  describe('Navigation', () => {
    it('should navigate to scout details when row is clicked', async () => {
      mockElectronAPI.scouts.getAll.mockResolvedValue(mockScouts);

      renderScoutListPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scouts...')).toBeFalsy();
      });

      // Click on first scout row
      const firstScoutRow = screen.getByText('Alice Anderson').closest('tr');
      expect(firstScoutRow).toBeTruthy();
      
      fireEvent.click(firstScoutRow!);

      // Verify navigation was called with correct scout ID
      expect(mockNavigate).toHaveBeenCalledWith('/scouts/1');
    });
  });

  /**
   * Test empty state
   */
  describe('Empty State', () => {
    it('should display empty state when no scouts exist', async () => {
      mockElectronAPI.scouts.getAll.mockResolvedValue([]);

      const { container } = renderScoutListPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scouts...')).toBeFalsy();
      });

      // Verify empty state message is displayed
      expect(screen.getByText(/No scouts found/)).toBeTruthy();
      expect(screen.getByText(/Please import scout data/)).toBeTruthy();

      // Verify empty state is in a Card
      const card = container.querySelector('.rounded-xl.border.border-border.bg-surface.shadow-soft');
      expect(card).toBeTruthy();
    });
  });

  /**
   * Test legend
   */
  describe('Legend', () => {
    it('should display legend with Chip examples', async () => {
      mockElectronAPI.scouts.getAll.mockResolvedValue(mockScouts);

      const { container } = renderScoutListPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scouts...')).toBeFalsy();
      });

      // Verify legend is present
      expect(screen.getByText('Legend')).toBeTruthy();

      // Verify legend has Chip examples
      const legendCard = screen.getByText('Legend').closest('.rounded-xl');
      expect(legendCard).toBeTruthy();

      const chips = legendCard?.querySelectorAll('span.inline-flex.items-center.rounded-full.border');
      expect(chips && chips.length).toBeGreaterThan(0);
    });

    it('should use Card component for legend', async () => {
      mockElectronAPI.scouts.getAll.mockResolvedValue(mockScouts);

      const { container } = renderScoutListPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scouts...')).toBeFalsy();
      });

      // Verify legend is in a Card
      const legendCard = screen.getByText('Legend').closest('.rounded-xl.border.border-border.bg-surface.shadow-soft');
      expect(legendCard).toBeTruthy();
    });
  });

  /**
   * Test needs attention highlighting
   */
  describe('Needs Attention Highlighting', () => {
    it('should highlight rows for scouts who need attention', async () => {
      mockElectronAPI.scouts.getAll.mockResolvedValue(mockScouts);

      renderScoutListPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scouts...')).toBeFalsy();
      });

      // Bob Brown has needsAttention = true
      const bobRow = screen.getByText('Bob Brown').closest('tr');
      expect(bobRow).toBeTruthy();
      expect(bobRow?.className).toContain('bg-warn/5');
    });

    it('should not highlight rows for scouts who do not need attention', async () => {
      mockElectronAPI.scouts.getAll.mockResolvedValue(mockScouts);

      renderScoutListPage();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading scouts...')).toBeFalsy();
      });

      // Alice Anderson has needsAttention = false
      const aliceRow = screen.getByText('Alice Anderson').closest('tr');
      expect(aliceRow).toBeTruthy();
      expect(aliceRow?.className).not.toContain('bg-warn/5');
    });
  });
});
