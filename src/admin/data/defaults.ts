import type { CategoryId } from '../../menu';

export type ChapterImages = Record<CategoryId, string>;

export interface HeroConfig {
  headlineEn: string;
  headlineAm: string;
  tagline: string;
  heroImage: string;
  logoImage: string;
  chapterImages: ChapterImages;
}

export interface ShopConfig {
  openTime: string;
  closeTime: string;
  phone: string;
  mapsUrl: string;
  wifiSsid: string;
  wifiPassword: string;
  tiktokUrl: string;
}

export interface SiteBundle {
  hero: HeroConfig;
  shop: ShopConfig;
  menu: unknown | null;
}

export const DEFAULT_CHAPTER_IMAGES: ChapterImages = {
  hot: '/assets/3.jpg',
  tea: '/assets/11.jpg',
  cold: '/assets/4.jpg',
  breakfast: '/assets/1.jpg',
  snacks: '/assets/5.jpg',
  water: '/assets/2.jpg',
};

export const DEFAULT_HERO: HeroConfig = {
  headlineEn: 'THIS IS ATI',
  headlineAm: 'አቲ ቡና',
  tagline: 'From nature to your cup',
  heroImage: '/images/ati-ceremony-hero.webp',
  logoImage: '/assets/ati.png',
  chapterImages: DEFAULT_CHAPTER_IMAGES,
};

export const DEFAULT_SHOP: ShopConfig = {
  openTime: '08:00',
  closeTime: '21:00',
  phone: '0981005670',
  mapsUrl: '',
  wifiSsid: 'ATI Coffee Guest',
  wifiPassword: '',
  tiktokUrl: 'https://www.tiktok.com/@aticoffee27',
};

export const DEFAULT_SITE_BUNDLE: SiteBundle = {
  hero: DEFAULT_HERO,
  shop: DEFAULT_SHOP,
  menu: null,
};
