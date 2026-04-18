import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { getFoods } from "../services/foodService";
import { addToCart } from "../services/cartService";
import { getCategories } from "../services/categoryService";
import toast, { Toaster } from "react-hot-toast";
import "./MenuPage.css";

// ─── FoodCard ───────────────────────────────────────────────────────────────
const FoodCard = ({ food, isAdding, isFavorite, onAddToCart, onToggleFavorite, onQuickView }) => (
  <div className="food-card">
    <div className="food-img-wrap" onClick={() => onQuickView(food)}>
      <img
        src={food.image}
        alt={food.name}
        loading="lazy"
        className="food-img"
        onError={(e) =>
          (e.target.src = "https://dummyimage.com/300x300/cccccc/000000&text=No+Image")
        }
      />
      <div className="food-img-overlay" />
      <span className="food-badge">{food.category?.name}</span>
      <button
        className={`fav-btn ${isFavorite ? "fav-active" : ""}`}
        onClick={(e) => { e.stopPropagation(); onToggleFavorite(food._id); }}
        aria-label="Toggle favorite"
      >
        {isFavorite ? "❤️" : "🤍"}
      </button>
      <div className="quick-view-hint">👁 Quick View</div>
    </div>
    <div className="food-body">
      <h3 className="food-name">{food.name}</h3>
      <p className="food-price">₹{food.price}</p>
      <button
        className={`add-btn ${isAdding ? "add-btn--loading" : ""}`}
        onClick={() => onAddToCart(food._id)}
        disabled={isAdding}
      >
        {isAdding ? <><span className="spinner" /> Adding...</> : "Add to Cart 🛒"}
      </button>
    </div>
  </div>
);

// ─── CategoryChips ───────────────────────────────────────────────────────────
const CategoryChips = ({ categories, selected, onSelect, loading }) => (
  <div className="chips-wrapper">
    <div className="chips-scroll">
      <button
        className={`chip ${selected === "all" ? "chip--active" : ""}`}
        onClick={() => onSelect("all")}
      >
        🍴 All
      </button>
      {loading ? (
        [1, 2, 3, 4].map((i) => <div key={i} className="chip-skeleton" />)
      ) : (
        categories.map((cat) => (
          <button
            key={cat._id}
            className={`chip ${selected === cat._id ? "chip--active" : ""}`}
            onClick={() => onSelect(cat._id)}
          >
            {cat.name}
          </button>
        ))
      )}
    </div>
  </div>
);

// ─── SkeletonLoader ──────────────────────────────────────────────────────────
const SkeletonLoader = ({ count = 8 }) => (
  <div className="menu-grid">
    {Array.from({ length: count }).map((_, i) => (
      <div className="skeleton-card" key={i}>
        <div className="skeleton skeleton-img" />
        <div className="skeleton-body">
          <div className="skeleton skeleton-line skeleton-line--long" />
          <div className="skeleton skeleton-line skeleton-line--short" />
          <div className="skeleton skeleton-btn" />
        </div>
      </div>
    ))}
  </div>
);

// ─── MenuPage ────────────────────────────────────────────────────────────────
export default function MenuPage() {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loadingFoods, setLoadingFoods] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [addingIds, setAddingIds] = useState(new Set());
  const [favorites, setFavorites] = useState(new Set());
  const [quickViewFood, setQuickViewFood] = useState(null);
  const debounceTimer = useRef(null);

  useEffect(() => {
    fetchFoods();
    fetchCategories();
  }, []);

  // Debounce search 300ms
  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(debounceTimer.current);
  }, [search]);

  // ── API calls (unchanged) ──
  const fetchFoods = async () => {
    try {
      const res = await getFoods();
      setFoods(res.data.foods || []);
    } catch (err) {
      console.error("Error fetching foods:", err);
      toast.error("Failed to load menu.");
    } finally {
      setLoadingFoods(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await getCategories();
      setCategories(res.data.categories || []);
    } catch (err) {
      console.error("Error fetching categories:", err);
    } finally {
      setLoadingCategories(false);
    }
  };

  const handleAddToCart = useCallback(async (id) => {
    if (addingIds.has(id)) return;
    setAddingIds((prev) => new Set(prev).add(id));
    try {
      await addToCart({ foodId: id, quantity: 1 });
      toast.success("Added to cart! 🛒", {
        style: {
          background: "rgba(255,255,255,0.92)",
          backdropFilter: "blur(12px)",
          border: "1px solid rgba(255,107,53,0.25)",
          color: "#1a1a2e",
          fontWeight: "600",
          borderRadius: "14px",
          boxShadow: "0 8px 32px rgba(255,107,53,0.18)",
        },
        iconTheme: { primary: "#ff6b35", secondary: "#fff" },
      });
    } catch {
      toast.error("Failed to add to cart.");
    } finally {
      setAddingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  }, [addingIds]);

  const toggleFavorite = useCallback((id) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) { next.delete(id); toast("Removed from favorites", { icon: "💔" }); }
      else { next.add(id); toast("Saved to favorites!", { icon: "❤️" }); }
      return next;
    });
  }, []);

  // useMemo — filtered foods
  const filteredFoods = useMemo(() =>
    foods.filter((food) => {
      const matchSearch = food.name.toLowerCase().includes(debouncedSearch.toLowerCase());
      const matchCategory = selectedCategory === "all" || food.category?._id === selectedCategory;
      return matchSearch && matchCategory;
    }),
    [foods, debouncedSearch, selectedCategory]
  );

  const clearFilters = () => { setSearch(""); setDebouncedSearch(""); setSelectedCategory("all"); };

  return (
    <div className="menu-page">
      <Toaster position="top-right" />

      {/* ── Sticky Header ── */}
      <header className="menu-header">
        <div className="menu-header-inner">
          <div className="menu-title-group">
            <h1 className="menu-title">🍽 Menu</h1>
            <p className="menu-subtitle">Discover your favorite food</p>
          </div>
          <div className="search-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search food..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="menu-search"
            />
          </div>
        </div>
      </header>

      {/* ── Category Chips ── */}
      <CategoryChips
        categories={categories}
        selected={selectedCategory}
        onSelect={setSelectedCategory}
        loading={loadingCategories}
      />

      {/* ── Food Grid ── */}
      <main className="menu-main">
        {loadingFoods ? (
          <SkeletonLoader count={8} />
        ) : filteredFoods.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🍽️</div>
            <h3>No food found</h3>
            <p>Try a different search or category.</p>
            <button className="clear-btn" onClick={clearFilters}>Clear Filters</button>
          </div>
        ) : (
          <div className="menu-grid">
            {filteredFoods.map((food) => (
              <FoodCard
                key={food._id}
                food={food}
                isAdding={addingIds.has(food._id)}
                isFavorite={favorites.has(food._id)}
                onAddToCart={handleAddToCart}
                onToggleFavorite={toggleFavorite}
                onQuickView={setQuickViewFood}
              />
            ))}
          </div>
        )}
      </main>

      {/* ── Quick View Modal ── */}
      {quickViewFood && (
        <div className="modal-overlay" onClick={() => setQuickViewFood(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setQuickViewFood(null)}>✕</button>
            <div className="modal-img-wrap">
              <img
                src={quickViewFood.image}
                alt={quickViewFood.name}
                onError={(e) =>
                  (e.target.src = "https://dummyimage.com/400x300/cccccc/000000&text=No+Image")
                }
              />
            </div>
            <div className="modal-body">
              <span className="food-badge">{quickViewFood.category?.name}</span>
              <h2 className="modal-name">{quickViewFood.name}</h2>
              <p className="modal-desc">
                {quickViewFood.description || "A delicious dish crafted with the finest ingredients."}
              </p>
              <div className="modal-footer">
                <span className="modal-price">₹{quickViewFood.price}</span>
                <button
                  className="add-btn"
                  disabled={addingIds.has(quickViewFood._id)}
                  onClick={() => { handleAddToCart(quickViewFood._id); setQuickViewFood(null); }}
                >
                  {addingIds.has(quickViewFood._id) ? "Adding..." : "Add to Cart 🛒"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}