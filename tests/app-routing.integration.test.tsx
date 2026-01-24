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
  (window as any).electronAPI = mockElectronAPI;
  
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
      // Check that AppShell navigation is present (use getAllByText since 'Scout List' appears in nav and title)
      const scoutListElements = screen.getAllByText('Scout List');
      expect(scoutListElements.length).toBeGreaterThan(0);
    },
    { timeout: 3000 }
  );
};

describe('Integration Tests - App Routing', () => {
  describe('Routes render within AppShell', () => {
    it('should render home page (Scout List) within AppShell', async () => {
      render(<App />);
      
      // Wait for loading to complete
      await waitForAppToLoad();
      
      // Verify AppShell elements are present (use getAllByText for elements that appear multiple times)
      const eyrieWatchElements = screen.getAllByText('EyrieWatch');
      expect(eyrieWatchElements.length).toBeGreaterThan(0);
      expect(screen.getByText('Scout advancement')).toBeTruthy();
      expect(screen.getByAltText('EyrieWatch')).toBeTruthy();
      
      // Verify navigation items are present (use getAllByText since they appear in nav and title)
      const scoutListElements = screen.getAllByText('Scout List');
      expect(scoutListElements.length).toBeGreaterThan(0);
      const dataImportElements = screen.getAllByText('Data Import');
      expect(dataImportElements.length).toBeGreaterThan(0);
      const adminElements = screen.getAllByText('Administration');
      expect(adminElements.length).toBeGreaterThan(0);
    });

    it('should render Data Import page within AppShell', async () => {
      render(<App />);
      
      // Wait for loading to complete
      await waitForAppToLoad();
      
      // Navigate to Data Import page
      const navButtons = screen.getAllByText('Data Import');
      const dataImportNav = navButtons.find(el => el.tagName === 'BUTTON');
      expect(dataImportNav).toBeTruthy();
      
      await act(async () => {
        fireEvent.click(dataImportNav!);
      });
      
      // Wait for navigation to complete
      await waitFor(() => {
        expect(screen.getByText('Import scout and reference data')).toBeTruthy();
      });
      
      // Verify AppShell elements are still present
      const eyrieWatchElements = screen.getAllByText('EyrieWatch');
      expect(eyrieWatchElements.length).toBeGreaterThan(0);
      expect(screen.getByText('Scout advancement')).toBeTruthy();
      expect(screen.getByAltText('EyrieWatch')).toBeTruthy();
    });

    it('should render Administration page within AppShell', async () => {
      render(<App />);
      
      // Wait for loading to complete
      await waitForAppToLoad();
      
      // Navigate to Administration page
      const navButtons = screen.getAllByText('Administration');
      const adminNav = navButtons.find(el => el.tagName === 'BUTTON');
      expect(adminNav).toBeTruthy();
      
      await act(async () => {
        fireEvent.click(adminNav!);
      });
      
      // Wait for navigation to complete
      await waitFor(() => {
        expect(screen.getByText('Manage application settings')).toBeTruthy();
      });
      
      // Verify AppShell elements are still present
      const eyrieWatchElements = screen.getAllByText('EyrieWatch');
      expect(eyrieWatchElements.length).toBeGreaterThan(0);
      expect(screen.getByText('Scout advancement')).toBeTruthy();
      expect(screen.getByAltText('EyrieWatch')).toBeTruthy();
    });
  });

  describe('Navigation between pages', () => {
    it('should navigate from Data Import to Administration', async () => {
      render(<App />);
      
      // Wait for loading to complete
      await waitForAppToLoad();
      
      // Navigate to Data Import first
      const dataImportButtons = screen.getAllByText('Data Import');
      const dataImportNav = dataImportButtons.find(el => el.tagName === 'BUTTON');
      
      await act(async () => {
        fireEvent.click(dataImportNav!);
      });
      
      await waitFor(() => {
        expect(screen.getByText('Import scout and reference data')).toBeTruthy();
      });
      
      // Navigate to Administration
      const adminButtons = screen.getAllByText('Administration');
      const adminNav = adminButtons.find(el => el.tagName === 'BUTTON');
      
      await act(async () => {
        fireEvent.click(adminNav!);
      });
      
      // Wait for navigation and verify page changed
      await waitFor(() => {
        expect(screen.getByText('Manage application settings')).toBeTruthy();
      });
    });

    it('should navigate from Administration back to Scout List', async () => {
      render(<App />);
      
      // Wait for loading to complete
      await waitForAppToLoad();
      
      // Navigate to Administration
      const adminButtons = screen.getAllByText('Administration');
      const adminNav = adminButtons.find(el => el.tagName === 'BUTTON');
      
      await act(async () => {
        fireEvent.click(adminNav!);
      });
      
      await waitFor(() => {
        expect(screen.getByText('Manage application settings')).toBeTruthy();
      });
      
      // Navigate back to Scout List
      const scoutListButtons = screen.getAllByText('Scout List');
      const scoutListNav = scoutListButtons.find(el => el.tagName === 'BUTTON');
      
      await act(async () => {
        fireEvent.click(scoutListNav!);
      });
      
      // Wait for navigation - verify we're back on Scout List by checking for the welcome message
      await waitFor(() => {
        expect(screen.getByText('Welcome to EyrieWatch')).toBeTruthy();
      });
    });
  });

  describe('Page-specific titles', () => {
    it('should display correct title and subtitle for Data Import page', async () => {
      render(<App />);
      
      // Wait for loading to complete
      await waitForAppToLoad();
      
      // Navigate to Data Import
      const dataImportButtons = screen.getAllByText('Data Import');
      const dataImportNav = dataImportButtons.find(el => el.tagName === 'BUTTON');
      
      await act(async () => {
        fireEvent.click(dataImportNav!);
      });
      
      await waitFor(() => {
        expect(screen.getByText('Import scout and reference data')).toBeTruthy();
      });
      
      // Verify Data Import page title and subtitle
      const titles = screen.getAllByText('Data Import');
      expect(titles.length).toBeGreaterThan(0);
      
      expect(screen.getByText('Import scout and reference data')).toBeTruthy();
    });

    it('should display correct title and subtitle for Administration page', async () => {
      render(<App />);
      
      // Wait for loading to complete
      await waitForAppToLoad();
      
      // Navigate to Administration
      const adminButtons = screen.getAllByText('Administration');
      const adminNav = adminButtons.find(el => el.tagName === 'BUTTON');
      
      await act(async () => {
        fireEvent.click(adminNav!);
      });
      
      await waitFor(() => {
        expect(screen.getByText('Manage application settings')).toBeTruthy();
      });
      
      // Verify Administration page title and subtitle
      const titles = screen.getAllByText('Administration');
      expect(titles.length).toBeGreaterThan(0);
      
      expect(screen.getByText('Manage application settings')).toBeTruthy();
    });
  });
});
