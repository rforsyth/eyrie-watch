import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import HomePage from './pages/home-page';
import DataPage from './pages/data-page';
import ScoutDetailsPage from './pages/scout-details-page';
import MeritBadgeDetailsPage from './pages/merit-badge-details-page';
import MeritBadgeRequirementsPage from './pages/merit-badge-requirements-page';
import AdministrationPage from './pages/administration-page';
import { AppShell } from './components/app-shell';

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [loadingMessage, setLoadingMessage] = useState('Initializing...');

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      setLoadingMessage('Loading reference data...');

      if (!window.electronAPI) {
        throw new Error('Application not properly initialized. Please restart the application.');
      }

      // Auto-load reference data if not already loaded
      const freshness = await window.electronAPI.import.getDataFreshness();

      // Check if rank requirements need to be loaded
      if (freshness.RANK_REQUIREMENTS === null) {
        setLoadingMessage('Loading rank requirements...');
        // Reference data will be loaded on demand or manually by user
      }

      // Check if badge requirements need to be loaded
      if (freshness.BADGE_REQUIREMENTS === null) {
        setLoadingMessage('Loading merit badge requirements...');
        // Reference data will be loaded on demand or manually by user
      }

      setLoadingMessage('Ready!');

      // Small delay to show "Ready!" message
      setTimeout(() => {
        setIsLoading(false);
      }, 500);
    } catch (error) {
      console.error('Failed to initialize app:', error);
      // Continue anyway - user can manually import if needed
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="splash-screen">
        <div className="splash-content">
          <div className="splash-logo-container">
            <img
              src="/data/images/eyrie-watch-badge.png"
              alt="EyrieWatch Logo"
              className="splash-logo"
              onError={(e) => {
                // Hide image if it fails to load
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
          <h1 className="splash-title">EyrieWatch</h1>
          <p className="splash-subtitle">Scout Advancement Tracker</p>
          <div className="splash-loading">
            <div className="loading-spinner"></div>
            <p className="loading-message">{loadingMessage}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <AppContent />
    </Router>
  );
}

type NavKey = 'scouts' | 'data' | 'admin';

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();

  // Determine active navigation key based on current route
  const getActiveNav = (): NavKey => {
    if (location.pathname.startsWith('/scouts')) return 'scouts';
    if (location.pathname === '/data') return 'data';
    if (location.pathname === '/admin') return 'admin';
    return 'scouts'; // Default to scouts for home page
  };

  // Get page title and subtitle based on current route
  const getPageInfo = (): { title: string; subtitle?: string } => {
    if (location.pathname === '/') {
      return { title: 'Scout List', subtitle: 'View and manage scout advancement' };
    }
    if (location.pathname === '/data') {
      return { title: 'Data Import', subtitle: 'Import scout and reference data' };
    }
    if (location.pathname === '/admin') {
      return { title: 'Administration', subtitle: 'Manage application settings' };
    }
    if (location.pathname.includes('/merit-badges')) {
      return { title: 'Merit Badges', subtitle: 'View merit badge progress' };
    }
    if (location.pathname.startsWith('/scouts/')) {
      return { title: 'Scout Details', subtitle: 'View advancement progress' };
    }
    return { title: 'EyrieWatch' };
  };

  const handleNavigate = (key: NavKey) => {
    switch (key) {
      case 'scouts':
        navigate('/');
        break;
      case 'data':
        navigate('/data');
        break;
      case 'admin':
        navigate('/admin');
        break;
    }
  };

  const pageInfo = getPageInfo();

  return (
    <AppShell
      logoSrc="/data/images/eyrie-watch-badge.png"
      active={getActiveNav()}
      onNavigate={handleNavigate}
      title={pageInfo.title}
      subtitle={pageInfo.subtitle}
    >
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/data" element={<DataPage />} />
        <Route path="/admin" element={<AdministrationPage />} />
        <Route path="/scouts/:scoutId" element={<ScoutDetailsPage />} />
        <Route path="/scouts/:scoutId/merit-badges" element={<MeritBadgeDetailsPage />} />
        <Route path="/scouts/:scoutId/merit-badges/:badgeName" element={<MeritBadgeRequirementsPage />} />
      </Routes>
    </AppShell>
  );
}

export default App;
