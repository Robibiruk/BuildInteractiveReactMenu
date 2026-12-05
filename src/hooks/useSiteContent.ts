import { useEffect, useState } from 'react';
import {
  DEFAULT_CHAPTER_IMAGES, DEFAULT_HERO,
  DEFAULT_SHOP,
  DEFAULT_SITE_BUNDLE,
  type SiteBundle,
} from '../admin/data/defaults';

export function useSiteContent(): SiteBundle {
  const [content, setContent] = useState<SiteBundle>(DEFAULT_SITE_BUNDLE);

  useEffect(() => {
    let active = true;
    fetch('/api/content')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.content) return;
        const c = data.content;
        setContent({
          hero: { ...DEFAULT_HERO, ...(c.hero || {}), chapterImages: { ...DEFAULT_CHAPTER_IMAGES, ...(c.hero?.chapterImages || {}) } },
          shop: { ...DEFAULT_SHOP, ...(c.shop || {}) },
          menu: c.menu ?? null,
        });
      })
      .catch(() => {
        // Keep typed defaults if API is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  return content;
}
