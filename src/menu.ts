export type Language = "en" | "am";
export type CategoryId = "hot" | "tea" | "cold" | "breakfast" | "water" | "snacks";
export type IconArchetype =
  | "espressoCup"
  | "tallGlass"
  | "jebenaPot"
  | "teaCup"
  | "breakfastPlate"
  | "bottle";
export type MenuTag = "fasting" | "featured" | "iced" | "hot";

export type LocalizedText = { en: string; am: string };

export type MenuItem = {
  id: string;
  slug: string;
  category: CategoryId;
  name: LocalizedText;
  price?: number;
  description: LocalizedText;
  image?: string;
  icon: IconArchetype;
  tags: MenuTag[];
  strength?: 1 | 2 | 3;
  sweetness?: 1 | 2 | 3;
  milk?: 1 | 2 | 3;
  pairsWith?: string;
  available?: boolean;
};

export type MenuCategory = {
  id: CategoryId;
  name: LocalizedText;
  shortName: LocalizedText;
  intro: LocalizedText;
  items: MenuItem[];
};

type ItemInput = Omit<MenuItem, "id" | "category" | "available"> & { available?: boolean };

const menuItem = (category: CategoryId, input: ItemInput): MenuItem => ({
  ...input,
  id: `${category}-${input.slug}`,
  category,
  available: input.available ?? true,
});

const category = (
  id: CategoryId,
  name: LocalizedText,
  shortName: LocalizedText,
  intro: LocalizedText,
  items: ItemInput[],
): MenuCategory => ({ id, name, shortName, intro, items: items.map((entry) => menuItem(id, entry)) });

export const images = {
  logo: "/assets/3800d.png",
  ceremony: "/assets/5034f.png",
  hot: "/assets/3.jpg",
  tea: "/assets/11.jpg",
  cold: "/assets/4.jpg",
  breakfast: "/assets/1.jpg",
  water: "/assets/2.jpg",
  snacks: "/assets/5.jpg",
} as const;

export const menu: MenuCategory[] = [
  category(
    "hot",
    { en: "Hot Drinks", am: "ትኩስ መጠጦች" },
    { en: "Hot", am: "ትኩስ" },
    {
      en: "The first pour: roasted, fragrant, and made to linger.",
      am: "የመጀመሪያው ዙር፤ የተጠበሰ፣ መዓዛው የሚቆይ።",
    },
    [
      {
        slug: "siphon-coffee",
        name: { en: "Siphon Coffee", am: "ሳይፈን ቡና" },
        price: 60,
        description: { en: "Clean, aromatic, and tea-like with a bright finish.", am: "ንጹህ፣ መዓዛማ እና ቀለል ያለ ፍጻሜ።" },
        image: "/images/siphon-coffee.jpg",
        icon: "jebenaPot",
        tags: ["featured", "fasting", "hot"],
        strength: 2,
        sweetness: 1,
        pairsWith: "breakfast-breakfast-07",
      },
      {
        slug: "machine-coffee",
        name: { en: "Machine Coffee", am: "ማሽን ቡና" },
        price: 80,
        description: { en: "A focused cup with cocoa depth and a smooth crema.", am: "የኮኮዋ ጥልቀት እና ለስላሳ ክሬማ።" },
        image: "/images/machine-coffee.jpg",
        icon: "espressoCup",
        tags: ["fasting", "hot"],
        strength: 3,
      },
      {
        slug: "macchiato",
        name: { en: "Macchiato", am: "ማኪያቶ" },
        price: 100,
        description: { en: "Bold espresso softened by a small cloud of milk.", am: "ጠንካራ ኤስፕሬሶ በትንሽ ወተት የለሰለሰ።" },
        image: "/images/macchiato.jpg",
        icon: "espressoCup",
        tags: ["hot"],
        strength: 3,
        milk: 1,
        pairsWith: "breakfast-breakfast-01",
      },
      {
        slug: "double-macchiato",
        name: { en: "Double Macchiato", am: "ድርብ ማኪያቶ" },
        price: 190,
        description: { en: "Two espresso shots marked with just a touch of milk.", am: "ሁለት ሾት ኤስፕሬሶ ከጥቂት ወተት ጋር።" },
        icon: "espressoCup",
        tags: ["hot"],
        strength: 3,
        milk: 1,
      },
      {
        slug: "fasting-macchiato",
        name: { en: "Fasting Macchiato", am: "የጾም ማኪያቶ" },
        price: 120,
        description: { en: "Espresso rounded with a light plant-based pour.", am: "ኤስፕሬሶ ከቀላል የእፅዋት ወተት ጋር።" },
        icon: "espressoCup",
        tags: ["fasting", "hot"],
        strength: 2,
        milk: 1,
      },
      {
        slug: "double-fasting-macchiato",
        name: { en: "Double Fasting Macchiato", am: "ድርብ የጾም ማኪያቶ" },
        price: 220,
        description: { en: "A stronger plant-based macchiato with lasting roast.", am: "ጠንካራ የጾም ማኪያቶ ከረጅም የቡና ጣዕም ጋር።" },
        icon: "espressoCup",
        tags: ["fasting", "hot"],
        strength: 3,
        milk: 1,
      },
      {
        slug: "americano",
        name: { en: "Americano", am: "አሜሪካኖ" },
        price: 90,
        description: { en: "Long, dark, and quietly expressive.", am: "ረጅም፣ ጥቁር እና የተረጋጋ ጣዕም።" },
        icon: "espressoCup",
        tags: ["fasting", "hot"],
        strength: 2,
      },
      {
        slug: "cafe-latte",
        name: { en: "Café Latte", am: "ካፌ ላቴ" },
        price: 140,
        description: { en: "Silky steamed milk over a mellow espresso base.", am: "ለስላሳ ወተት በኤስፕሬሶ ላይ።" },
        icon: "espressoCup",
        tags: ["hot"],
        strength: 1,
        milk: 3,
      },
      {
        slug: "cappuccino",
        name: { en: "Cappuccino", am: "ካፑቺኖ" },
        price: 150,
        description: { en: "Balanced espresso, milk, and airy foam.", am: "ሚዛናዊ ኤስፕሬሶ፣ ወተት እና አረፋ።" },
        icon: "espressoCup",
        tags: ["hot"],
        strength: 2,
        milk: 2,
      },
      {
        slug: "caramel",
        name: { en: "Caramel Latte", am: "ካራሜል ላቴ" },
        price: 150,
        description: { en: "Creamy coffee with a warm caramel finish.", am: "ክሬማማ ቡና ከሞቅ ያለ ካራሜል ጣዕም ጋር።" },
        icon: "espressoCup",
        tags: ["hot"],
        strength: 1,
        sweetness: 3,
        milk: 3,
      },
      {
        slug: "milk",
        name: { en: "Steamed Milk", am: "ትኩስ ወተት" },
        price: 120,
        description: { en: "Warm, softly textured milk.", am: "ሞቅ ያለ፣ ለስላሳ ወተት።" },
        icon: "teaCup",
        tags: ["hot"],
        milk: 3,
      },
      {
        slug: "hot-chocolate",
        name: { en: "Hot Chocolate", am: "ትኩስ ቸኮሌት" },
        price: 170,
        description: { en: "Deep cocoa, gently sweet and comforting.", am: "ጥልቅ የኮኮዋ ጣዕም፣ ለስላሳ እና ጣፋጭ።" },
        icon: "teaCup",
        tags: ["hot"],
        sweetness: 3,
        milk: 2,
      },
      {
        slug: "espresso",
        name: { en: "Espresso", am: "ኤስፕሬሶ" },
        price: 90,
        description: { en: "Compact, intense, and rich with roasted sweetness.", am: "አጭር፣ ጠንካራ እና የተጠበሰ ጣፋጭነት።" },
        icon: "espressoCup",
        tags: ["fasting", "hot"],
        strength: 3,
      },
    ],
  ),
  category(
    "tea",
    { en: "Tea", am: "ሻይ" },
    { en: "Tea", am: "ሻይ" },
    { en: "A soft pause between rounds, steeped with spice and garden notes.", am: "በዙሮች መካከል የሚሰጥ ረጋ ያለ የቅመም እና የአትክልት ጣዕም።" },
    [
      {
        slug: "special-tea",
        name: { en: "ATI Special Tea", am: "የአቲ ልዩ ሻይ" },
        price: 140,
        description: { en: "House spices, citrus, and black tea in a fragrant brew.", am: "የቤቱ ቅመማት፣ ሲትረስ እና ጥቁር ሻይ።" },
        image: "/images/special-tea.jpg",
        icon: "teaCup",
        tags: ["featured", "fasting", "hot"],
        sweetness: 1,
        pairsWith: "breakfast-breakfast-05",
      },
      {
        slug: "normal-tea",
        name: { en: "Classic Tea", am: "መደበኛ ሻይ" },
        price: 50,
        description: { en: "Clear black tea, simply brewed.", am: "በቀላሉ የተፈላ ጥቁር ሻይ።" },
        image: "/images/tea.jpg",
        icon: "teaCup",
        tags: ["fasting", "hot"],
      },
      {
        slug: "double-tea",
        name: { en: "Double Tea", am: "ድርብ ሻይ" },
        price: 90,
        description: { en: "A longer, stronger steep for slow conversation.", am: "ለረጅም ወግ የሚሆን ጠንካራ ሻይ።" },
        icon: "teaCup",
        tags: ["fasting", "hot"],
        strength: 2,
      },
      {
        slug: "lemon-tea",
        name: { en: "Lemon Tea", am: "ሎሚ ሻይ" },
        price: 70,
        description: { en: "Bright lemon lifts a clean black tea.", am: "ትኩስ ሎሚ ከንጹህ ጥቁር ሻይ ጋር።" },
        icon: "teaCup",
        tags: ["fasting", "hot"],
        sweetness: 1,
      },
      {
        slug: "ginger-tea",
        name: { en: "Ginger Tea", am: "ዝንጅብል ሻይ" },
        price: 70,
        description: { en: "Warming ginger with a clean, lively finish.", am: "ሞቅ ያለ ዝንጅብል ከደማቅ ፍጻሜ ጋር።" },
        icon: "teaCup",
        tags: ["fasting", "hot"],
        strength: 1,
      },
      {
        slug: "moringa-green-tea",
        name: { en: "Moringa Green Tea", am: "ሞሪንጋ አረንጓዴ ሻይ" },
        price: 80,
        description: { en: "Grassy, light, and quietly restorative.", am: "ቀላል፣ አረንጓዴ እና አድስ ያለ ጣዕም።" },
        icon: "teaCup",
        tags: ["fasting", "hot"],
      },
      {
        slug: "peanut-tea",
        name: { en: "Peanut Tea", am: "ለውዝ ሻይ" },
        price: 110,
        description: { en: "Nutty, rounded, and softly creamy.", am: "የለውዝ ጣዕም ያለው፣ ለስላሳ እና ክሬማማ።" },
        icon: "teaCup",
        tags: ["hot"],
        sweetness: 1,
        milk: 1,
      },
      {
        slug: "orange-tea",
        name: { en: "Orange Tea", am: "ብርቱካን ሻይ" },
        price: 80,
        description: { en: "Orange peel brings a fragrant citrus edge.", am: "መዓዛማ የብርቱካን ልጣጭ ጣዕም።" },
        icon: "teaCup",
        tags: ["fasting", "hot"],
        sweetness: 1,
      },
      {
        slug: "pineapple-tea",
        name: { en: "Pineapple Tea", am: "አናናስ ሻይ" },
        price: 80,
        description: { en: "Tropical sweetness over a delicate tea base.", am: "ቀላል ሻይ ላይ የአናናስ ጣፋጭነት።" },
        icon: "teaCup",
        tags: ["fasting", "hot"],
        sweetness: 2,
      },
      {
        slug: "mango-tea",
        name: { en: "Mango Tea", am: "ማንጎ ሻይ" },
        price: 80,
        description: { en: "Soft mango aroma with a mellow finish.", am: "ለስላሳ የማንጎ መዓዛ እና ጣዕም።" },
        icon: "teaCup",
        tags: ["fasting", "hot"],
        sweetness: 2,
      },
      {
        slug: "spiced-tea",
        name: { en: "Spiced Tea", am: "ቅመም ሻይ" },
        price: 70,
        description: { en: "Aromatic spice, warm and gently lively.", am: "መዓዛማ ቅመም፣ ሞቅ ያለ እና ደማቅ።" },
        icon: "teaCup",
        tags: ["fasting", "hot"],
        strength: 1,
      },
    ],
  ),
  category(
    "cold",
    { en: "Cold Drinks", am: "ቀዝቃዛ መጠጦች" },
    { en: "Cold", am: "ቀዝቃዛ" },
    { en: "The cooling round: bright pours for Addis afternoons.", am: "የማቀዝቀዣ ዙር፤ ለአዲስ አበባ ከሰዓት የሚሆኑ ደማቅ መጠጦች።" },
    [
      {
        slug: "ice-tea",
        name: { en: "Iced Tea", am: "ቀዝቃዛ ሻይ" },
        price: 200,
        description: { en: "Chilled black tea with a crisp, clean finish.", am: "ቀዝቃዛ ጥቁር ሻይ ከንጹህ ፍጻሜ ጋር።" },
        icon: "tallGlass",
        tags: ["featured", "fasting", "iced"],
        sweetness: 1,
      },
      {
        slug: "ice-coffee",
        name: { en: "Iced Coffee", am: "ቀዝቃዛ ቡና" },
        price: 220,
        description: { en: "Roast-forward coffee poured long over ice.", am: "የተጠበሰ ቡና በበረዶ ላይ የቀረበ።" },
        icon: "tallGlass",
        tags: ["fasting", "iced"],
        strength: 2,
      },
      {
        slug: "ice-mocha",
        name: { en: "Iced Mocha", am: "ቀዝቃዛ ሞካ" },
        price: 260,
        description: { en: "Cold espresso, cocoa, and milk in a rich pour.", am: "ቀዝቃዛ ኤስፕሬሶ፣ ኮኮዋ እና ወተት።" },
        image: "/images/ice-mocha.jpg",
        icon: "tallGlass",
        tags: ["iced"],
        strength: 2,
        sweetness: 2,
        milk: 2,
      },
      {
        slug: "ice-caramel",
        name: { en: "Iced Caramel", am: "ቀዝቃዛ ካራሜል" },
        price: 270,
        description: { en: "Creamy iced coffee with a deep caramel ribbon.", am: "ክሬማማ ቀዝቃዛ ቡና ከካራሜል ጋር።" },
        image: "/images/ice-caramel.jpg",
        icon: "tallGlass",
        tags: ["iced"],
        strength: 1,
        sweetness: 3,
        milk: 3,
      },
      {
        slug: "lemon-mojito",
        name: { en: "Lemon Mojito", am: "ሎሚ ሞሂቶ" },
        price: 160,
        description: { en: "Lemon, mint, and sparkling brightness.", am: "ሎሚ፣ ናና እና የሚያንጸባርቅ ትኩስነት።" },
        image: "/images/lemon-mojito.jpg",
        icon: "tallGlass",
        tags: ["fasting", "iced"],
        sweetness: 2,
      },
      {
        slug: "strawberry-mojito",
        name: { en: "Strawberry Mojito", am: "እንጆሪ ሞሂቶ" },
        price: 180,
        description: { en: "Strawberry and mint, vivid and lightly sparkling.", am: "እንጆሪ እና ናና፣ ደማቅ እና ቀላል ብልጭታ።" },
        image: "/images/strawberry-mojito.jpg",
        icon: "tallGlass",
        tags: ["fasting", "iced"],
        sweetness: 3,
      },
    ],
  ),
  category(
    "breakfast",
    { en: "Breakfast", am: "ቁርስ" },
    { en: "Breakfast", am: "ቁርስ" },
    { en: "Morning plates for sharing, grounding the ceremony.", am: "ሥነ ሥርዓቱን የሚያሟሉ ለጠዋት የሚጋሩ ምግቦች።" },
    [
      {
        slug: "breakfast-01",
        name: { en: "Egg Sandwich", am: "እንቁላል ሳንዱች" },
        price: 260,
        description: { en: "Soft egg, fresh bread, and a savory house spread.", am: "ለስላሳ እንቁላል፣ ትኩስ ዳቦ እና የቤቱ ቅመም።" },
        image: "/images/breakfast-01.jpg",
        icon: "breakfastPlate",
        tags: ["featured"],
        pairsWith: "hot-macchiato",
      },
      {
        slug: "breakfast-02",
        name: { en: "Egg Firfir", am: "እንቁላል ፍርፍር" },
        price: 250,
        description: { en: "Torn injera folded with egg and warm berbere.", am: "ፍርፍር ከእንቁላል እና በርበሬ ጋር።" },
        icon: "breakfastPlate",
        tags: [],
      },
      {
        slug: "breakfast-03",
        name: { en: "Egg Silsi", am: "እንቁላል ስልስ" },
        price: 280,
        description: { en: "Eggs simmered in a bright, spiced tomato sauce.", am: "እንቁላል በቅመም የቲማቲም ስልስ ውስጥ።" },
        icon: "breakfastPlate",
        tags: [],
      },
      {
        slug: "breakfast-04",
        name: { en: "ATI Special Eggs", am: "እንቁላል ስፔሻል" },
        price: 300,
        description: { en: "Our generous egg plate with vegetables and house spice.", am: "ልዩ የእንቁላል ምግብ ከአትክልት እና ቅመም ጋር።" },
        icon: "breakfastPlate",
        tags: [],
      },
      {
        slug: "breakfast-05",
        name: { en: "Ful", am: "ፉል" },
        price: 250,
        description: { en: "Slow-cooked fava beans, tomato, onion, and green chili.", am: "ቀስ ብሎ የበሰለ ባቄላ፣ ቲማቲም፣ ሽንኩርት እና ቃሪያ።" },
        icon: "breakfastPlate",
        tags: ["fasting"],
        pairsWith: "tea-special-tea",
      },
      {
        slug: "breakfast-06",
        name: { en: "Special Ful", am: "ስፔሻል ፉል" },
        price: 280,
        description: { en: "Fava beans layered with house toppings and warm spice.", am: "ፉል ከልዩ ማጣፈጫዎች እና ቅመም ጋር።" },
        icon: "breakfastPlate",
        tags: ["fasting"],
      },
      {
        slug: "breakfast-07",
        name: { en: "Chechebsa", am: "ጨጨብሳ" },
        price: 250,
        description: { en: "Warm torn flatbread coated in berbere and spiced oil.", am: "ትኩስ ቂጣ ከበርበሬ እና ዘይት ጋር።" },
        icon: "breakfastPlate",
        tags: ["fasting"],
        pairsWith: "hot-siphon-coffee",
      },
      {
        slug: "breakfast-08",
        name: { en: "Special Chechebsa", am: "ጨጨብሳ ስፔሻል" },
        price: 300,
        description: { en: "A fuller house chechebsa with layered spice.", am: "የቤቱ ልዩ ጨጨብሳ ከተደራረበ ቅመም ጋር።" },
        icon: "breakfastPlate",
        tags: [],
      },
      {
        slug: "breakfast-09",
        name: { en: "Teff Chechebsa", am: "የጤፍ ጨጨብሳ" },
        price: 280,
        description: { en: "Earthy teff bread tossed with warming berbere.", am: "የጤፍ ቂጣ ከሞቅ ያለ በርበሬ ጋር።" },
        icon: "breakfastPlate",
        tags: ["fasting"],
      },
      {
        slug: "breakfast-10",
        name: { en: "Kinche", am: "ቅንጬ" },
        price: 200,
        description: { en: "Cracked wheat, slow-cooked until tender.", am: "ቀስ ብሎ የበሰለ የስንዴ ቅንጬ።" },
        icon: "breakfastPlate",
        tags: ["fasting"],
      },
      {
        slug: "breakfast-11",
        name: { en: "Kinche with Butter", am: "ቅንጬ በቅቤ" },
        price: 250,
        description: { en: "Tender cracked wheat finished with fragrant butter.", am: "ለስላሳ ቅንጬ በመዓዛማ ቅቤ።" },
        icon: "breakfastPlate",
        tags: [],
      },
      {
        slug: "breakfast-12",
        name: { en: "Firfir", am: "ፍርፍር" },
        price: 250,
        description: { en: "Injera folded into a rich, warmly spiced sauce.", am: "እንጀራ በደንብ ከተቀመመ ስልስ ጋር።" },
        icon: "breakfastPlate",
        tags: ["fasting"],
      },
    ],
  ),
  category(
    "snacks",
    { en: "Snacks", am: "መክሰስ" },
    { en: "Snacks", am: "መክሰስ" },
    {
      en: "Small savory plates for the table, made for sharing between rounds.",
      am: "በቡና ዙሮች መካከል ለመጋራት የሚሆኑ ቀላል መክሰሶች።",
    },
    [
      {
        slug: "french-fries",
        name: { en: "French Fries", am: "ፍሬንች ፍራይስ" },
        description: {
          en: "Golden, crisp fries served hot for the table.",
          am: "ወርቃማ እና ተንኮል ያለ ትኩስ ፍሬንች ፍራይስ።",
        },
        icon: "breakfastPlate",
        tags: ["featured"],
      },
      {
        slug: "sambusa",
        name: { en: "Sambusa", am: "ሳምቡሳ" },
        description: {
          en: "A crisp, savory pastry with a warmly spiced filling.",
          am: "በቅመም የተሞላ ተንኮል ያለ ሳምቡሳ።",
        },
        icon: "breakfastPlate",
        tags: [],
      },
    ],
  ),
  category(
    "water",
    { en: "Water & Soft Drinks", am: "ውሃ እና ለስላሳ" },
    { en: "Water", am: "ውሃ" },
    { en: "A clear finish for the table and the road ahead.", am: "ለጠረጴዛው እና ለቀጣዩ ጉዞ ንጹህ ፍጻሜ።" },
    [
      {
        slug: "water-01",
        name: { en: "Water · 1 litre", am: "ውሃ 1 ሊትር" },
        price: 60,
        description: { en: "Still bottled water.", am: "የታሸገ ውሃ።" },
        icon: "bottle",
        tags: ["featured", "fasting"],
      },
      {
        slug: "water-02",
        name: { en: "Water · ½ litre", am: "ውሃ ½ ሊትር" },
        price: 50,
        description: { en: "Still bottled water.", am: "የታሸገ ውሃ።" },
        icon: "bottle",
        tags: ["fasting"],
      },
      {
        slug: "water-03",
        name: { en: "Water · 2 litres", am: "ውሃ 2 ሊትር" },
        price: 80,
        description: { en: "Large still bottled water for the table.", am: "ለጠረጴዛ የሚሆን ትልቅ የታሸገ ውሃ።" },
        icon: "bottle",
        tags: ["fasting"],
      },
      {
        slug: "soft-drink",
        name: { en: "Soft Drink", am: "ለስላሳ" },
        price: 60,
        description: { en: "Ask your server for today’s selection.", am: "የዛሬን ምርጫ አስተናጋጅዎን ይጠይቁ።" },
        icon: "bottle",
        tags: ["fasting", "iced"],
        sweetness: 3,
      },
    ],
  ),
];
