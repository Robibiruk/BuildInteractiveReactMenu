import React, { useState } from 'react';
import { ADMIN_NAV_ITEMS, type AdminSectionId } from '../types';

interface Props {
  activeSection: AdminSectionId;
  onSelectSection: (id: AdminSectionId) => void;
  hasUnsavedChanges: boolean;
  dirtyCount?: number;
  saving: boolean;
  saveStatus?: string;
  onSave: () => void;
  onDiscard: () => void;
  onLogout: () => void;
  children: React.ReactNode;
}

export const AdminShell: React.FC<Props> = ({
  activeSection,
  onSelectSection,
  hasUnsavedChanges,
  dirtyCount = 0,
  saving,
  saveStatus,
  onSave,
  onDiscard,
  onLogout,
  children,
}) => {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentNav = ADMIN_NAV_ITEMS.find((n) => n.id === activeSection);

  return (
    <div className="adm-root" data-adm-theme={theme}>
      <div className="adm-layout">
        {mobileOpen && (
          <div
            className="adm-backdrop"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
        )}

        <aside className={`adm-sidebar ${mobileOpen ? 'adm-sidebar--open' : ''}`}>
          <div className="adm-sidebar-head">
            <img src="/favicon-48.png" alt="ATI Coffee" className="adm-brand-mark adm-brand-mark--img" />
            <div>
              <p className="adm-brand-kicker">ATI Coffee</p>
              <strong className="adm-brand-name">Control Panel</strong>
            </div>
          </div>

          <div className="adm-nav-group">
            <p className="adm-nav-label">Content</p>
            <nav className="adm-nav">
              {ADMIN_NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectSection(item.id);
                    setMobileOpen(false);
                  }}
                  className={`adm-nav-item ${activeSection === item.id ? 'adm-nav-item--active' : ''}`}
                >
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="adm-sidebar-foot">
            <button type="button" className="adm-btn adm-btn--ghost adm-btn--full" onClick={onLogout}>
              Sign out
            </button>
          </div>
        </aside>

        <div className="adm-body">
          <header className="adm-topbar">
            <div className="adm-topbar-left">
              <button
                type="button"
                className="adm-btn adm-btn--ghost adm-mobile-toggle"
                onClick={() => setMobileOpen((v) => !v)}
                aria-label="Toggle menu"
              >
                ☰
              </button>
              <div className="adm-breadcrumb">
                <span>ATI Coffee</span>
                <span>/</span>
                <strong>{currentNav?.label || 'Admin'}</strong>
              </div>
            </div>

            <div className="adm-topbar-right">
              <a href="/" target="_blank" rel="noreferrer" className="adm-btn adm-btn--ghost">
                Live Site ↗
              </a>
              <button
                type="button"
                className="adm-btn adm-btn--ghost"
                onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              >
                {theme === 'dark' ? 'Light' : 'Dark'}
              </button>
            </div>
          </header>

          <main className="adm-main">
            {saveStatus && <div className="adm-alert">{saveStatus}</div>}
            {children}
          </main>
        </div>
      </div>

      {hasUnsavedChanges && (
        <div className="adm-savebar">
          <span className="adm-savebar-text">
            {dirtyCount > 0 ? `${dirtyCount} section${dirtyCount > 1 ? 's' : ''} modified` : 'Unsaved changes'}
          </span>
          <div className="adm-savebar-actions">
            <button type="button" className="adm-btn adm-btn--ghost" onClick={onDiscard}>
              Discard
            </button>
            <button
              type="button"
              className="adm-btn adm-btn--primary"
              disabled={saving}
              onClick={onSave}
            >
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
