import { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getFoods } from "../services/foodService";
import { addToCart } from "../services/cartService";
import "./HomePage.css";

/* ICONS */
const CartIcon = () => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
  >
    <circle cx="9" cy="21" r="1" />
    <circle cx="20" cy="21" r="1" />
    <path d="M1 1h4l2.68 13.39a2 2 0 001.99 1.61h9.72a2 2 0 001.98-1.61L23 6H6" />
  </svg>
);

const SearchIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
  >
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

/* FOOD CARD */
function FoodCard({ food, onAddToCart, isAdding }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="food-card">
      <div className="food-card__img-wrap">
        {!imgError && food.image ? (
          <img
            src={food.image}
            alt={food.name}
            className="food-card__img"
            onError={() => setImgError(true)}
          />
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

          <button
            onClick={onAddToCart}
            disabled={isAdding}
            className="food-card__btn"
          >
            {isAdding ? <span className="btn-spinner" /> : <>+ Add</>}
          </button>
        </div>
      </div>
    </div>
  );
}

/* TOAST */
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

/* EMPTY */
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

/* MAIN PAGE */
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

  useEffect(() => {
    fetchFoods();
  }, []);

  useEffect(() => {
    filterFoods();
  }, [search, category, foods]);

  const fetchFoods = async () => {
    try {
      const res = await getFoods();
      setFoods(res.data.foods || []);
      setFilteredFoods(res.data.foods || []);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const filterFoods = () => {
    let temp = [...foods];

    if (category !== "All") {
      temp = temp.filter((f) => f.category?.name === category);
    }

    if (search) {
      temp = temp.filter((f) =>
        f.name.toLowerCase().includes(search.toLowerCase()),
      );
    }

    setFilteredFoods(temp);
  };

  const pushToast = (msg, type = "success") => {
    const id = ++toastId.current;
    setToasts((prev) => [...prev, { id, message: msg, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2500);
  };

  const handleAddToCart = async (id) => {
    if (user?.role === "admin") {
      pushToast("Admin cannot order", "error");
      return;
    }

    setAddingIds((prev) => new Set(prev).add(id));

    try {
      await addToCart({ foodId: id, quantity: 1 });
      setCartCount((c) => c + 1);
      pushToast("Added to cart");
    } catch {
      pushToast("Error adding item", "error");
    } finally {
      setAddingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const categories = [
    "All",
    ...new Set(foods.map((f) => f.category?.name).filter(Boolean)),
  ];

  return (
    <div className="hp">
      <Toast toasts={toasts} />

      {/* FLOATING CART */}
      {user?.role !== "admin" && (
        <button onClick={() => navigate("/cart")} className="floating-cart">
          <span className="floating-cart__ring" />
          <CartIcon />
          {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
        </button>
      )}

      {/* HEADER */}
      <header className="hp__header">
        <div className="hp__header-inner">
          {/* BRAND */}
          <div className="hp__brand">
            <span className="hp__brand-icon">🍽</span>
            <div>
              <h1 className="hp__brand-name">ORDER NOW</h1>
              <p className="hp__brand-sub">Fast delivery, Fresh food</p>
            </div>
          </div>

          {/* SEARCH */}
          <div className="hp__search-wrap">
            <span className="hp__search-icon">
              <SearchIcon />
            </span>

            <input
              type="text"
              placeholder="Search pizza, burger, biryani..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="hp__search"
            />

            {search && (
              <button
                className="hp__search-clear"
                onClick={() => setSearch("")}
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* CATEGORY */}
        <div className="hp__cats">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`hp__cat-pill ${category === cat ? "hp__cat-pill--active" : ""}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      {/* MAIN */}
      <main className="hp__main">
        {loading ? (
          <p>Loading...</p>
        ) : filteredFoods.length === 0 ? (
          <EmptyState search={search} />
        ) : (
          <div className="food-grid">
            {filteredFoods.map((food) => (
              <FoodCard
                key={food._id}
                food={food}
                onAddToCart={() => handleAddToCart(food._id)}
                isAdding={addingIds.has(food._id)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default HomePage;
