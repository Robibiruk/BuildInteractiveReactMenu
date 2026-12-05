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
