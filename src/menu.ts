export type CategoryId = "hot" | "tea" | "cold" | "breakfast" | "water";

export type MenuItem = {
  name: string;
  price: number;
  slug: string;
  fallback?: string;
  featured?: boolean;
  icon?: "water" | "cola";
};

export type Category = {
  id: CategoryId;
  label: string;
  title: string;
  amharic?: string;
  items: MenuItem[];
};

export const images = {
  logo: "/assets/3800d.png",
  hero: "/assets/5034f.png",
  hot: "/assets/3.jpg",
  cold: "/assets/4.jpg",
  breakfast: "/assets/1.jpg",
  tea: "/assets/11.jpg",
  mojito: "/assets/10.jpg",
  water: "/assets/2.jpg",
  siphon: "/assets/3.jpg",
  machine: "/assets/6.jpg",
  macchiato: "/images/macchiato.jpg",
  fasting: "/assets/3.jpg",
  latte: "/assets/6.jpg",
  cappuccino: "/assets/3.jpg",
  caramel: "/assets/4.jpg",
};

const item = (
  name: string,
  price: number,
  slug: string,
  fallback?: string,
  featured = false,
): MenuItem => ({ name, price, slug, fallback, featured });

export const categories: Category[] = [
  {
    id: "hot",
    label: "Hot Drinks",
    title: "Hot Drinks",
    items: [
      item("Siphon Coffee", 60, "siphon-coffee", images.siphon, true),
      item("Machine Coffee", 80, "machine-coffee", images.machine),
      item("Macchiato", 100, "macchiato", images.macchiato),
      item("Double Macchiato", 190, "double-macchiato", images.macchiato),
      item("Fasting Macchiato", 120, "fasting-macchiato", images.fasting),
      item("Double Fasting Macchiato", 220, "double-fasting-macchiato", images.fasting),
      item("Americano", 90, "americano", images.hot),
      item("Cafe Latte", 140, "cafe-latte", images.latte),
      item("Cappuccino", 150, "cappuccino", images.cappuccino),
      item("Caramel", 150, "caramel", images.caramel),
      item("Milk", 120, "milk", images.hot),
      item("Hot Chocolate", 170, "hot-chocolate", images.hot),
      item("Espresso", 90, "espresso", images.hot),
    ],
  },
  {
    id: "tea",
    label: "Tea",
    title: "Tea",
    items: [
      item("Special Tea", 140, "special-tea", images.tea, true),
      item("Normal Tea", 50, "normal-tea", images.tea),
      item("Double Tea", 90, "double-tea", images.tea),
      item("Lemon Tea", 70, "lemon-tea", images.tea),
      item("Ginger Tea", 70, "ginger-tea", images.tea),
      item("Moringal Green Tea", 80, "moringal-green-tea", images.tea),
      item("Peanut Tea", 110, "peanut-tea", images.tea),
      item("Orange Tea", 80, "orange-tea", images.tea),
      item("Pineapple Tea", 80, "pineapple-tea", images.tea),
      item("Mango Tea", 80, "mango-tea", images.tea),
      item("Spires", 70, "spires", images.tea),
    ],
  },
  {
    id: "cold",
    label: "Cold Drinks",
    title: "Cold Drinks",
    items: [
      item("Ice Tea", 200, "ice-tea", images.cold),
      item("Ice Coffee", 220, "ice-coffee", images.cold),
      item("Ice Mocha", 260, "ice-mocha", images.cold),
      item("Ice Caramel", 270, "ice-caramel", images.cold),
      item("Lemon Mojito", 160, "lemon-mojito", images.mojito),
      item("Strawberry Mojito", 180, "strawberry-mojito", images.mojito),
    ],
  },
  {
    id: "breakfast",
    label: "ቁርስ · Breakfast",
    title: "Breakfast",
    amharic: "ቁርስ",
    items: [
      item("እንቁላል ሳንዱች", 260, "breakfast-01", images.breakfast),
      item("እንቁላል ፍርፍር", 250, "breakfast-02", images.breakfast),
      item("እንቁላል ስልስ", 280, "breakfast-03", images.breakfast),
      item("እንቁላል ስፔሻል", 300, "breakfast-04", images.breakfast),
      item("ፉል", 250, "breakfast-05", images.breakfast),
      item("ስፔሻል ፉል", 280, "breakfast-06", images.breakfast),
      item("ጨጨብሳ", 250, "breakfast-07", images.breakfast),
      item("ጨጨብሳ ስፔሻል", 300, "breakfast-08", images.breakfast),
      item("የጤፍ ጨጨብሳ", 280, "breakfast-09", images.breakfast),
      item("ቅንጬ", 200, "breakfast-10", images.breakfast),
      item("ቅንጬ በቅቤ", 250, "breakfast-11", images.breakfast),
      item("ፍርፍር", 250, "breakfast-12", images.breakfast),
    ],
  },
  {
    id: "water",
    label: "Water & Soft Drinks",
    title: "Water & Soft Drinks",
    amharic: "ውሃ እና ለስላሳ",
    items: [
      { ...item("ውሃ 1 ሊትር", 60, "water-01", images.water), icon: "water" },
      { ...item("ውሃ ½ ሊትር", 50, "water-02", images.water), icon: "water" },
      { ...item("ውሃ 2 ሊትር", 80, "water-03", images.water), icon: "water" },
      { ...item("ለስላሳ", 60, "water-04", images.water), icon: "cola" },
    ],
  },
];
