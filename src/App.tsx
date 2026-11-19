import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { categories, images, type CategoryId, type MenuItem } from "./menu";
import Icon8 from "./components/Icon8";
import DrinkIcon from "./components/DrinkIcon";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

type View = "home" | "menu";

function Price({ value }: { value: number }) {
  return (
    <span className="price">
      {value}
      <small>ETB</small>
    </span>
  );
}

function ProductImage({ item, eager = false }: { item: MenuItem; eager?: boolean }) {
  const [source, setSource] = useState(`/images/${item.slug}.jpg`);
  const [failed, setFailed] = useState(false);

  if (item.icon) {
    return (
      <div className={`product-image is-icon is-icon-${item.icon}`}>
        <DrinkIcon kind={item.icon} />
      </div>
    );
  }

  return (
    <div className={`product-image ${failed ? "is-placeholder" : ""}`}>
      <span className="image-monogram" aria-hidden="true">
        ATI
      </span>
      {!failed && (
        <img
          src={source}
          alt={item.name}
          loading={eager ? "eager" : "lazy"}
          onError={() => {
            if (item.fallback && source !== item.fallback) setSource(item.fallback);
            else setFailed(true);
          }}
        />
      )}
    </div>
  );
}

function Header({
  view,
  onNavigate,
}: {
  view: View;
  onNavigate: (view: View, category?: CategoryId) => void;
}) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <button className="brand" onClick={() => onNavigate("home")} aria-label="ATI COFFEE home">
          <img src={images.logo} alt="" />
          <span className="brand-name">ATI COFFEE</span>
          <span className="am brand-am">አቲ ቡና</span>
        </button>
        <button
          className="nav-pill"
          onClick={() => onNavigate(view === "home" ? "menu" : "home", "hot")}
        >
          <span>{view === "home" ? "Menu" : "Home"}</span>
          <span className="nav-pill-arrow" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}

function Home({ onExplore }: { onExplore: (category: CategoryId) => void }) {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;

      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .from(".hero-frame", { y: 28, scale: 0.975, opacity: 0, duration: 1 })
        .from(
          ".hero-kicker, .hero-title, .hero-tagline",
          {
            y: 24,
            opacity: 0,
            duration: 0.75,
            stagger: 0.09,
          },
          "-=.65",
        )
        .from(".explore-button", { y: 14, opacity: 0, duration: 0.55 }, "-=.35");

      gsap.to(".hero-photo", {
        yPercent: 12,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero-frame",
          start: "top top+=70",
          end: "bottom top",
          scrub: 0.8,
        },
      });

      gsap.utils.toArray<HTMLElement>(".reveal").forEach((element) => {
        gsap.from(element, {
          y: 32,
          opacity: 0,
          duration: 0.85,
          ease: "power3.out",
          scrollTrigger: { trigger: element, start: "top 88%", once: true },
        });
      });
    }, root);

    return () => context.revert();
  }, []);

  return (
    <main ref={root} className="home-view">
      <section className="home-hero page-shell">
        <div className="hero-frame">
          <img className="hero-photo" src={images.hero} alt="ATI COFFEE interior" />
          <div className="hero-shade" />
          <div className="hero-copy">
            <p className="eyebrow hero-kicker">Welcome</p>
            <h1 className="hero-title">
              THIS IS ATI <span className="am">አቲ ቡና</span>
            </h1>
            <p className="hero-tagline">From nature to your cup</p>
          </div>
          <span className="hero-index" aria-hidden="true">
            01
          </span>
        </div>

        <button className="explore-button tactile" onClick={() => onExplore("hot")}>
          <span>Explore Menu</span>
          <span className="down-arrow" aria-hidden="true" />
        </button>
      </section>

      <section className="category-editorial page-shell">
        <div className="section-intro reveal">
          <div>
            <p className="eyebrow">46 items</p>
            <h2>Menu Categories</h2>
          </div>
          <p className="section-note">A collection from nature, crafted for every moment.</p>
        </div>

        <div className="category-mosaic">
          <article className="category-tile category-tile--hero reveal">
            <button onClick={() => onExplore("hot")} aria-label="Explore Hot Drinks and Tea">
              <img src={images.hot} alt="Hot drinks" />
              <div className="tile-shade" />
              <span className="tile-count">24 Hot Drinks &amp; Teas</span>
              <div className="tile-copy">
                <h3>Hot Drinks &amp; Tea</h3>
                <div className="tile-links">
                  <span>Hot Drinks · 13</span>
                  <span>Tea · 11</span>
                </div>
              </div>
            </button>
          </article>

          <article className="category-tile reveal">
            <button onClick={() => onExplore("cold")}>
              <img src={images.cold} alt="Cold drinks" />
              <div className="tile-shade" />
              <div className="tile-copy">
                <h3>Cold Drinks</h3>
                <span>6 items</span>
              </div>
            </button>
          </article>

          <article className="category-tile reveal">
            <button onClick={() => onExplore("breakfast")}>
              <img src={images.breakfast} alt="Breakfast" />
              <div className="tile-shade" />
              <div className="tile-copy">
                <h3>
                  Breakfast <span className="am">ቁርስ</span>
                </h3>
                <span>12 items</span>
              </div>
            </button>
          </article>

          <button className="water-link reveal tactile" onClick={() => onExplore("water")}>
            <span>
              <strong>Water &amp; Soft Drinks</strong>
              <span className="am">ውሃ እና ለስላሳ</span>
            </span>
            <span className="water-icons" aria-hidden="true">
              <DrinkIcon kind="water" />
              <DrinkIcon kind="cola" />
            </span>
            <span className="water-count">
              4 items <i aria-hidden="true">→</i>
            </span>
          </button>
        </div>
      </section>
    </main>
  );
}

function ProductCard({
  item,
  onOpen,
  amharic,
}: {
  item: MenuItem;
  onOpen: (item: MenuItem) => void;
  amharic?: boolean;
}) {
  return (
    <button
      className={`product-card tactile ${amharic ? "amharic-card" : ""}`}
      onClick={() => onOpen(item)}
      aria-label={`View ${item.name}, ${item.price} ETB`}
    >
      <ProductImage item={item} />
      <span className="product-meta">
        <span className={amharic ? "am product-name" : "product-name"}>{item.name}</span>
        <Price value={item.price} />
      </span>
      <span className="card-corner" aria-hidden="true">
        ↗
      </span>
    </button>
  );
}

function Menu({
  initialCategory,
  onOpen,
  onBack,
}: {
  initialCategory: CategoryId;
  onOpen: (item: MenuItem) => void;
  onBack: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<CategoryId>(initialCategory);

  const scrollToCategory = (id: CategoryId) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", `#${id}`);
  };

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      categories.forEach((category) => {
        ScrollTrigger.create({
          trigger: `#${category.id}`,
          start: "top 28%",
          end: "bottom 28%",
          onToggle: (self) => {
            if (self.isActive) setActive(category.id);
          },
        });
      });

      if (!reduced) {
        gsap.from(".category-rail", {
          y: -12,
          opacity: 0,
          duration: 0.55,
          ease: "power2.out",
        });
        gsap.utils.toArray<HTMLElement>(".menu-section").forEach((section) => {
          const cards = section.querySelectorAll(".product-card, .featured-card");
          gsap.from(cards, {
            y: 34,
            opacity: 0,
            duration: 0.7,
            stagger: 0.07,
            ease: "power3.out",
            scrollTrigger: { trigger: section, start: "top 80%", once: true },
          });

          const image = section.querySelector(".section-banner img");
          if (image) {
            gsap.to(image, {
              yPercent: 14,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top bottom",
                end: "bottom top",
                scrub: 1,
              },
            });
          }
        });
      }

      requestAnimationFrame(() => {
        document.getElementById(initialCategory)?.scrollIntoView({ block: "start", behavior: "instant" });
        ScrollTrigger.refresh();
      });
    }, root);

    return () => context.revert();
  }, [initialCategory]);

  useEffect(() => {
    const container = rail.current;
    const button = container?.querySelector<HTMLButtonElement>(`[data-category="${active}"]`);
    if (!container || !button) return;
    const c = container.getBoundingClientRect();
    const b = button.getBoundingClientRect();
    container.scrollTo({
      left: container.scrollLeft + (b.left - c.left) - (c.width - b.width) / 2,
      behavior: "smooth",
    });
  }, [active]);

  return (
    <div ref={root} className="menu-view">
      <nav className="category-rail" aria-label="Menu categories">
        <div ref={rail} className="category-rail-inner">
          {categories.map((category, index) => (
            <button
              key={category.id}
              data-category={category.id}
              className={active === category.id ? "is-active" : ""}
              onClick={() => scrollToCategory(category.id)}
            >
              <span className="rail-number">0{index + 1}</span>
              {category.label}
            </button>
          ))}
        </div>
      </nav>

      <div className="menu-shell">
        <div className="menu-opening">
          <button className="back-link" onClick={onBack}>
            <span aria-hidden="true">←</span> Back to categories
          </button>
          <p>ATI COFFEE · MENU</p>
        </div>

        {categories.map((category, categoryIndex) => {
          const featured = category.items.find((item) => item.featured);
          const standardItems = category.items.filter((item) => !item.featured);

          return (
            <section
              className={`menu-section ${category.id === "breakfast" ? "breakfast-section" : ""}`}
              id={category.id}
              key={category.id}
            >
              <header className="menu-section-header">
                <span className="section-number">0{categoryIndex + 1}</span>
                <div>
                  <p className="eyebrow">{category.items.length} items</p>
                  <h2>{category.title}</h2>
                </div>
                {category.amharic && <span className="am section-amharic">{category.amharic}</span>}
              </header>

              {category.id === "breakfast" && (
                <div className="section-banner">
                  <img src={images.breakfast} alt="Breakfast" />
                  <div className="tile-shade" />
                  <span className="am">ቁርስ</span>
                </div>
              )}

              {featured && (
                <button className="featured-card tactile" onClick={() => onOpen(featured)}>
                  <ProductImage item={featured} eager />
                  <span className="featured-copy">
                    <span>
                      <span className="eyebrow">Featured</span>
                      <strong>{featured.name}</strong>
                    </span>
                    <Price value={featured.price} />
                  </span>
                  <span className="featured-action" aria-hidden="true">
                    View
                  </span>
                </button>
              )}

              <div className="product-grid">
                {standardItems.map((menuItem) => (
                  <ProductCard
                    item={menuItem}
                    onOpen={onOpen}
                    amharic={Boolean(category.amharic)}
                    key={menuItem.slug}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function ProductModal({ item, onClose }: { item: MenuItem; onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .from(".modal-backdrop", { opacity: 0, duration: 0.35 })
        .from(".product-modal", { yPercent: 100, duration: 0.72 }, "<.05")
        .from(".modal-content > *", { y: 18, opacity: 0, stagger: 0.07, duration: 0.45 }, "-=.35");
    }, root);

    document.body.classList.add("modal-open");
    closeButton.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && close();
    window.addEventListener("keydown", onKeyDown);

    return () => {
      context.revert();
      document.body.classList.remove("modal-open");
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const closing = useRef(false);
  const close = () => {
    if (!root.current || closing.current) return;
    closing.current = true;
    gsap
      .timeline({ onComplete: onClose })
      .to(".product-modal", { yPercent: 100, duration: 0.48, ease: "power3.in" })
      .to(".modal-backdrop", { opacity: 0, duration: 0.25 }, "<.18");
  };

  return (
    <div
      ref={root}
      className="modal-layer"
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-title"
    >
      <button className="modal-backdrop" onClick={close} aria-label="Close product details" />
      <div className="product-modal">
        <div className="modal-handle" aria-hidden="true" />
        <button ref={closeButton} className="modal-close" onClick={close} aria-label="Close">
          <span aria-hidden="true">×</span>
        </button>
        <div className="modal-content">
          <ProductImage item={item} eager />
          <p className="eyebrow">ATI COFFEE · MENU</p>
          <div className="modal-title-row">
            <h2 id="item-title">{item.name}</h2>
            <Price value={item.price} />
          </div>
          <div className="modal-divider" />
          <p className="modal-note">View-only menu · Prices in ETB</p>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const initialHash = window.location.hash.slice(1) as CategoryId;
  const validCategory = categories.some((category) => category.id === initialHash);
  const [view, setView] = useState<View>(validCategory ? "menu" : "home");
  const [initialCategory, setInitialCategory] = useState<CategoryId>(
    validCategory ? initialHash : "hot",
  );
  const [selected, setSelected] = useState<MenuItem | null>(null);

  const navigate = (nextView: View, category: CategoryId = "hot") => {
    if (nextView === view && nextView === "home") return;

    setInitialCategory(category);
    setView(nextView);
    window.history.replaceState(null, "", nextView === "menu" ? `#${category}` : "#home");

    requestAnimationFrame(() => {
      if (nextView === "menu") {
        const target = document.getElementById(category);
        if (target) {
          target.scrollIntoView({ block: "start", behavior: "instant" });
        } else {
          window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        }
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      }
    });
  };

  return (
    <>
      <Header view={view} onNavigate={navigate} />
      {view === "home" ? (
        <Home onExplore={(category) => navigate("menu", category)} />
      ) : (
        <Menu
          initialCategory={initialCategory}
          onOpen={setSelected}
          onBack={() => navigate("home")}
        />
      )}
      <footer>
        <span>ATI COFFEE</span>
        <span className="footer-dot" />
        <span>View-only menu · Prices in ETB</span>
      </footer>
      {selected && <ProductModal item={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
