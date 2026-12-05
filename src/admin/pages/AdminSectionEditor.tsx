import React, { useMemo, useState } from 'react';
import type { CategoryId, IconArchetype, MenuCategory, MenuItem, MenuTag } from '../../menu';
import { ImageUploadField } from '../components/ImageUploadField';
import type { HeroConfig, ShopConfig } from '../data/defaults';
import type { AdminSectionId } from '../types';

interface Props {
  section: AdminSectionId;
  hero: HeroConfig;
  shop: ShopConfig;
  categories: MenuCategory[];
  onChangeHero: (next: HeroConfig) => void;
  onChangeShop: (next: ShopConfig) => void;
  onChangeCategories: (next: MenuCategory[]) => void;
}

const ALL_TAGS: MenuTag[] = ['featured', 'fasting', 'hot', 'iced'];
const ALL_ICONS: IconArchetype[] = [
  'espressoCup',
  'tallGlass',
  'jebenaPot',
  'teaCup',
  'breakfastPlate',
  'bottle',
];

export const AdminSectionEditor: React.FC<Props> = ({
  section,
  hero,
  shop,
  categories,
  onChangeHero,
  onChangeShop,
  onChangeCategories,
}) => {
  const [activeCat, setActiveCat] = useState<CategoryId | 'all'>('all');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const allItems = useMemo(
    () => categories.flatMap((c) => c.items),
    [categories]
  );

  const totalItems = allItems.length;

  const updateItem = (catId: CategoryId, itemId: string, patch: Partial<MenuItem>) => {
    onChangeCategories(
      categories.map((cat) =>
        cat.id !== catId
          ? cat
          : {
              ...cat,
              items: cat.items.map((it) => (it.id === itemId ? { ...it, ...patch } : it)),
            }
      )
    );
  };

  const moveItem = (catId: CategoryId, index: number, dir: -1 | 1) => {
    onChangeCategories(
      categories.map((cat) => {
        if (cat.id !== catId) return cat;
        const target = index + dir;
        if (target < 0 || target >= cat.items.length) return cat;
        const next = [...cat.items];
        [next[index], next[target]] = [next[target], next[index]];
        return { ...cat, items: next };
      })
    );
  };

  const deleteItem = (catId: CategoryId, itemId: string) => {
    onChangeCategories(
      categories.map((cat) =>
        cat.id !== catId ? cat : { ...cat, items: cat.items.filter((it) => it.id !== itemId) }
      )
    );
    if (expandedId === itemId) setExpandedId(null);
  };

  const addItem = () => {
    const targetCat: CategoryId = activeCat === 'all' ? (categories[0]?.id || 'hot') : activeCat;
    const slug = `item-${Date.now().toString(36)}`;
    const newItem: MenuItem = {
      id: `${targetCat}-${slug}`,
      slug,
      category: targetCat,
      name: { en: 'New Item', am: 'አዲስ' },
      price: 100,
      description: { en: '', am: '' },
      icon: targetCat === 'breakfast' || targetCat === 'snacks' ? 'breakfastPlate' : 'espressoCup',
      tags: [],
      available: true,
    };
    onChangeCategories(
      categories.map((cat) =>
        cat.id === targetCat ? { ...cat, items: [newItem, ...cat.items] } : cat
      )
    );
    setExpandedId(newItem.id);
  };

  const toggleTag = (catId: CategoryId, item: MenuItem, tag: MenuTag) => {
    const has = item.tags.includes(tag);
    const nextTags = has ? item.tags.filter((t) => t !== tag) : [...item.tags, tag];
    updateItem(catId, item.id, { tags: nextTags });
  };

  if (section === 'hero') {
    return (
      <div className="adm-section">
        <div className="adm-page-head">
          <div>
            <h1 className="adm-page-title">Hero & Brand</h1>
            <p className="adm-page-sub">Control the ceremony hero banner, bilingual headline, tagline, and logo.</p>
          </div>
        </div>

        <div className="adm-card">
          <div className="adm-form-grid">
            <div className="adm-field">
              <label className="adm-label">Headline (English)</label>
              <input
                className="adm-input"
                value={hero.headlineEn}
                onChange={(e) => onChangeHero({ ...hero, headlineEn: e.target.value })}
              />
            </div>

            <div className="adm-field">
              <label className="adm-label">Headline (Amharic)</label>
              <input
                className="adm-input"
                value={hero.headlineAm}
                onChange={(e) => onChangeHero({ ...hero, headlineAm: e.target.value })}
              />
            </div>

            <div className="adm-field adm-span-2">
              <label className="adm-label">Tagline</label>
              <input
                className="adm-input"
                value={hero.tagline}
                onChange={(e) => onChangeHero({ ...hero, tagline: e.target.value })}
              />
            </div>

            <div className="adm-span-2">
              <ImageUploadField
                label="Ceremony Hero Banner (16:9)"
                value={hero.heroImage}
                preset="hero"
                onChange={(url) => onChangeHero({ ...hero, heroImage: url })}
              />
            </div>

            <div className="adm-span-2">
              <ImageUploadField
                label="Logo Medallion (1:1)"
                value={hero.logoImage}
                preset="logo"
                onChange={(url) => onChangeHero({ ...hero, logoImage: url })}
              />
            </div>
          </div>
        </div>

        <div className="adm-card">
          <div>
            <h2 className="adm-page-title" style={{ fontSize: 18 }}>Chapter Backgrounds</h2>
            <p className="adm-page-sub">Background photos for the 6 category cards under &ldquo;Choose a Chapter — The menu&rdquo;.</p>
          </div>

          <div className="adm-form-grid">
            {([
              ['hot', '01 · Hot Drinks'],
              ['tea', '02 · Tea'],
              ['cold', '03 · Cold Drinks'],
              ['breakfast', '04 · Breakfast'],
              ['snacks', '05 · Snacks'],
              ['water', '06 · Water & Soft Drinks'],
            ] as const).map(([catId, label]) => (
              <ImageUploadField
                key={catId}
                label={label}
                value={hero.chapterImages?.[catId]}
                preset="hero"
                onChange={(url) =>
                  onChangeHero({
                    ...hero,
                    chapterImages: {
                      ...hero.chapterImages,
                      [catId]: url,
                    },
                  })
                }
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (section === 'shop') {
    return (
      <div className="adm-section">
        <div className="adm-page-head">
          <div>
            <h1 className="adm-page-title">Shop & Guest Drawer</h1>
            <p className="adm-page-sub">Manage opening hours, phone, guest Wi-Fi credentials, and social links.</p>
          </div>
        </div>

        <div className="adm-card">
          <div className="adm-form-grid">
            <div className="adm-field">
              <label className="adm-label">Opening Time</label>
              <input
                className="adm-input"
                value={shop.openTime}
                onChange={(e) => onChangeShop({ ...shop, openTime: e.target.value })}
                placeholder="08:00"
              />
            </div>

            <div className="adm-field">
              <label className="adm-label">Closing Time</label>
              <input
                className="adm-input"
                value={shop.closeTime}
                onChange={(e) => onChangeShop({ ...shop, closeTime: e.target.value })}
                placeholder="21:00"
              />
            </div>

            <div className="adm-field">
              <label className="adm-label">Phone Number</label>
              <input
                className="adm-input"
                value={shop.phone}
                onChange={(e) => onChangeShop({ ...shop, phone: e.target.value })}
              />
            </div>

            <div className="adm-field">
              <label className="adm-label">TikTok URL</label>
              <input
                className="adm-input"
                value={shop.tiktokUrl}
                onChange={(e) => onChangeShop({ ...shop, tiktokUrl: e.target.value })}
              />
            </div>

            <div className="adm-field">
              <label className="adm-label">Guest Wi-Fi Name (SSID)</label>
              <input
                className="adm-input"
                value={shop.wifiSsid}
                onChange={(e) => onChangeShop({ ...shop, wifiSsid: e.target.value })}
              />
            </div>

            <div className="adm-field">
              <label className="adm-label">Guest Wi-Fi Password</label>
              <input
                className="adm-input"
                value={shop.wifiPassword}
                onChange={(e) => onChangeShop({ ...shop, wifiPassword: e.target.value })}
              />
            </div>

            <div className="adm-field adm-span-2">
              <label className="adm-label">Google Maps URL</label>
              <input
                className="adm-input"
                value={shop.mapsUrl}
                onChange={(e) => onChangeShop({ ...shop, mapsUrl: e.target.value })}
                placeholder="https://maps.google.com/..."
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Menu & Prices Section
  const q = query.trim().toLowerCase();
  const visibleCategories = categories.filter((c) => activeCat === 'all' || c.id === activeCat);

  return (
    <div className="adm-section">
      <div className="adm-page-head">
        <div>
          <h1 className="adm-page-title">Menu & Prices ({totalItems})</h1>
          <p className="adm-page-sub">
            Edit names, ETB prices, cropped photos, tasting notes, availability, order, and &ldquo;Pairs with&rdquo; links.
          </p>
        </div>
        <button type="button" className="adm-btn adm-btn--primary" onClick={addItem}>
          + Add Item
        </button>
      </div>

      <div className="adm-toolbar">
        <input
          className="adm-input adm-search"
          placeholder="Search by English or Amharic name..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="adm-tabs">
        <button
          type="button"
          className={`adm-tab ${activeCat === 'all' ? 'adm-tab--active' : ''}`}
          onClick={() => setActiveCat('all')}
        >
          All ({totalItems})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`adm-tab ${activeCat === cat.id ? 'adm-tab--active' : ''}`}
            onClick={() => setActiveCat(cat.id)}
          >
            {cat.name.en} ({cat.items.length})
          </button>
        ))}
      </div>

      <div className="adm-item-list">
        {visibleCategories.map((cat) =>
          cat.items.map((item, idx) => {
            if (
              q &&
              !item.name.en.toLowerCase().includes(q) &&
              !item.name.am.toLowerCase().includes(q) &&
              !cat.name.en.toLowerCase().includes(q)
            ) {
              return null;
            }

            const isOpen = expandedId === item.id;
            const pairedItem = allItems.find((x) => x.id === item.pairsWith);

            return (
              <div key={item.id} className="adm-item-card">
                <div className="adm-item-row">
                  {item.image ? (
                    <img src={item.image} alt={item.name.en} className="adm-item-thumb" />
                  ) : (
                    <div className="adm-item-thumb adm-item-thumb--empty">No img</div>
                  )}

                  <div className="adm-item-meta">
                    <div className="adm-item-name">
                      <span>{item.name.en}</span>
                      <span className="adm-badge">
                        {item.price != null ? `${item.price} ETB` : 'No price'}
                      </span>
                      {item.available === false && (
                        <span className="adm-badge adm-badge--off">Hidden</span>
                      )}
                    </div>
                    <div className="adm-item-sub">
                      {cat.name.en} · {item.name.am}
                      {pairedItem ? ` · Pairs with ${pairedItem.name.en}` : ''}
                    </div>
                  </div>

                  <div className="adm-item-actions">
                    <button
                      type="button"
                      className="adm-icon-btn"
                      title="Move up"
                      disabled={idx === 0}
                      onClick={() => moveItem(cat.id, idx, -1)}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="adm-icon-btn"
                      title="Move down"
                      disabled={idx === cat.items.length - 1}
                      onClick={() => moveItem(cat.id, idx, 1)}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="adm-icon-btn"
                      onClick={() => setExpandedId(isOpen ? null : item.id)}
                    >
                      {isOpen ? 'Close' : 'Edit'}
                    </button>
                    <button
                      type="button"
                      className="adm-icon-btn adm-icon-btn--danger"
                      onClick={() => deleteItem(cat.id, item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="adm-item-body">
                    <div className="adm-form-grid">
                      <div className="adm-field">
                        <label className="adm-label">Name (English)</label>
                        <input
                          className="adm-input"
                          value={item.name.en}
                          onChange={(e) =>
                            updateItem(cat.id, item.id, {
                              name: { ...item.name, en: e.target.value },
                            })
                          }
                        />
                      </div>

                      <div className="adm-field">
                        <label className="adm-label">Name (Amharic)</label>
                        <input
                          className="adm-input"
                          value={item.name.am}
                          onChange={(e) =>
                            updateItem(cat.id, item.id, {
                              name: { ...item.name, am: e.target.value },
                            })
                          }
                        />
                      </div>

                      <div className="adm-field">
                        <label className="adm-label">Price (ETB)</label>
                        <input
                          type="number"
                          className="adm-input"
                          value={item.price ?? ''}
                          onChange={(e) =>
                            updateItem(cat.id, item.id, {
                              price: e.target.value === '' ? undefined : Number(e.target.value),
                            })
                          }
                        />
                      </div>

                      <div className="adm-field">
                        <label className="adm-label">Pairs With (Recommended Companion)</label>
                        <select
                          className="adm-select"
                          value={item.pairsWith || ''}
                          onChange={(e) =>
                            updateItem(cat.id, item.id, {
                              pairsWith: e.target.value || undefined,
                            })
                          }
                        >
                          <option value="">None</option>
                          {allItems
                            .filter((x) => x.id !== item.id)
                            .map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.name.en} ({opt.category})
                              </option>
                            ))}
                        </select>
                      </div>

                      <div className="adm-field">
                        <label className="adm-label">Description (English)</label>
                        <textarea
                          className="adm-textarea"
                          value={item.description.en}
                          onChange={(e) =>
                            updateItem(cat.id, item.id, {
                              description: { ...item.description, en: e.target.value },
                            })
                          }
                        />
                      </div>

                      <div className="adm-field">
                        <label className="adm-label">Description (Amharic)</label>
                        <textarea
                          className="adm-textarea"
                          value={item.description.am}
                          onChange={(e) =>
                            updateItem(cat.id, item.id, {
                              description: { ...item.description, am: e.target.value },
                            })
                          }
                        />
                      </div>

                      <div className="adm-field">
                        <label className="adm-label">Icon Archetype</label>
                        <select
                          className="adm-select"
                          value={item.icon}
                          onChange={(e) =>
                            updateItem(cat.id, item.id, {
                              icon: e.target.value as IconArchetype,
                            })
                          }
                        >
                          {ALL_ICONS.map((ic) => (
                            <option key={ic} value={ic}>
                              {ic}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="adm-field">
                        <label className="adm-label">Availability</label>
                        <div className="adm-chip-group">
                          <button
                            type="button"
                            className={`adm-chip ${item.available !== false ? 'adm-chip--active' : ''}`}
                            onClick={() => updateItem(cat.id, item.id, { available: true })}
                          >
                            Available
                          </button>
                          <button
                            type="button"
                            className={`adm-chip ${item.available === false ? 'adm-chip--active' : ''}`}
                            onClick={() => updateItem(cat.id, item.id, { available: false })}
                          >
                            Sold Out / Hidden
                          </button>
                        </div>
                      </div>

                      <div className="adm-field adm-span-2">
                        <label className="adm-label">Tags</label>
                        <div className="adm-chip-group">
                          {ALL_TAGS.map((tag) => (
                            <button
                              key={tag}
                              type="button"
                              className={`adm-chip ${item.tags.includes(tag) ? 'adm-chip--active' : ''}`}
                              onClick={() => toggleTag(cat.id, item, tag)}
                            >
                              {tag}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="adm-form-grid adm-form-grid--3 adm-span-2">
                        {(['strength', 'sweetness', 'milk'] as const).map((metric) => (
                          <div key={metric} className="adm-field">
                            <label className="adm-label" style={{ textTransform: 'capitalize' }}>
                              {metric} (1–3)
                            </label>
                            <select
                              className="adm-select"
                              value={item[metric] ?? ''}
                              onChange={(e) =>
                                updateItem(cat.id, item.id, {
                                  [metric]: e.target.value ? (Number(e.target.value) as 1 | 2 | 3) : undefined,
                                })
                              }
                            >
                              <option value="">None</option>
                              <option value="1">1 — Light</option>
                              <option value="2">2 — Medium</option>
                              <option value="3">3 — Rich</option>
                            </select>
                          </div>
                        ))}
                      </div>

                      <div className="adm-span-2">
                        <ImageUploadField
                          label="Item Photo (Crop & Replace)"
                          value={item.image}
                          preset="card"
                          onChange={(url) => updateItem(cat.id, item.id, { image: url })}
                          onRemove={() => updateItem(cat.id, item.id, { image: undefined })}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
