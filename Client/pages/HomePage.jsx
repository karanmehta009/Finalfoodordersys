import { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getFoods } from "../services/foodService";
import { addToCart } from "../services/cartService";
import "./HomePage.css";

/* ── ICONS ── */
const CartIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
    <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
    <path d="M1 1h4l2.68 13.39a2 2 0 001.99 1.61h9.72a2 2 0 001.98-1.61L23 6H6" />
  </svg>
);
const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);
const ChevronLeft = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
);
const ChevronRight = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6" />
  </svg>
);
const ArrowRight = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
  </svg>
);

/* ── SLIDER DATA ── */
const SLIDES = [
  {
    id: 1,
    bg: "/Slider/Slider1.png",
    tag: "🔥 Today's Special",
    headline: "Craving Something\nAmazing Tonight?",
    sub: "Fresh ingredients, bold flavours. Delivered hot in under 30 minutes.",
    cta: "Order Now",
    badge: { val: "30 min", label: "Fast Delivery" },
  },
  {
    id: 2,
    bg: "/Slider/Slider2.png",
    tag: "🍔 Bestseller",
    headline: "Burgers That Break\nAll The Rules",
    sub: "Double-stacked, sauce-drenched perfection. Made fresh, never frozen.",
    cta: "Explore Menu",
    badge: { val: "4.9 ★", label: "Top Rated" },
  },
  {
    id: 3,
    bg: "/Slider/Slider3.png",
    tag: "🌿 Healthy Picks",
    headline: "Eat Well,\nFeel Incredible",
    sub: "Nutritionist-approved meals packed with goodness. Taste the difference.",
    cta: "See Healthy Options",
    badge: { val: "500+", label: "Menu Items" },
  },
  {
    id: 4,
    bg: "/Slider/Slider4.png",
    tag: "✨ Premium",
    headline: "Fine Dining,\nDelivered Home",
    sub: "Restaurant-quality experiences without the reservation. Elevate your evening.",
    cta: "Discover More",
    badge: { val: "₹0.00", label: "Delivery Fee" },
  },
];

/* ── 3D HERO SLIDER ── */
function HeroSlider() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef(null);
  const total = SLIDES.length;

  const goTo = useCallback(
    (idx) => setCurrent(((idx % total) + total) % total),
    [total]
  );
  const next = useCallback(() => goTo(current + 1), [current, goTo]);
  const prev = useCallback(() => goTo(current - 1), [current, goTo]);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(next, 3200);
    return () => clearInterval(id);
  }, [next, paused]);

  const onTouchStart = (e) => { touchStartX.current = e.touches[0].clientX; };
  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const delta = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 40) delta > 0 ? next() : prev();
    touchStartX.current = null;
  };

  /* compute position class for each slide */
  const getPos = (i) => {
    if (i === current) return "hs3__slide--active";
    const diff = (i - current + total) % total;
    if (diff === 1) return "hs3__slide--next";
    if (diff === total - 1) return "hs3__slide--prev";
    return "hs3__slide--hidden";
  };

  return (
    <div className="hs3">
      <div
        className="hs3__scene"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {SLIDES.map((slide, i) => (
          <div key={slide.id} className={`hs3__slide ${getPos(i)}`}>
            {/* BG */}
            <div className="hs3__bg" style={{ backgroundImage: `url(${slide.bg})` }} />
            <div className="hs3__overlay" />
            <div className="hs3__vignette" />
            <div className="hs3__shine" />

            {/* Badge */}
            <div className="hs3__badge">
              <span className="hs3__badge-val">{slide.badge.val}</span>
              <span className="hs3__badge-label">{slide.badge.label}</span>
            </div>

            {/* Content */}
            <div className="hs3__content">
              <span className="hs3__tag">{slide.tag}</span>
              <h2 className="hs3__headline">{slide.headline}</h2>
              <p className="hs3__sub">{slide.sub}</p>
              <button className="hs3__cta"><span>{slide.cta}</span> <ArrowRight /></button>
            </div>

            {/* Progress bar only on active */}
            {i === current && (
              <div key={`pb-${current}`} className="hs3__progress" />
            )}
          </div>
        ))}

        {/* Arrows */}
        <button className="hs3__arrow hs3__arrow--prev" onClick={prev} aria-label="Previous">
          <ChevronLeft />
        </button>
        <button className="hs3__arrow hs3__arrow--next" onClick={next} aria-label="Next">
          <ChevronRight />
        </button>
      </div>

      {/* Dots */}
      <div className="hs3__dots">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            className={`hs3__dot ${i === current ? "hs3__dot--active" : ""}`}
            onClick={() => goTo(i)}
            aria-label={`Slide ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

/* ── FOOD CARD ── */
function FoodCard({ food, onAddToCart, isAdding }) {
  const [imgError, setImgError] = useState(false);
  return (
    <div className="food-card">
      <div className="food-card__img-wrap">
        {!imgError && food.image ? (
          <img src={food.image} alt={food.name} className="food-card__img"
            onError={() => setImgError(true)} />
        ) : (
          <div className="food-card__img-fallback">🍽️</div>
        )}
        {food.category?.name && (
          <span className="food-card__badge">{food.category.name}</span>
        )}
      </div>
      <div className="food-card__body">
        <h3 className="food-card__name">{food.name}</h3>
        <div className="food-card__footer">
          <span className="food-card__price">₹{food.price}</span>
          <button onClick={onAddToCart} disabled={isAdding} className="food-card__btn">
            {isAdding ? <span className="btn-spinner" /> : <>+ Add</>}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── TOAST ── */
function Toast({ toasts }) {
  return (
    <div className="toast-stack">
      {toasts.map((t) => (
        <div key={t.id} className={`toast-item toast-item--${t.type}`}>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}

/* ── EMPTY STATE ── */
function EmptyState({ search }) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon">🔍</div>
      <h3 className="empty-state__title">No results found</h3>
      <p className="empty-state__sub">
        {search ? `No food for "${search}"` : "No items available"}
      </p>
    </div>
  );
}

/* ── MAIN PAGE ── */
function HomePage() {
  const [foods, setFoods] = useState([]);
  const [filteredFoods, setFilteredFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [toasts, setToasts] = useState([]);
  const [addingIds, setAddingIds] = useState(new Set());
  const [cartCount, setCartCount] = useState(0);

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const toastId = useRef(0);

  useEffect(() => { fetchFoods(); }, []);
  useEffect(() => { filterFoods(); }, [search, category, foods]);

  const fetchFoods = async () => {
    try {
      const res = await getFoods();
      setFoods(res.data.foods || []);
      setFilteredFoods(res.data.foods || []);
    } catch (err) { console.log(err); }
    finally { setLoading(false); }
  };

  const filterFoods = () => {
    let temp = [...foods];
    if (category !== "All") temp = temp.filter((f) => f.category?.name === category);
    if (search) temp = temp.filter((f) => f.name.toLowerCase().includes(search.toLowerCase()));
    setFilteredFoods(temp);
  };

  const pushToast = (msg, type = "success") => {
    const id = ++toastId.current;
    setToasts((prev) => [...prev, { id, message: msg, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 2500);
  };

  const handleAddToCart = async (id) => {
    if (user?.role === "admin") { pushToast("Admin cannot order", "error"); return; }
    setAddingIds((prev) => new Set(prev).add(id));
    try {
      await addToCart({ foodId: id, quantity: 1 });
      setCartCount((c) => c + 1);
      pushToast("Added to cart");
    } catch { pushToast("Error adding item", "error"); }
    finally {
      setAddingIds((prev) => { const next = new Set(prev); next.delete(id); return next; });
    }
  };

  const categories = ["All", ...new Set(foods.map((f) => f.category?.name).filter(Boolean))];

  return (
    <div className="hp">
      <Toast toasts={toasts} />

      {user?.role !== "admin" && (
        <button onClick={() => navigate("/cart")} className="floating-cart">
          <span className="floating-cart__ring" />
          <CartIcon />
          {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
        </button>
      )}

      <header className="hp__header">
        <div className="hp__header-inner">
          <div className="hp__brand">
            <span className="hp__brand-icon">🍽</span>
            <div>
              <h1 className="hp__brand-name">ORDER NOW</h1>
              <p className="hp__brand-sub">Fast delivery, Fresh food</p>
            </div>
          </div>
          <div className="hp__search-wrap">
            <span className="hp__search-icon"><SearchIcon /></span>
            <input type="text" placeholder="Search pizza, burger, biryani..."
              value={search} onChange={(e) => setSearch(e.target.value)} className="hp__search" />
            {search && <button className="hp__search-clear" onClick={() => setSearch("")}>✕</button>}
          </div>
        </div>
        <div className="hp__cats">
          {categories.map((cat) => (
            <button key={cat}
              className={`hp__cat-pill ${category === cat ? "hp__cat-pill--active" : ""}`}
              onClick={() => setCategory(cat)}>{cat}</button>
          ))}
        </div>
      </header>

      {/* 3D HERO SLIDER */}
      <HeroSlider />

      <main className="hp__main">
        {loading ? <p>Loading...</p>
          : filteredFoods.length === 0 ? <EmptyState search={search} />
          : (
            <div className="food-grid">
              {filteredFoods.map((food) => (
                <FoodCard key={food._id} food={food}
                  onAddToCart={() => handleAddToCart(food._id)}
                  isAdding={addingIds.has(food._id)} />
              ))}
            </div>
          )}
      </main>
    </div>
  );
}

export default HomePage;