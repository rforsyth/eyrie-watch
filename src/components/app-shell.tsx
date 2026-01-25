import React from 'react';

type NavKey = 'scouts' | 'data' | 'admin';

export function AppShell({
  logoSrc,
  active,
  onNavigate,
  title,
  subtitle,
  actions,
  children,
}: {
  logoSrc: string;
  active: NavKey;
  onNavigate: (key: NavKey) => void;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const navItem = (key: NavKey, label: string) => {
    const isActive = active === key;
    return (
      <button
        onClick={() => onNavigate(key)}
        className={[
          'px-4 py-2 text-sm font-medium transition rounded-md',
          isActive ? 'bg-brand/15 text-brand' : 'text-muted hover:text-ink hover:bg-bg',
        ].join(' ')}
      >
        {label}
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {/* Top Nav */}
      <header className="bg-surface border-b border-border px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <img src={logoSrc} alt="EyrieWatch" className="h-8 w-8 rounded object-cover" />
              <span className="font-bold text-ink">EyrieWatch</span>
            </div>
            <nav className="flex items-center gap-1">
              {navItem('scouts', 'Scouts')}
              {navItem('data', 'Data')}
              {navItem('admin', 'Administration')}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4">
        <div className="max-w-7xl mx-auto">
          {/* Title bar with status/feedback area */}
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-xl font-bold text-ink">{title}</h1>
              {subtitle && <p className="text-sm text-muted mt-0.5">{subtitle}</p>}
            </div>
            <div className="flex items-center gap-2">{actions}</div>
          </div>

          {/* Content */}
          <div>{children}</div>
        </div>
      </main>
    </div>
  );
}
