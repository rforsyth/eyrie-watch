import React from "react";

type NavKey = "scouts" | "data" | "admin";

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
          "w-full rounded-lg px-3 py-2 text-left text-sm font-semibold transition",
          isActive
            ? "bg-brand/15 text-ink border border-brand/30"
            : "text-text hover:bg-bg border border-transparent",
        ].join(" ")}
      >
        {label}
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto flex max-w-7xl gap-4 p-4 md:p-6">
        <aside className="hidden w-64 flex-col gap-4 md:flex">
          <div className="rounded-xl border border-border bg-surface p-4 shadow-soft">
            <div className="flex items-center gap-3">
              <img
                src={logoSrc}
                alt="EyrieWatch"
                className="h-10 w-10 rounded-lg object-cover"
              />
              <div>
                <div className="text-sm font-extrabold tracking-tight">EyrieWatch</div>
                <div className="text-xs text-muted">Scout advancement</div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-surface p-3 shadow-soft">
            <div className="mb-2 px-2 text-xs font-semibold text-muted uppercase tracking-wide">
              Navigation
            </div>
            <div className="flex flex-col gap-2">
              {navItem("scouts", "Scout List")}
              {navItem("data", "Data Import")}
              {navItem("admin", "Administration")}
            </div>
          </div>
        </aside>

        <main className="flex-1">
          <header className="rounded-xl border border-border bg-surface shadow-soft">
            <div className="flex flex-col gap-3 p-4 md:p-6 md:flex-row md:items-center md:justify-between">
              <div>
                <h1 className="text-lg font-extrabold tracking-tight">{title}</h1>
                {subtitle ? <p className="mt-1 text-sm text-muted">{subtitle}</p> : null}
              </div>
              <div className="flex items-center gap-2">{actions}</div>
            </div>
          </header>

          <div className="mt-4">{children}</div>
        </main>
      </div>
    </div>
  );
}
