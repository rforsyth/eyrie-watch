import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import App from '../src/app';

/**
 * Integration Tests for App Routing
 *
 * These tests verify the end-to-end routing behavior of the application,
 * ensuring all routes render within AppShell and navigation works correctly.
 */

// Mock the electronAPI
const mockElectronAPI = {
  scouts: {
    getAll: vi.fn().mockResolvedValue([]),
  },
  import: {
    getDataFreshness: vi.fn().mockResolvedValue({
      RANK_REQUIREMENTS: 0,
      BADGE_REQUIREMENTS: 0,
      SCOUT_LIST: null,
      SCOUT_MERIT_BADGE_HISTORY: null,
      SCOUT_RANK_REQUIREMENTS: null,
      SCOUT_SERVICE_LOG: null,
      SCOUT_LEADERSHIP_LOG: null,
    }),
  },
};

beforeEach(() => {
  // Setup window.electronAPI mock
  (window as unknown as { electronAPI: typeof mockElectronAPI }).electronAPI = mockElectronAPI;

  // Reset mock call counts
  vi.clearAllMocks();
});

/**
 * Helper function to wait for the app to finish loading
 */
const waitForAppToLoad = async () => {
  // Wait for the loading screen to disappear and AppShell to render
  await waitFor(
    () => {
      // Check that we're no longer on the splash screen
      expect(screen.queryByText('Scout Advancement Tracker')).toBeFalsy();
      // Check that AppShell navigation is present
      expect(screen.getByText('Scouts')).toBeTruthy();
    },
    { timeout: 3000 }
  );
};

describe('Integration Tests - App Routing', () => {
  describe('Routes render within AppShell', () => {
    it('should render home page (Scouts) within AppShell', async () => {
      render(<App />);

      // Wait for loading to complete
      await waitForAppToLoad();

      // Verify AppShell elements are present
      expect(screen.getByText('EyrieWatch')).toBeTruthy();
      expect(screen.getByAltText('EyrieWatch')).toBeTruthy();

      // Verify navigation items are present
      expect(screen.getByText('Scouts')).toBeTruthy();
      expect(screen.getByText('Data')).toBeTruthy();
      expect(screen.getByText('Administration')).toBeTruthy();
    });

    it('should render Data page within AppShell', async () => {
      render(<App />);

      // Wait for loading to complete
      await waitForAppToLoad();

      // Navigate to Data page
      await act(async () => {
        fireEvent.click(screen.getByText('Data'));
      });

      // Wait for navigation to complete
      await waitFor(() => {
        expect(screen.getByText('Import scout and reference data')).toBeTruthy();
      });

      // Verify AppShell elements are still present
      expect(screen.getByText('EyrieWatch')).toBeTruthy();
      expect(screen.getByAltText('EyrieWatch')).toBeTruthy();
    });

    it('should render Administration page within AppShell', async () => {
      render(<App />);

      // Wait for loading to complete
      await waitForAppToLoad();

      // Navigate to Administration page (use getByRole to target the nav button)
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: 'Administration' }));
      });

      // Wait for navigation to complete
      await waitFor(() => {
        expect(screen.getByText('Manage application settings')).toBeTruthy();
      });

      // Verify AppShell elements are still present
      expect(screen.getByAltText('EyrieWatch')).toBeTruthy();
    });
  });

  describe('Navigation between pages', () => {
    it('should navigate from Data to Administration', async () => {
      render(<App />);

      // Wait for loading to complete
      await waitForAppToLoad();

      // Navigate to Data first
      await act(async () => {
        fireEvent.click(screen.getByText('Data'));
      });

      await waitFor(() => {
        expect(screen.getByText('Import scout and reference data')).toBeTruthy();
      });

      // Navigate to Administration
      await act(async () => {
        fireEvent.click(screen.getByText('Administration'));
      });

      // Wait for navigation and verify page changed
      await waitFor(() => {
        expect(screen.getByText('Manage application settings')).toBeTruthy();
      });
    });

    it('should navigate from Administration back to Scouts', async () => {
      render(<App />);

      // Wait for loading to complete
      await waitForAppToLoad();

      // Navigate to Administration (use getByRole to target the nav button)
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: 'Administration' }));
      });

      await waitFor(() => {
        expect(screen.getByText('Manage application settings')).toBeTruthy();
      });

      // Navigate back to Scouts
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: 'Scouts' }));
      });

      // Wait for navigation - verify we're back on Scouts by checking for the welcome message
      await waitFor(() => {
        expect(screen.getByText('Welcome to EyrieWatch')).toBeTruthy();
      });
    });
  });

  describe('Page-specific titles', () => {
    it('should display correct title and subtitle for Data page', async () => {
      render(<App />);

      // Wait for loading to complete
      await waitForAppToLoad();

      // Navigate to Data
      await act(async () => {
        fireEvent.click(screen.getByText('Data'));
      });

      await waitFor(() => {
        expect(screen.getByText('Import scout and reference data')).toBeTruthy();
      });

      // Verify Data page subtitle
      expect(screen.getByText('Import scout and reference data')).toBeTruthy();
    });

    it('should display correct title and subtitle for Administration page', async () => {
      render(<App />);

      // Wait for loading to complete
      await waitForAppToLoad();

      // Navigate to Administration
      await act(async () => {
        fireEvent.click(screen.getByText('Administration'));
      });

      await waitFor(() => {
        expect(screen.getByText('Manage application settings')).toBeTruthy();
      });

      // Verify Administration page subtitle
      expect(screen.getByText('Manage application settings')).toBeTruthy();
    });
  });
});
