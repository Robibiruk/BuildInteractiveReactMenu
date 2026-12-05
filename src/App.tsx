import {
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { architecturalIcons } from "./components/ArchitecturalIcons";
import { getMenu } from "./data/getMenu";
import { useSiteContent } from "./hooks/useSiteContent";
import { DEFAULT_CHAPTER_IMAGES, DEFAULT_HERO, DEFAULT_SHOP, type HeroConfig, type ShopConfig } from "./admin/data/defaults";
import {
  images,
  type CategoryId,
  type Language,
  type MenuCategory,
  type MenuItem,
} from "./menu";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const ui = {
  en: {
    explore: "Explore menu",
    craving: "What are you craving?",
    cravingNote: "Three small choices. A cup that fits the moment.",
    start: "Find my cup",
    open: "Open now",
    closed: "Closed now",
    hours: "Daily · 08:00–21:00",
    guest: "Guest",
    fasting: "Fasting",
    items: "items",
    menu: "The menu",
    all: "All",
    featured: "Featured",
    iced: "Iced",
    hot: "Hot",
    soldOut: "Sold out",
    close: "Close",
    skip: "Skip",
    back: "Back",
    next: "Continue",
    temperature: "How should it feel?",
    mood: "What are you in the mood for?",
    results: "Your ceremony, chosen",
    resultNote: "A few suggestions from today’s menu.",
    strong: "Strong",
    creamy: "Creamy",
    light: "Light",
    sweet: "Sweet",
    guideFasting: "Fasting",
    cold: "Cold",
    save: "Save to My picks",
    saved: "Saved to My picks",
    myPicks: "My picks",
    showBarista: "Show to barista",
    total: "Estimated total",
    clear: "Clear all",
    shortlistNote: "View-only shortlist — please show to your server.",
    pairs: "Pairs with",
    strength: "Strength",
    sweetness: "Sweetness",
    milk: "Milk",
    details: "Item details",
    swipe: "Swipe to browse this chapter",
    site: "Visit our website",
    map: "Open in Google Maps",
    tiktok: "Follow us on TikTok",
    guestTitle: "At your table",
    guestNote: "Everything you may need during your visit.",
    viewOnly: "View-only menu · Prices in ETB",
    emptyPicks: "Your shortlist is empty.",
  },
  am: {
    explore: "ምናሌውን ይመልከቱ",
    craving: "ምን ፈለጉ?",
    cravingNote: "ሶስት ቀላል ምርጫዎች። ለአሁኑ ጊዜ የሚሆን መጠጥ።",
    start: "ምርጫዬን አግኝ",
    open: "አሁን ክፍት ነው",
    closed: "አሁን ዝግ ነው",
    hours: "በየቀኑ · 08:00–21:00",
    guest: "እንግዳ",
    fasting: "ጾም",
    items: "አይነቶች",
    menu: "ምናሌ",
    all: "ሁሉም",
    featured: "ልዩ",
    iced: "ቀዝቃዛ",
    hot: "ትኩስ",
    soldOut: "አልቋል",
    close: "ዝጋ",
    skip: "ዝጋ",
    back: "ተመለስ",
    next: "ቀጥል",
    temperature: "እንዴት ይሁን?",
    mood: "ምን አይነት ጣዕም ፈለጉ?",
    results: "የእርስዎ ምርጫ",
    resultNote: "ከዛሬው ምናሌ ጥቂት ምክሮች።",
    strong: "ጠንካራ",
    creamy: "ክሬማማ",
    light: "ቀላል",
    sweet: "ጣፋጭ",
    guideFasting: "ጾም",
    cold: "ቀዝቃዛ",
    save: "ወደ ምርጫዬ ጨምር",
    saved: "በምርጫዬ ውስጥ ነው",
    myPicks: "ምርጫዬ",
    showBarista: "ለባሪስታ ያሳዩ",
    total: "ግምታዊ ድምር",
    clear: "ሁሉንም አጥፋ",
    shortlistNote: "ይህ ለማሳየት ብቻ ነው — ለአስተናጋጅዎ ያሳዩ።",
    pairs: "አብሮ የሚሄድ",
    strength: "ጥንካሬ",
    sweetness: "ጣፋጭነት",
    milk: "ወተት",
    details: "የምርጫ ዝርዝር",
    swipe: "በዚህ ክፍል ለማሰስ ያንሸራትቱ",
    site: "ድረ ገጻችንን ይጎብኙ",
    map: "በጉግል ካርታ ይመልከቱ",
    tiktok: "በቲክቶክ ይከተሉን",
    guestTitle: "በጠረጴዛዎ",
    guestNote: "በጉብኝትዎ ጊዜ የሚያስፈልግዎ መረጃ።",
    viewOnly: "ለማየት ብቻ · ዋጋዎች በብር",
    emptyPicks: "ምርጫዎ ባዶ ነው።",
  },
} as const;

type Copy = (typeof ui)[Language];

function useOpenStatus() {
  const calculate = () => {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Addis_Ababa",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts();
    const hour = Number(parts.find((part) => part.type === "hour")?.value ?? 0);
    const minute = Number(parts.find((part) => part.type === "minute")?.value ?? 0);
    const current = hour * 60 + minute;
    return current >= 8 * 60 && current < 21 * 60;
  };
  const [open, setOpen] = useState(calculate);
  useEffect(() => {
    const timer = window.setInterval(() => setOpen(calculate()), 60_000);
    return () => window.clearInterval(timer);
  }, [cmsContent.menu]);
  return open;
}

function haptic() {
  navigator.vibrate?.(12);
}

function text(item: { en: string; am: string }, language: Language) {
  return item[language] || item.en;
}

function Price({ value }: { value?: number }) {
  if (value === undefined) return null;
  return (
    <span className="price">
      {value} <small>ETB</small>
    </span>
  );
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M20.8 5.7a5.3 5.3 0 0 0-7.5 0L12 7l-1.3-1.3a5.3 5.3 0 0 0-7.5 7.5L12 22l8.8-8.8a5.3 5.3 0 0 0 0-7.5Z"
        fill={filled ? "currentColor" : "none"}
      />
    </svg>
  );
}

function MenuMedia({
  item,
  large = false,
  eager = false,
}: {
  item: MenuItem;
  large?: boolean;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const Icon = architecturalIcons[item.icon];
  const showPhoto = Boolean(item.image && !failed);

  return (
    <div className={`menu-media ${large ? "menu-media--large" : ""} ${loaded ? "is-loaded" : ""}`}>
      {showPhoto ? (
        <>
          <span className="image-skeleton" aria-hidden="true" />
          <img
            src={item.image}
            alt={item.name.en}
            loading={eager ? "eager" : "lazy"}
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
          />
        </>
      ) : (
        <div className="icon-stage">
          <span className="icon-orbit" />
          <Icon className="architectural-icon" />
          <span className="icon-caption">ATI · ADDIS ABABA</span>
        </div>
      )}
    </div>
  );
}

function useDialogFocus(ref: RefObject<HTMLElement | null>, onClose: () => void) {
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    document.body.classList.add("dialog-open");
    const root = ref.current;
    const focusable = () =>
      Array.from(
        root?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      );
    focusable()[0]?.focus({ preventScroll: true });
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab") return;
      const elements = focusable();
      if (!elements.length) return;
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", keydown);
    return () => {
      document.body.classList.remove("dialog-open");
      document.removeEventListener("keydown", keydown);
      previous?.focus?.();
    };
  }, [onClose, ref]);
}

function WeightedSheet({
  children,
  label,
  onClose,
  onSwipe,
  className = "",
}: {
  children: ReactNode;
  label: string;
  onClose: () => void;
  onSwipe?: (direction: -1 | 1) => void;
  className?: string;
}) {
  const layer = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const gesture = useRef({ x: 0, y: 0 });
  useDialogFocus(layer, onClose);

  useLayoutEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.fromTo(
      panel.current,
      { yPercent: reduced ? 0 : 100 },
      { yPercent: 0, duration: reduced ? 0 : 0.55, ease: "power3.out" },
    );
    gsap.fromTo(
      layer.current?.querySelector(".sheet-backdrop"),
      { opacity: 0 },
      { opacity: 1, duration: reduced ? 0 : 0.35 },
    );
  }, []);

  const close = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.to(panel.current, { yPercent: 105, duration: reduced ? 0 : 0.38, ease: "power3.in" });
    gsap.to(layer.current?.querySelector(".sheet-backdrop"), {
      opacity: 0,
      duration: reduced ? 0 : 0.25,
      onComplete: onClose,
    });
  };

  const pointerDown = (event: ReactPointerEvent) => {
    gesture.current = { x: event.clientX, y: event.clientY };
  };
  const pointerUp = (event: ReactPointerEvent) => {
    const dx = event.clientX - gesture.current.x;
    const dy = event.clientY - gesture.current.y;
    if (dy > 95 && Math.abs(dy) > Math.abs(dx)) close();
    else if (onSwipe && Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy)) {
      onSwipe(dx < 0 ? 1 : -1);
      haptic();
    }
  };

  return (
    <div ref={layer} className={`sheet-layer ${className}`} role="dialog" aria-modal="true" aria-label={label}>
      <button className="sheet-backdrop" onClick={close} aria-label="Close" />
      <div ref={panel} className="weighted-sheet" onPointerDown={pointerDown} onPointerUp={pointerUp}>
        <button className="sheet-handle" onClick={close} aria-label="Close">
          <span />
        </button>
        {children}
      </div>
    </div>
  );
}

function Header({
  language,
  onLanguage,
  onGuest,
}: {
  language: Language;
  onLanguage: () => void;
  onGuest: () => void;
}) {
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  useEffect(() => {
    const scroll = () => {
      const y = window.scrollY;
      setHidden(y > 110 && y > lastY.current + 6);
      if (y < lastY.current - 5 || y < 80) setHidden(false);
      lastY.current = y;
    };
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("header-hidden", hidden);
    return () => document.documentElement.classList.remove("header-hidden");
  }, [hidden]);
  return (
    <header className={`site-header ${hidden ? "is-hidden" : ""}`}>
      <button className="header-brand" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
        <img src={images.logo} alt="" />
        <span>ATI</span>
      </button>
      <div className="header-actions">
        <button className="language-toggle" onClick={onLanguage} aria-label="Switch language">
          <span className={language === "en" ? "active" : ""}>EN</span>
          <i />
          <span className={language === "am" ? "active am" : "am"}>አማ</span>
        </button>
        <button className="guest-button" onClick={onGuest}>
          <span className="guest-dot" />
          {ui[language].guest}
        </button>
      </div>
    </header>
  );
}

function Hero({
  language,
  copy,
  open,
  categories,
  onGuide,
  onExplore,
}: {
  language: Language;
  copy: Copy;
  open: boolean;
  categories: MenuCategory[];
  onGuide: () => void;
  onExplore: (id: CategoryId) => void;
}) {
  const hero = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("ati-ceremony-seen") === "1";
      sessionStorage.setItem("ati-ceremony-seen", "1");
    } catch {
      seen = true;
    }
    if (seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const context = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .from(".hero-medallion", { scale: 0.72, rotate: -8, opacity: 0, duration: 0.68 })
        .from(".hero-title > *", { y: 24, opacity: 0, duration: 0.55, stagger: 0.07 }, "-=.48")
        .from(".hero-tagline, .status-chip, .hero-cta", { y: 12, opacity: 0, duration: 0.42, stagger: 0.05 }, "-=.35");
    }, hero);
    return () => context.revert();
  }, []);

  return (
    <main>
      <section ref={hero} className="ceremony-hero">
        <img
          className="hero-background"
          src={activeHero.heroImage || "/images/ati-ceremony-hero.webp"}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
        />
        <div className="hero-grain" />
        <div className="hero-ember hero-ember--one" />
        <div className="hero-ember hero-ember--two" />
        <div className="hero-content">
          <div className="hero-medallion">
            <img src={activeHero.logoImage || images.logo} alt="ATI Coffee" />
            <span className="medallion-ring" />
          </div>
          <p className="hero-overline">ADDIS ABABA · EST. 2024</p>
          <h1 className="hero-title">
            <span>{activeHero.headlineEn || "THIS IS ATI"}</span>
            <span className="am">አቲ ቡና</span>
          </h1>
          <p className="hero-tagline">From nature to your cup</p>
          <div className={`status-chip ${open ? "is-open" : ""}`}>
            <span />
            <strong>{open ? copy.open : copy.closed}</strong>
            <i>{copy.hours}</i>
          </div>
          <button className="hero-cta tactile" onClick={() => onExplore("hot")}>
            {copy.explore}
            <span aria-hidden="true">↓</span>
          </button>
        </div>
        <p className="hero-side-note">ROAST · POUR · SHARE</p>
      </section>

      <section className="home-editorial page-shell">
        <button className="craving-card tactile" onClick={onGuide}>
          <span className="craving-index">THE CEREMONY · 03 STEPS</span>
          <span className="craving-mark" aria-hidden="true">
            ?
          </span>
          <strong>{copy.craving}</strong>
          <span>{copy.cravingNote}</span>
          <i>{copy.start} →</i>
        </button>

        <header className="category-heading">
          <span>01—06</span>
          <div>
            <p>{language === "en" ? "Choose a chapter" : "ክፍል ይምረጡ"}</p>
            <h2>{copy.menu}</h2>
          </div>
        </header>
        <div className="category-tiles">
          {categories.map((category, index) => (
            <button
              key={category.id}
              className={`category-entry category-entry--${category.id} tactile`}
              onClick={() => onExplore(category.id)}
            >
              <img
                className="category-entry-image"
                src={chapterImages[category.id] || images[category.id]}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
              />
              <span className="category-entry-number">0{index + 1}</span>
              <span className="category-entry-copy">
                <strong>{text(category.name, language)}</strong>
                {language === "en" && <em className="am">{category.name.am}</em>}
              </span>
              <span className="category-entry-count">
                {category.items.length} {copy.items}
              </span>
              <span className="category-entry-arrow" aria-hidden="true">
                ↗
              </span>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}

function Guide({
  categories,
  language,
  copy,
  onClose,
  onOpen,
}: {
  categories: MenuCategory[];
  language: Language;
  copy: Copy;
  onClose: () => void;
  onOpen: (item: MenuItem) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(1);
  const [temperature, setTemperature] = useState<"hot" | "cold" | null>(null);
  const [mood, setMood] = useState<"strong" | "creamy" | "light" | "sweet" | "fasting" | null>(null);
  useDialogFocus(root, onClose);
  const allItems = categories.flatMap((category) => category.items).filter((item) => item.available);
  const recommendations = useMemo(() => {
    return allItems
      .map((item) => {
        let score = 0;
        if (temperature === "hot" && item.tags.includes("hot")) score += 3;
        if (temperature === "cold" && item.tags.includes("iced")) score += 3;
        if (mood === "strong") score += item.strength ?? 0;
        if (mood === "creamy") score += item.milk ?? 0;
        if (mood === "sweet") score += item.sweetness ?? 0;
        if (mood === "light") score += 4 - (item.strength ?? 2);
        if (mood === "fasting" && item.tags.includes("fasting")) score += 5;
        return { item, score };
      })
      .filter(({ item }) => mood !== "fasting" || item.tags.includes("fasting"))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(({ item }) => item);
  }, [allItems, mood, temperature]);

  const selectTemperature = (value: "hot" | "cold") => {
    haptic();
    setTemperature(value);
    setStep(2);
  };
  const selectMood = (value: typeof mood) => {
    haptic();
    setMood(value);
    setStep(3);
  };
  const reason = (item: MenuItem) => {
    if (mood === "strong") return language === "en" ? "A bold, roast-forward match." : "ጠንካራ እና የተጠበሰ ጣዕም።";
    if (mood === "creamy") return language === "en" ? "Soft texture and a generous pour." : "ለስላሳ ጣዕም እና ሙሉ መጠጥ።";
    if (mood === "sweet") return language === "en" ? "A gently sweet finish." : "ለስላሳ ጣፋጭ ፍጻሜ።";
    if (mood === "fasting") return language === "en" ? "Prepared for a fasting table." : "ለጾም ገበታ የተዘጋጀ።";
    return item.tags.includes("iced")
      ? language === "en"
        ? "Bright, cool, and easy-going."
        : "ደማቅ፣ ቀዝቃዛ እና ቀላል።"
      : language === "en"
        ? "Balanced and quietly expressive."
        : "ሚዛናዊ እና የተረጋጋ።";
  };

  return (
    <div ref={root} className="guide-layer" role="dialog" aria-modal="true" aria-labelledby="guide-title">
      <div className="guide-top">
        <div>
          <span>ATI · THE CEREMONY</span>
          <div className="guide-progress">
            {[1, 2, 3].map((value) => (
              <i key={value} className={step >= value ? "active" : ""} />
            ))}
          </div>
        </div>
        <button onClick={onClose}>{copy.skip}</button>
      </div>
      <div className="guide-body">
        <p className="guide-step">0{step} / 03</p>
        {step === 1 && (
          <>
            <h2 id="guide-title">{copy.temperature}</h2>
            <div className="picker-chips picker-chips--two">
              <button onClick={() => selectTemperature("hot")}>
                <span className="picker-symbol">☼</span>
                {copy.hot}
              </button>
              <button onClick={() => selectTemperature("cold")}>
                <span className="picker-symbol">◇</span>
                {copy.cold}
              </button>
            </div>
          </>
        )}
        {step === 2 && (
          <>
            <h2 id="guide-title">{copy.mood}</h2>
            <div className="picker-chips">
              {(["strong", "creamy", "light", "sweet", "fasting"] as const).map((value) => (
                <button key={value} onClick={() => selectMood(value)}>
                  {copy[value === "fasting" ? "guideFasting" : value]}
                  {value === "fasting" && <span className="am">ጾም</span>}
                </button>
              ))}
            </div>
            <button className="guide-back" onClick={() => setStep(1)}>
              ← {copy.back}
            </button>
          </>
        )}
        {step === 3 && (
          <>
            <h2 id="guide-title">{copy.results}</h2>
            <p className="guide-result-note">{copy.resultNote}</p>
            <div className="guide-results">
              {recommendations.map((item, index) => (
                <button
                  key={item.id}
                  onClick={() => {
                    onClose();
                    onOpen(item);
                  }}
                >
                  <span>0{index + 1}</span>
                  <div>
                    <strong>{text(item.name, language)}</strong>
                    <small>{reason(item)}</small>
                  </div>
                  <Price value={item.price} />
                </button>
              ))}
            </div>
            <button className="guide-back" onClick={() => setStep(2)}>
              ← {copy.back}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function MenuCard({
  item,
  language,
  copy,
  featured,
  saved,
  dimmed,
  onOpen,
  onToggle,
}: {
  item: MenuItem;
  language: Language;
  copy: Copy;
  featured: boolean;
  saved: boolean;
  dimmed: boolean;
  onOpen: () => void;
  onToggle: () => void;
}) {
  const unavailable = !item.available;
  return (
    <article
      className={`menu-card ${featured ? "menu-card--featured" : ""} ${dimmed ? "is-dimmed" : ""} ${unavailable ? "is-sold-out" : ""}`}
    >
      <button
        className="card-open"
        onClick={onOpen}
        aria-label={`${text(item.name, language)}${item.price === undefined ? "" : `, ${item.price} ETB`}`}
      >
        <MenuMedia item={item} large={featured} eager={featured} />
        <span className="card-body">
          <span className="card-tags">
            {featured && <i>{copy.featured}</i>}
            {item.tags.includes("fasting") && <i>{copy.fasting} · ጾም</i>}
            {item.tags.includes("iced") && <i>{copy.iced}</i>}
            {unavailable && <i className="sold-out">{copy.soldOut}</i>}
          </span>
          <strong>{text(item.name, language)}</strong>
          {language === "en" && <span className="card-am am">{item.name.am}</span>}
          <span className="gold-rule" />
          <Price value={item.price} />
        </span>
      </button>
      <button
        className={`heart-button ${saved ? "is-saved" : ""}`}
        onClick={onToggle}
        disabled={unavailable}
        aria-label={saved ? copy.saved : copy.save}
        aria-pressed={saved}
      >
        <HeartIcon filled={saved} />
      </button>
    </article>
  );
}

function MenuChapters({
  categories,
  language,
  copy,
  picks,
  onOpen,
  onToggle,
}: {
  categories: MenuCategory[];
  language: Language;
  copy: Copy;
  picks: Set<string>;
  onOpen: (item: MenuItem) => void;
  onToggle: (item: MenuItem) => void;
}) {
  const root = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<CategoryId>("hot");
  const [fasting, setFasting] = useState(false);

  const scrollTo = (id: CategoryId) => {
    window.history.replaceState(null, "", `#${id}`);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      categories.forEach((entry) => {
        ScrollTrigger.create({
          trigger: `#${entry.id}`,
          start: "top 32%",
          end: "bottom 32%",
          onToggle: (self) => self.isActive && setActive(entry.id),
        });
      });
      const hash = window.location.hash.slice(1) as CategoryId;
      if (categories.some((entry) => entry.id === hash)) {
        requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView({ block: "start" }));
      }
    }, root);
    return () => context.revert();
  }, [categories]);

  useEffect(() => {
    const button = rail.current?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    button?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [active]);

  return (
    <section ref={root} className="menu-area" aria-label={copy.menu}>
      <nav className="category-rail" aria-label={copy.menu}>
        <div ref={rail} className="rail-scroll">
          {categories.map((category, index) => (
            <button
              key={category.id}
              data-id={category.id}
              className={active === category.id ? "active" : ""}
              onClick={() => scrollTo(category.id)}
            >
              <span>0{index + 1}</span>
              {text(category.shortName, language)}
            </button>
          ))}
          <button
            className={`fasting-toggle ${fasting ? "active" : ""}`}
            onClick={() => {
              setFasting((value) => !value);
              haptic();
            }}
            aria-pressed={fasting}
          >
            <span>✦</span> {copy.fasting} · ጾም
          </button>
        </div>
      </nav>
      <div className="menu-shell">
        {categories.map((category, index) => {
          const featured = category.items.find((item) => item.tags.includes("featured"));
          const standard = category.items.filter((item) => item.id !== featured?.id);
          return (
            <section key={category.id} id={category.id} className={`menu-chapter chapter-${category.id}`}>
              <header className="chapter-header">
                <div className="chapter-index">
                  <span>CHAPTER</span>
                  <strong>0{index + 1}</strong>
                </div>
                <div className="chapter-copy">
                  <h2>{text(category.name, language)}</h2>
                  {language === "en" && <p className="chapter-am am">{category.name.am}</p>}
                  <p>{text(category.intro, language)}</p>
                </div>
                <span className="chapter-count">
                  {category.items.length} {copy.items}
                </span>
              </header>
              {featured && (
                <MenuCard
                  item={featured}
                  language={language}
                  copy={copy}
                  featured
                  saved={picks.has(featured.id)}
                  dimmed={fasting && !featured.tags.includes("fasting")}
                  onOpen={() => onOpen(featured)}
                  onToggle={() => onToggle(featured)}
                />
              )}
              <div className="menu-grid">
                {standard.map((item) => (
                  <MenuCard
                    key={item.id}
                    item={item}
                    language={language}
                    copy={copy}
                    featured={false}
                    saved={picks.has(item.id)}
                    dimmed={fasting && !item.tags.includes("fasting")}
                    onOpen={() => onOpen(item)}
                    onToggle={() => onToggle(item)}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
}

function Meter({ label, value }: { label: string; value: number }) {
  return (
    <div className="taste-meter">
      <span>{label}</span>
      <div>
        {[1, 2, 3].map((level) => (
          <i key={level} className={level <= value ? "filled" : ""} />
        ))}
      </div>
    </div>
  );
}

function ItemDetail({
  item,
  categories,
  language,
  copy,
  saved,
  onToggle,
  onChange,
  onClose,
}: {
  item: MenuItem;
  categories: MenuCategory[];
  language: Language;
  copy: Copy;
  saved: boolean;
  onToggle: () => void;
  onChange: (item: MenuItem) => void;
  onClose: () => void;
}) {
  const category = categories.find((entry) => entry.id === item.category);
  const siblings = category?.items.filter((entry) => entry.available) ?? [];
  const pair = categories
    .flatMap((entry) => entry.items)
    .find((entry) => entry.id === item.pairsWith && entry.available);
  const browse = (direction: -1 | 1) => {
    const current = siblings.findIndex((entry) => entry.id === item.id);
    onChange(siblings[(current + direction + siblings.length) % siblings.length]);
  };
  const note = text(item.description, language);

  return (
    <WeightedSheet label={copy.details} onClose={onClose} onSwipe={browse} className="detail-layer">
      <div className="detail-sheet">
        <MenuMedia item={item} large eager />
        <div className="detail-topline">
          <span>
            {category ? text(category.shortName, language) : "ATI"} · {item.tags.includes("iced") ? copy.iced : copy.hot}
          </span>
          <button
            className={`heart-button detail-heart ${saved ? "is-saved" : ""}`}
            onClick={onToggle}
            disabled={!item.available}
            aria-pressed={saved}
            aria-label={saved ? copy.saved : copy.save}
          >
            <HeartIcon filled={saved} />
          </button>
        </div>
        <div className="detail-title">
          <div>
            <h2>{text(item.name, language)}</h2>
            {language === "en" && <p className="am">{item.name.am}</p>}
          </div>
          <Price value={item.price} />
        </div>
        {note && <p className={language === "am" ? "detail-note am" : "detail-note"}>{note}</p>}
        <div className="taste-meters">
          {item.strength && <Meter label={copy.strength} value={item.strength} />}
          {item.sweetness && <Meter label={copy.sweetness} value={item.sweetness} />}
          {item.milk && <Meter label={copy.milk} value={item.milk} />}
        </div>
        {pair && (
          <button className="pair-link" onClick={() => onChange(pair)}>
            <span>{copy.pairs}</span>
            <strong>{text(pair.name, language)}</strong>
            <i>→</i>
          </button>
        )}
        <p className="swipe-note">← {copy.swipe} →</p>
      </div>
    </WeightedSheet>
  );
}

function PicksSheet({
  items,
  language,
  copy,
  onOpen,
  onClear,
  onClose,
}: {
  items: MenuItem[];
  language: Language;
  copy: Copy;
  onOpen: (item: MenuItem) => void;
  onClear: () => void;
  onClose: () => void;
}) {
  const total = items.reduce((sum, item) => sum + (item.price ?? 0), 0);
  const hasCompletePricing = items.every((item) => item.price !== undefined);
  return (
    <WeightedSheet label={copy.showBarista} onClose={onClose} className="picks-layer">
      <div className="picks-sheet">
        <span className="sheet-eyebrow">ATI COFFEE · {copy.myPicks}</span>
        <h2>{copy.showBarista}</h2>
        <p>{copy.shortlistNote}</p>
        <div className="picks-list">
          {items.map((item, index) => (
            <button
              key={item.id}
              onClick={() => {
                onClose();
                onOpen(item);
              }}
            >
              <span>0{index + 1}</span>
              <strong>{text(item.name, language)}</strong>
              <Price value={item.price} />
            </button>
          ))}
        </div>
        {hasCompletePricing && (
          <div className="picks-total">
            <span>{copy.total}</span>
            <Price value={total} />
          </div>
        )}
        <button className="clear-button" onClick={onClear}>
          {copy.clear}
        </button>
      </div>
    </WeightedSheet>
  );
}

function GuestSheet({
  language,
  copy,
  open,
  onClose,
}: {
  language: Language;
  copy: Copy;
  open: boolean;
  onClose: () => void;
}) {
  return (
    <WeightedSheet label={copy.guestTitle} onClose={onClose} className="guest-layer">
      <div className="guest-sheet">
        <span className="sheet-eyebrow">ATI COFFEE · ADDIS ABABA</span>
        <h2>{copy.guestTitle}</h2>
        <p>{copy.guestNote}</p>
        <div className={`guest-status ${open ? "is-open" : ""}`}>
          <span />
          <div>
            <strong>{open ? copy.open : copy.closed}</strong>
            <small>{copy.hours}</small>
          </div>
        </div>
        <div className="guest-links">
          <a href="https://aticoffee.et/" target="_blank" rel="noreferrer">
            <span>01</span>
            <strong>{copy.site}</strong>
            <i>aticoffee.et</i>
          </a>
          <a
            href="https://www.google.com/maps/search/?api=1&query=ATI+Coffee+Addis+Ababa"
            target="_blank"
            rel="noreferrer"
          >
            <span>02</span>
            <strong>{copy.map}</strong>
            <i>Alem Bank · Addis Ababa</i>
          </a>
          <a href={activeShop.tiktokUrl || "https://www.tiktok.com/@aticoffee27"} target="_blank" rel="noreferrer">
            <span>03</span>
            <strong>{copy.tiktok}</strong>
            <i>{activeShop.tiktokUrl ? activeShop.tiktokUrl.replace(/^https?:\/\/(www\.)?tiktok\.com\//, "") : "@aticoffee27"}</i>
          </a>
        </div>
      </div>
    </WeightedSheet>
  );
}

export default function App() {
  const cmsContent = useSiteContent();
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [language, setLanguage] = useState<Language>("en");
  const [guideOpen, setGuideOpen] = useState(false);
  const [guestOpen, setGuestOpen] = useState(false);
  const [picksOpen, setPicksOpen] = useState(false);
  const [selected, setSelected] = useState<MenuItem | null>(null);
  const [picks, setPicks] = useState<Set<string>>(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem("ati-picks") ?? "[]") as string[]);
    } catch {
      return new Set();
    }
  });
  const open = useOpenStatus();
  const copy = ui[language];

  useEffect(() => {
    getMenu().then((fallbackCats) => {
      if (Array.isArray(cmsContent.menu) && cmsContent.menu.length > 0 && (cmsContent.menu[0] as MenuCategory)?.items) {
        setCategories(cmsContent.menu as MenuCategory[]);
      } else {
        setCategories(fallbackCats);
      }
    });
  }, []);

  useEffect(() => {
    localStorage.setItem("ati-picks", JSON.stringify([...picks]));
  }, [picks]);

  const allItems = categories.flatMap((category) => category.items);
  const pickedItems = allItems.filter((item) => picks.has(item.id) && item.available);

  const togglePick = (item: MenuItem) => {
    if (!item.available) return;
    haptic();
    setPicks((current) => {
      const next = new Set(current);
      if (next.has(item.id)) next.delete(item.id);
      else next.add(item.id);
      return next;
    });
  };

  const explore = (id: CategoryId) => {
    window.history.replaceState(null, "", `#${id}`);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (!categories.length) {
    return (
      <div className="loading-shell" aria-label="Loading menu">
        <img src={activeHero.logoImage || images.logo} alt="ATI Coffee" />
      </div>
    );
  }

  return (
    <div className={language === "am" ? "app language-am" : "app"}>
      <Header
        language={language}
        onLanguage={() => setLanguage((value) => (value === "en" ? "am" : "en"))}
        onGuest={() => setGuestOpen(true)}
      />
      <Hero
        language={language}
        copy={copy}
        open={open}
        categories={categories}
        onGuide={() => setGuideOpen(true)}
        onExplore={explore}
      />
      <MenuChapters
        categories={categories}
        language={language}
        copy={copy}
        picks={picks}
        onOpen={setSelected}
        onToggle={togglePick}
      />
      <footer>
        <img src={images.logo} alt="" />
        <strong>ATI COFFEE · አቲ ቡና</strong>
        <span>{copy.viewOnly}</span>
        <i>From nature to your cup</i>
      </footer>

      {pickedItems.length > 0 && (
        <button className="picks-pill" onClick={() => setPicksOpen(true)}>
          <HeartIcon filled />
          <span>
            {copy.myPicks} · {pickedItems.length}
          </span>
        </button>
      )}

      {guideOpen && (
        <Guide
          categories={categories}
          language={language}
          copy={copy}
          onClose={() => setGuideOpen(false)}
          onOpen={setSelected}
        />
      )}
      {guestOpen && <GuestSheet language={language} copy={copy} open={open} onClose={() => setGuestOpen(false)} />}
      {picksOpen && (
        <PicksSheet
          items={pickedItems}
          language={language}
          copy={copy}
          onOpen={setSelected}
          onClear={() => {
            setPicks(new Set());
            setPicksOpen(false);
          }}
          onClose={() => setPicksOpen(false)}
        />
      )}
      {selected && (
        <ItemDetail
          item={selected}
          categories={categories}
          language={language}
          copy={copy}
          saved={picks.has(selected.id)}
          onToggle={() => togglePick(selected)}
          onChange={setSelected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
