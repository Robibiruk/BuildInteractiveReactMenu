export type CategoryId = "hot" | "tea" | "cold" | "breakfast" | "water";

export type MenuItem = {
  name: string;
  price: number;
  slug: string;
  fallback?: string;
  featured?: boolean;
};

export type Category = {
  id: CategoryId;
  label: string;
  title: string;
  amharic?: string;
  items: MenuItem[];
};

export const images = {
  logo: "https://lh3.googleusercontent.com/aida/ALJJyrDDTZGAwSFelJw1kbswIqA1d61-bxGqVy8x0wDq_oDwvXl9WjdB_NEldF5pBRwUgW8lBd3QPKpvDnQPsaySzvo0anxsTwiyA2ecro-lGygH8TMgugQTar7JWpCXqgaOR9_-opxAFlBlr3O0Z2O4gvQ389dDCveSyvAwM7Nq1CvwortQSXlvZJpeF99lUAOvXxIASLhPWQwrH4J56-DKj_TlQZGvHdfk-yjtOe7qLEY",
  hero: "https://lh3.googleusercontent.com/aida-public/AB6AXuD5S6wW7dZJoLAHy63cmfGnDYxzjwZ3_w5fsprBXORCGbSM7BzfL2kbAlW0uyrHEs8WM0VZPxM0s0RQsa-tJwys86_ETSWdCE5MwjJ6bzqQY7nqULrTzg3E9UQVUn3XmxnJVKoPDtph3Koreszo66_r9_fIyy98O9zHEccBKcsTKLhh22bOl2HbvJFKSNdFXCPdGdFz2o6Wv-VKb6N0343gieGWAkLj_nx81TZHa30",
  hot: "https://lh3.googleusercontent.com/aida-public/AB6AXuBjHv-Cvtz09blxpmAGXwV3lssHF0ec545RN5POn7rDOk5Ssb3uIinVceYO_4gKH29YvkH-X_daIElMhfjbnar_rktJJTSYFewts3Y5vBEZyy0vNChEvfo3lX3KvwcRR-5bL8E7TDiulkPlOua-rlr5ZVYEJHX29OTpkzyBWilPrQkl9gp547FjNn1aQq7qhG5iKEzxZbP4aeCqph4cSywcaBc_qx9B0DXbqUsfrpc",
  cold: "https://lh3.googleusercontent.com/aida-public/AB6AXuBY5pni6IpDB_zKoNG8846W9f0caR60FOTUboy_fW994ryxIScZhZ4T17CBdx8ndoDMsbxyTYgozfjDbRWBOG9AJV_F8eS6korCJaOz3rTiecRftSDRSFXyH9yhYFfY4jB7lKAUEeEOqZUuTSfAOxeIcec33k954tNbPhpQhBAjgDxNiQNptqFtbFDmoMIguohDzswTdhsfzawL9hP4jXyXRsNSO4TTg49TfsGIyBk",
  breakfast:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuAK13osqV9hbaMCahuaj8wrBzYAHLLS61YJVIp_b3E51K3y50RbeiIuXMamupdT_z-w8PAl-KncDRpgw2Pcpop9RD31NopRLbG9OkwyMH_AN7kbyB1jrHkUd9kf37ExBPjQ9_onOyn3iBDPhJE7vD_Z1_JTaqhiFuds1cQSOQcTK8wm_WTN1MXnB3yLhGL0z3-SpS-7wPjmr7bskkooDVdOpknkqiV53-5Ygbqi0Tk",
  siphon:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuB-fFhWz0rPx_lNwPrHmTZgpxezCwZM3-1WCG59J7SJ_-70cl66nx93ovNnu2NXEEcAyoitLbUaXuz9F_cdtFzEniHoO80ScHLt7RGkmU6CO_bC7mbX4F14nx9R89MPzpkoxzX8CsRTrSBl4GlKlRlm0Qlkt3AHEGfloXdywZYiylQ5jbPaVCfa1CUE-yFheOuFPjTLsS8c-Qw93m6VMJ_UTaCCGAN_xLqnHNW5VhA",
  machine:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuA9dwfK0QHT-KvHsxCI820lYP3YadNDH3cKk43AXnuy-DODUd3gJjIoSuWdhmBw2EjoKXFwf6s7Bq3HvgJaLqDFZvJqzGdqIEZfhLZSZRtg1oV5QINXKdiDvX2hh5lACZff7bmgZd7928lV1LrT6-SplpNgaA30T3lqzXHjjndcSIZtBt9MWxQskjMoH9Dll8PN48A0R0utkRTHt2YS7MVtKBgrfl-unb0iOxo1eYo",
  macchiato:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuBbP8Iu_bwbLUyt3j-GlX9x1wKiXa9Dw3AC1zcrCplW5v-cCDgfFxiR-A-1zaLvA3bNzCTgLQEku6Zo14iBO-jQm0gwDRO8xRKaZo3DN-V8nS4QdKj4Ju5VYIj0wVWYiITWSt4f_LFxhZ_IZ0TffkDSZUuJpNYG_YHWVtmQixyQwH8ozV4rBCgeKu9I-RGW_nnzspzzHCp2tnyOTeK0XHpix_hNjBfAlgnifEG4t3s",
  fasting:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuAzRKgCiYzoMpowJkQ7Cd2JaVdoQMIdOsOR7S42euyoQaG4786nSxugZJVOSxJWIbX_X4OgsIUil1UfXfbN6_0vk2u6E7z05qKEzmGH229tl-BuqBsn2nhRNgIA0vjBOFRCAKzbK_v67cqEdtQ6QYydkbVEV1Etb0pTGp59kCIe662DJ9NaciRU_jDLYQC4O3ayTixTm4lNhmcXBEZTqZGDYrIdQzU6N6dU12P3lWA",
  latte:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuBax_yQaapWIcStdrwtiBB-9KimEZB4leBBpqbi-VFeCfVxcchJ53t5JzXrlTkWnGxdu3s_fKiqT1cngJKB4wxwnaIab1pU-TuXZ0A-hiFRe2tsq5oVIWSABWEE3xMsbNw41fOTWbI4ZqFs-PUzXxboFNzwi1MTJ9Ia3xBrRBYRelxHZWRtSKovPyta1fKJXfhJiRdpYjXR_Fwq9hrSUhvoroR65X1LiU9tFEjvocQ",
  cappuccino:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuCvbIdmmnuXUS5un3HR_92cuM7-k-iWMWcEYdClegSOxW0dOdz88btssCJKjXXCcQG-jf3uHm7xvdfdnss9cUnX-LVebNXUIwIQWzyARkqmXhNjuRKG79RfDyPKQT4sS78mxbCvnnZA6G8m9E5gPm2SB4oP0ZN7Cm4FpUIkEozyVP_h367_fkvK7s1COdOtHNtbIJVAf5iIkP28cKI_PHGJlh8uuASQoEeX7AYyM9o",
  caramel:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuAmwxjPGpTf1wGwNQ1Ua6tLnUflosEbwvH_hUt9cCQ-Yt6hL6r7-7lY_3XVyndD8tXh0MvFVj1utPt0GDKqOWq3I9EfIntRjwiAvWB8a0bywCnTpygaOEDmEVcz5xT85rWGVpcoAt4YKJsJRUsbRbkbb3LTOpr1yknifvXWp54iZb6koNBTwVKZa2g1mCow4B2XtuUJqZiYE_9IglN35qngNiuRiUpLArSuJ5M8QfY",
  tea: "https://lh3.googleusercontent.com/aida-public/AB6AXuBQvdJinU6idieE_yhNyv3BHA1MyWVbV3Yh-0taAK6r4loWpqvxt966bdv536QRg14hZGSQS9ZWF2Ztag5i2z6D1X-tIeQvSmKaYp1aPAhOAA4Up6ij2rb9GRyEgsypXZnEq3cxfqLm5078S05TUTQarxvvOqnUBm9qNjKL156GM0_75zwPYbfBs1bUtna_Ju6pwtFqQ9iWxKqfsqslDsOne9Lby2Xlf_imxC3FH5k",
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
      item("Double Macchiato", 190, "double-macchiato"),
      item("Fasting Macchiato", 120, "fasting-macchiato", images.fasting),
      item("Double Fasting Macchiato", 220, "double-fasting-macchiato"),
      item("Americano", 90, "americano"),
      item("Cafe Latte", 140, "cafe-latte", images.latte),
      item("Cappuccino", 150, "cappuccino", images.cappuccino),
      item("Caramel", 150, "caramel", images.caramel),
      item("Milk", 120, "milk"),
      item("Hot Chocolate", 170, "hot-chocolate"),
      item("Espresso", 90, "espresso"),
    ],
  },
  {
    id: "tea",
    label: "Tea",
    title: "Tea",
    items: [
      item("Special Tea", 140, "special-tea", images.tea, true),
      item("Normal Tea", 50, "normal-tea"),
      item("Double Tea", 90, "double-tea"),
      item("Lemon Tea", 70, "lemon-tea"),
      item("Ginger Tea", 70, "ginger-tea"),
      item("Moringal Green Tea", 80, "moringal-green-tea"),
      item("Peanut Tea", 110, "peanut-tea"),
      item("Orange Tea", 80, "orange-tea"),
      item("Pineapple Tea", 80, "pineapple-tea"),
      item("Mango Tea", 80, "mango-tea"),
      item("Spires", 70, "spires"),
    ],
  },
  {
    id: "cold",
    label: "Cold Drinks",
    title: "Cold Drinks",
    items: [
      item("Ice Tea", 200, "ice-tea"),
      item("Ice Coffee", 220, "ice-coffee"),
      item("Ice Mocha", 260, "ice-mocha"),
      item("Ice Caramel", 270, "ice-caramel", images.cold),
      item("Lemon Mojito", 160, "lemon-mojito"),
      item("Strawberry Mojito", 180, "strawberry-mojito"),
    ],
  },
  {
    id: "breakfast",
    label: "ቁርስ · Breakfast",
    title: "Breakfast",
    amharic: "ቁርስ",
    items: [
      item("እንቁላል ሳንዱች", 260, "breakfast-01"),
      item("እንቁላል ፍርፍር", 250, "breakfast-02"),
      item("እንቁላል ስልስ", 280, "breakfast-03"),
      item("እንቁላል ስፔሻል", 300, "breakfast-04"),
      item("ፉል", 250, "breakfast-05"),
      item("ስፔሻል ፉል", 280, "breakfast-06"),
      item("ጨጨብሳ", 250, "breakfast-07", images.breakfast),
      item("ጨጨብሳ ስፔሻል", 300, "breakfast-08"),
      item("የጤፍ ጨጨብሳ", 280, "breakfast-09"),
      item("ቅንጬ", 200, "breakfast-10"),
      item("ቅንጬ በቅቤ", 250, "breakfast-11"),
      item("ፍርፍር", 250, "breakfast-12"),
    ],
  },
  {
    id: "water",
    label: "Water & Soft Drinks",
    title: "Water & Soft Drinks",
    amharic: "ውሃ እና ለስላሳ",
    items: [
      item("ውሃ 1 ሊትር", 60, "water-01"),
      item("ውሃ ½ ሊትር", 50, "water-02"),
      item("ውሃ 2 ሊትር", 80, "water-03"),
      item("ለስላሳ", 60, "water-04"),
    ],
  },
];
