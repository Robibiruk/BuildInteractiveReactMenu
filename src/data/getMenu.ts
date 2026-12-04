import { menu, type MenuCategory } from "../menu";

export async function getMenu(): Promise<MenuCategory[]> {
  return menu.map((category) => ({
    ...category,
    items: category.items.map((item) => ({ ...item, available: item.available ?? true })),
  }));
}
