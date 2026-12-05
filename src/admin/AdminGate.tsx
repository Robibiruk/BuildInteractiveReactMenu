import './styles/admin.css';
import React, { useEffect, useState } from 'react';
import { menu as DEFAULT_MENU, type MenuCategory } from '../menu';
import { AdminShell } from './components/AdminShell';
import { DEFAULT_CHAPTER_IMAGES, DEFAULT_HERO, DEFAULT_SHOP, type HeroConfig, type ShopConfig } from './data/defaults';
import { useAdminAuth } from './hooks/useAdminAuth';
import { adminFetch } from './lib/api';
import { AdminLogin } from './pages/AdminLogin';
import { AdminMfa } from './pages/AdminMfa';
import { AdminSectionEditor } from './pages/AdminSectionEditor';
import type { AdminSectionId } from './types';

function cloneMenu(cats: MenuCategory[]): MenuCategory[] {
  return JSON.parse(JSON.stringify(cats));
}

export const AdminGate: React.FC = () => {
  const { status, setStatus, setEmail, logout } = useAdminAuth();
  const [section, setSection] = useState<AdminSectionId>('menu');
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');

  const [savedHero, setSavedHero] = useState<HeroConfig>(DEFAULT_HERO);
  const [draftHero, setDraftHero] = useState<HeroConfig>(DEFAULT_HERO);

  const [savedShop, setSavedShop] = useState<ShopConfig>(DEFAULT_SHOP);
  const [draftShop, setDraftShop] = useState<ShopConfig>(DEFAULT_SHOP);

  const [savedMenu, setSavedMenu] = useState<MenuCategory[]>(() => cloneMenu(DEFAULT_MENU));
  const [draftMenu, setDraftMenu] = useState<MenuCategory[]>(() => cloneMenu(DEFAULT_MENU));

  useEffect(() => {
    if (status !== 'authenticated') return;
    adminFetch('/api/admin/content')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.content) return;
        const h = { ...DEFAULT_HERO, ...(data.content.hero || {}), chapterImages: { ...DEFAULT_CHAPTER_IMAGES, ...(data.content.hero?.chapterImages || {}) } };
        const s = { ...DEFAULT_SHOP, ...(data.content.shop || {}) };
        const m: MenuCategory[] =
          Array.isArray(data.content.menu) && data.content.menu.length > 0 && data.content.menu[0]?.items
            ? data.content.menu
            : cloneMenu(DEFAULT_MENU);
        setSavedHero(h);
        setDraftHero(h);
        setSavedShop(s);
        setDraftShop(s);
        setSavedMenu(cloneMenu(m));
        setDraftMenu(cloneMenu(m));
      })
      .catch(() => {});
  }, [status]);

  if (status === 'loading') {
    return (
      <div className="adm-root" data-adm-theme="dark">
        <div className="adm-auth-wrap">
          <div className="adm-auth-card" style={{ textAlign: 'center' }}>
            <p className="adm-auth-sub" style={{ margin: 0 }}>Checking session…</p>
          </div>
        </div>
      </div>
    );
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

  const dirtyCount =
    (JSON.stringify(draftHero) !== JSON.stringify(savedHero) ? 1 : 0) +
    (JSON.stringify(draftShop) !== JSON.stringify(savedShop) ? 1 : 0) +
    (JSON.stringify(draftMenu) !== JSON.stringify(savedMenu) ? 1 : 0);

  const handleSave = async () => {
    setSaving(true);
    setSaveStatus('');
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
        setSavedMenu(cloneMenu(draftMenu));
        setSaveStatus('Changes published.');
        setTimeout(() => setSaveStatus(''), 3000);
      } else {
        const err = await res.json().catch(() => ({}));
        setSaveStatus(`Save failed: ${err.error || res.statusText}`);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = () => {
    setDraftHero(savedHero);
    setDraftShop(savedShop);
    setDraftMenu(cloneMenu(savedMenu));
    setSaveStatus('');
  };

  return (
    <AdminShell
      activeSection={section}
      onSelectSection={setSection}
      hasUnsavedChanges={dirtyCount > 0}
      dirtyCount={dirtyCount}
      saving={saving}
      saveStatus={saveStatus}
      onSave={handleSave}
      onDiscard={handleDiscard}
      onLogout={logout}
    >
      <AdminSectionEditor
        section={section}
        hero={draftHero}
        shop={draftShop}
        categories={draftMenu}
        onChangeHero={setDraftHero}
        onChangeShop={setDraftShop}
        onChangeCategories={setDraftMenu}
      />
    </AdminShell>
  );
};
