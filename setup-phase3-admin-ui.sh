#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="${1:-/home/robel/Documents/draft/qr}"
cd "$REPO_DIR"

# 1. Admin types & nav config
cat << 'EOF' > src/admin/types.ts
export type AdminSectionId = 'menu' | 'hero' | 'shop';

export interface AdminNavItem {
  id: AdminSectionId;
  label: string;
  description: string;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { id: 'menu', label: 'Menu & Prices', description: 'Items, ETB prices, fasting flags & cropped photos' },
  { id: 'hero', label: 'Hero & Brand', description: 'Headlines, tagline, ceremony banner & logo' },
  { id: 'shop', label: 'Shop & Guest Drawer', description: 'Hours, phone, Wi-Fi & TikTok link' },
];
EOF

# 2. Auth hook
cat << 'EOF' > src/admin/hooks/useAdminAuth.ts
import { useCallback, useEffect, useState } from 'react';
import { adminFetch } from '../lib/api';

export type AuthStatus = 'loading' | 'unauthenticated' | 'mfa_required' | 'authenticated';

export function useAdminAuth() {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [email, setEmail] = useState<string>('');

  const checkSession = useCallback(async () => {
    try {
      const res = await adminFetch('/api/auth/me');
      if (!res.ok) {
        setStatus('unauthenticated');
        return;
      }
      const data = await res.json();
      setEmail(data.email || '');
      setStatus(data.mfaVerified ? 'authenticated' : 'mfa_required');
    } catch {
      setStatus('unauthenticated');
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const logout = async () => {
    await adminFetch('/api/auth/logout', { method: 'POST' });
    setStatus('unauthenticated');
    setEmail('');
  };

  return { status, setStatus, email, setEmail, checkSession, logout };
}
EOF

# 3. Admin Login Page
cat << 'EOF' > src/admin/pages/AdminLogin.tsx
import React, { useState } from 'react';
import { adminFetch } from '../lib/api';

interface Props {
  onSuccess: (mfaRequired: boolean, email: string) => void;
}

export const AdminLogin: React.FC<Props> = ({ onSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await adminFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Invalid credentials');
        return;
      }
      onSuccess(Boolean(data.mfaRequired), email);
    } catch {
      setError('Unable to reach server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#120c08] p-4 text-[#f6efe6]">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-5 rounded-2xl border border-[#e5a850]/20 bg-[#18110c] p-6 shadow-2xl"
      >
        <div>
          <p className="text-xs tracking-widest text-[#e5a850] uppercase">ATI Coffee</p>
          <h1 className="font-serif text-2xl">Owner Portal</h1>
        </div>

        {error && (
          <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {error}
          </p>
        )}

        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs text-[#f6efe6]/70">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#120c08] px-3 py-2 text-sm outline-none focus:border-[#e5a850]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#f6efe6]/70">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#120c08] px-3 py-2 text-sm outline-none focus:border-[#e5a850]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-[#e5a850] py-2.5 text-sm font-medium text-[#120c08] hover:bg-[#eab568] disabled:opacity-50"
        >
          {loading ? 'Signing in...' : 'Continue'}
        </button>
      </form>
    </div>
  );
};
EOF

# 4. Admin MFA Page
cat << 'EOF' > src/admin/pages/AdminMfa.tsx
import React, { useState } from 'react';
import { adminFetch } from '../lib/api';

interface Props {
  onVerified: () => void;
}

export const AdminMfa: React.FC<Props> = ({ onVerified }) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await adminFetch('/api/auth/mfa', {
        method: 'POST',
        body: JSON.stringify({ code: code.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Invalid authenticator code');
        return;
      }
      onVerified();
    } catch {
      setError('Unable to reach server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#120c08] p-4 text-[#f6efe6]">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-5 rounded-2xl border border-[#e5a850]/20 bg-[#18110c] p-6 shadow-2xl"
      >
        <div>
          <p className="text-xs tracking-widest text-[#e5a850] uppercase">Two-Factor Check</p>
          <h1 className="font-serif text-2xl">Enter 6-Digit Code</h1>
        </div>

        {error && (
          <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {error}
          </p>
        )}

        <input
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="000000"
          required
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="w-full rounded-lg border border-white/10 bg-[#120c08] px-3 py-3 text-center font-mono text-xl tracking-[0.4em] outline-none focus:border-[#e5a850]"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-[#e5a850] py-2.5 text-sm font-medium text-[#120c08] hover:bg-[#eab568] disabled:opacity-50"
        >
          {loading ? 'Verifying...' : 'Verify & Open Portal'}
        </button>
      </form>
    </div>
  );
};
EOF

# 5. Admin Shell (Sidebar + Floating Save Bar)
cat << 'EOF' > src/admin/components/AdminShell.tsx
import React from 'react';
import { ADMIN_NAV_ITEMS, type AdminSectionId } from '../types';

interface Props {
  activeSection: AdminSectionId;
  onSelectSection: (id: AdminSectionId) => void;
  hasUnsavedChanges: boolean;
  saving: boolean;
  onSave: () => void;
  onDiscard: () => void;
  onLogout: () => void;
  children: React.ReactNode;
}

export const AdminShell: React.FC<Props> = ({
  activeSection,
  onSelectSection,
  hasUnsavedChanges,
  saving,
  onSave,
  onDiscard,
  onLogout,
  children,
}) => {
  return (
    <div className="min-h-screen bg-[#120c08] text-[#f6efe6]">
      <div className="mx-auto grid max-w-6xl gap-6 p-4 md:grid-cols-[240px_1fr] md:p-8">
        <aside className="space-y-6">
          <div className="flex items-center justify-between md:block">
            <div>
              <p className="text-[11px] tracking-widest text-[#e5a850] uppercase">ATI Coffee</p>
              <h1 className="font-serif text-xl">Admin Portal</h1>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-[#f6efe6]/70 hover:bg-white/5 md:mt-3"
            >
              Sign out
            </button>
          </div>

          <nav className="flex gap-2 overflow-x-auto md:flex-col">
            {ADMIN_NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`shrink-0 rounded-xl border px-3.5 py-3 text-left transition ${
                  activeSection === item.id
                    ? 'border-[#e5a850]/50 bg-[#e5a850]/10 text-[#f6efe6]'
                    : 'border-white/5 bg-[#18110c] text-[#f6efe6]/70 hover:border-white/15'
                }`}
              >
                <div className="text-sm font-medium">{item.label}</div>
                <div className="mt-0.5 hidden text-[11px] text-[#f6efe6]/50 md:block">
                  {item.description}
                </div>
              </button>
            ))}
          </nav>
        </aside>

        <main className="pb-24">{children}</main>
      </div>

      {hasUnsavedChanges && (
        <div className="fixed inset-x-0 bottom-4 z-40 mx-auto flex max-w-md items-center justify-between gap-3 rounded-full border border-[#e5a850]/40 bg-[#1c140e]/95 px-5 py-3 shadow-2xl backdrop-blur">
          <span className="text-xs text-[#f6efe6]/85">Unsaved changes</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onDiscard}
              className="rounded-full px-3 py-1.5 text-xs text-[#f6efe6]/70 hover:bg-white/5"
            >
              Discard
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={onSave}
              className="rounded-full bg-[#e5a850] px-4 py-1.5 text-xs font-medium text-[#120c08] hover:bg-[#eab568] disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Publish Changes'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
EOF

# 6. Section Editor (Menu, Hero, Shop)
cat << 'EOF' > src/admin/pages/AdminSectionEditor.tsx
import React, { useState } from 'react';
import { ImageUploadField } from '../components/ImageUploadField';
import type { HeroConfig, ShopConfig } from '../data/defaults';
import type { AdminSectionId } from '../types';

export interface EditableMenuItem {
  id: string;
  category: string;
  nameEn: string;
  nameAm: string;
  price: number;
  image?: string;
  available: boolean;
  fasting: boolean;
  featured: boolean;
}

interface Props {
  section: AdminSectionId;
  hero: HeroConfig;
  shop: ShopConfig;
  menuItems: EditableMenuItem[];
  onChangeHero: (next: HeroConfig) => void;
  onChangeShop: (next: ShopConfig) => void;
  onChangeMenuItems: (next: EditableMenuItem[]) => void;
}

export const AdminSectionEditor: React.FC<Props> = ({
  section,
  hero,
  shop,
  menuItems,
  onChangeHero,
  onChangeShop,
  onChangeMenuItems,
}) => {
  const [search, setSearch] = useState('');

  if (section === 'hero') {
    return (
      <div className="space-y-5 rounded-2xl border border-white/10 bg-[#18110c] p-5">
        <h2 className="font-serif text-xl text-[#e5a850]">Hero &amp; Brand</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-[#f6efe6]/70">Headline (EN)</label>
            <input
              value={hero.headlineEn}
              onChange={(e) => onChangeHero({ ...hero, headlineEn: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-[#120c08] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#f6efe6]/70">Headline (አማ)</label>
            <input
              value={hero.headlineAm}
              onChange={(e) => onChangeHero({ ...hero, headlineAm: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-[#120c08] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs text-[#f6efe6]/70">Tagline</label>
          <input
            value={hero.tagline}
            onChange={(e) => onChangeHero({ ...hero, tagline: e.target.value })}
            className="w-full rounded-lg border border-white/10 bg-[#120c08] px-3 py-2 text-sm"
          />
        </div>

        <ImageUploadField
          label="Ceremony Hero Banner (16:9)"
          value={hero.heroImage}
          preset="hero"
          onChange={(url) => onChangeHero({ ...hero, heroImage: url })}
        />

        <ImageUploadField
          label="Logo Medallion (1:1)"
          value={hero.logoImage}
          preset="square"
          onChange={(url) => onChangeHero({ ...hero, logoImage: url })}
        />
      </div>
    );
  }

  if (section === 'shop') {
    return (
      <div className="space-y-4 rounded-2xl border border-white/10 bg-[#18110c] p-5">
        <h2 className="font-serif text-xl text-[#e5a850]">Shop &amp; Guest Drawer</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {(['openTime', 'closeTime', 'phone', 'wifiSsid', 'wifiPassword', 'tiktokUrl', 'mapsUrl'] as const).map(
            (field) => (
              <div key={field}>
                <label className="mb-1 block text-xs capitalize text-[#f6efe6]/70">{field}</label>
                <input
                  value={shop[field]}
                  onChange={(e) => onChangeShop({ ...shop, [field]: e.target.value })}
                  className="w-full rounded-lg border border-white/10 bg-[#120c08] px-3 py-2 text-sm"
                />
              </div>
            )
          )}
        </div>
      </div>
    );
  }

  const filtered = menuItems.filter(
    (item) =>
      item.nameEn.toLowerCase().includes(search.toLowerCase()) ||
      item.nameAm.includes(search) ||
      item.category.toLowerCase().includes(search.toLowerCase())
  );

  const updateItem = (id: string, patch: Partial<EditableMenuItem>) => {
    onChangeMenuItems(menuItems.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-xl text-[#e5a850]">Menu Items ({menuItems.length})</h2>
        <input
          type="search"
          placeholder="Search item or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-white/10 bg-[#18110c] px-3 py-2 text-sm sm:w-64"
        />
      </div>

      <div className="space-y-3">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="space-y-4 rounded-2xl border border-white/10 bg-[#18110c] p-4"
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-[11px] text-[#f6efe6]/60">Name (EN)</label>
                <input
                  value={item.nameEn}
                  onChange={(e) => updateItem(item.id, { nameEn: e.target.value })}
                  className="w-full rounded-lg border border-white/10 bg-[#120c08] px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-[#f6efe6]/60">Name (አማ)</label>
                <input
                  value={item.nameAm}
                  onChange={(e) => updateItem(item.id, { nameAm: e.target.value })}
                  className="w-full rounded-lg border border-white/10 bg-[#120c08] px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-[#f6efe6]/60">Price (ETB)</label>
                <input
                  type="number"
                  value={item.price}
                  onChange={(e) => updateItem(item.id, { price: Number(e.target.value) })}
                  className="w-full rounded-lg border border-white/10 bg-[#120c08] px-3 py-1.5 text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-xs">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={item.available}
                  onChange={(e) => updateItem(item.id, { available: e.target.checked })}
                  className="accent-[#e5a850]"
                />
                Available
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={item.fasting}
                  onChange={(e) => updateItem(item.id, { fasting: e.target.checked })}
                  className="accent-[#e5a850]"
                />
                Fasting (ጾም)
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={item.featured}
                  onChange={(e) => updateItem(item.id, { featured: e.target.checked })}
                  className="accent-[#e5a850]"
                />
                Featured Card
              </label>
            </div>

            <ImageUploadField
              label={item.featured ? 'Featured Photo (4:3)' : 'Item Photo (4:5)'}
              value={item.image}
              preset={item.featured ? 'featured' : 'menuItem'}
              onChange={(url) => updateItem(item.id, { image: url })}
              onRemove={() => updateItem(item.id, { image: undefined })}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
EOF

# 7. AdminGate (Auth State Machine + Draft/Saved State)
cat << 'EOF' > src/admin/AdminGate.tsx
import React, { useEffect, useState } from 'react';
import { AdminShell } from './components/AdminShell';
import { DEFAULT_HERO, DEFAULT_SHOP, type HeroConfig, type ShopConfig } from './data/defaults';
import { useAdminAuth } from './hooks/useAdminAuth';
import { adminFetch } from './lib/api';
import { AdminLogin } from './pages/AdminLogin';
import { AdminMfa } from './pages/AdminMfa';
import { AdminSectionEditor, type EditableMenuItem } from './pages/AdminSectionEditor';
import type { AdminSectionId } from './types';

export const AdminGate: React.FC = () => {
  const { status, setStatus, setEmail, logout } = useAdminAuth();
  const [section, setSection] = useState<AdminSectionId>('menu');
  const [saving, setSaving] = useState(false);

  const [savedHero, setSavedHero] = useState<HeroConfig>(DEFAULT_HERO);
  const [draftHero, setDraftHero] = useState<HeroConfig>(DEFAULT_HERO);

  const [savedShop, setSavedShop] = useState<ShopConfig>(DEFAULT_SHOP);
  const [draftShop, setDraftShop] = useState<ShopConfig>(DEFAULT_SHOP);

  const [savedMenu, setSavedMenu] = useState<EditableMenuItem[]>([]);
  const [draftMenu, setDraftMenu] = useState<EditableMenuItem[]>([]);

  useEffect(() => {
    if (status !== 'authenticated') return;
    adminFetch('/api/admin/content')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.content) return;
        const h = { ...DEFAULT_HERO, ...(data.content.hero || {}) };
        const s = { ...DEFAULT_SHOP, ...(data.content.shop || {}) };
        const m = Array.isArray(data.content.menu) ? data.content.menu : [];
        setSavedHero(h);
        setDraftHero(h);
        setSavedShop(s);
        setDraftShop(s);
        setSavedMenu(m);
        setDraftMenu(m);
      })
      .catch(() => {});
  }, [status]);

  if (status === 'loading') {
    return <div className="flex min-h-screen items-center justify-center bg-[#120c08] text-sm text-[#e5a850]">Loading portal...</div>;
  }

  if (status === 'unauthenticated') {
    return (
      <AdminLogin
        onSuccess={(mfaRequired, email) => {
          setEmail(email);
          setStatus(mfaRequired ? 'mfa_required' : 'authenticated');
        }}
      />
    );
  }

  if (status === 'mfa_required') {
    return <AdminMfa onVerified={() => setStatus('authenticated')} />;
  }

  const hasUnsaved =
    JSON.stringify(draftHero) !== JSON.stringify(savedHero) ||
    JSON.stringify(draftShop) !== JSON.stringify(savedShop) ||
    JSON.stringify(draftMenu) !== JSON.stringify(savedMenu);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await adminFetch('/api/admin/content', {
        method: 'PUT',
        body: JSON.stringify({
          hero: draftHero,
          shop: draftShop,
          menu: draftMenu,
        }),
      });
      if (res.ok) {
        setSavedHero(draftHero);
        setSavedShop(draftShop);
        setSavedMenu(draftMenu);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = () => {
    setDraftHero(savedHero);
    setDraftShop(savedShop);
    setDraftMenu(savedMenu);
  };

  return (
    <AdminShell
      activeSection={section}
      onSelectSection={setSection}
      hasUnsavedChanges={hasUnsaved}
      saving={saving}
      onSave={handleSave}
      onDiscard={handleDiscard}
      onLogout={logout}
    >
      <AdminSectionEditor
        section={section}
        hero={draftHero}
        shop={draftShop}
        menuItems={draftMenu}
        onChangeHero={setDraftHero}
        onChangeShop={setDraftShop}
        onChangeMenuItems={setDraftMenu}
      />
    </AdminShell>
  );
};
EOF

echo "Phase 3 Admin UI created in $REPO_DIR/src/admin"
