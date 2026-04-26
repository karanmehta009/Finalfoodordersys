import { useEffect, useState } from "react";
import { getCart, removeFromCart, updateCartItem } from "../services/cartService";
import { useNavigate } from "react-router-dom";
import "./CartPage.css";

/* ── Icons ── */
const TrashIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/>
  </svg>
);
const TagIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>
  </svg>
);
const ClockIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
  </svg>
);
const ShieldIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);
const CartEmptyIcon = () => (
  <svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
    <path d="M1 1h4l2.68 13.39a2 2 0 001.99 1.61h9.72a2 2 0 001.98-1.61L23 6H6"/>
  </svg>
);

/* ── Skeleton ── */
function CartSkeleton() {
  return (
    <div className="cp-skeleton-wrap">
      {[1, 2, 3].map((i) => (
        <div className="cp-skeleton-item" key={i}>
          <div className="cp-sk cp-sk--img shimmer" />
          <div className="cp-skeleton-body">
            <div className="cp-sk shimmer" style={{ width: "55%", height: 16 }} />
            <div className="cp-sk shimmer" style={{ width: "30%", height: 13, marginTop: 8 }} />
            <div className="cp-sk shimmer" style={{ width: "40%", height: 34, marginTop: 14, borderRadius: 999 }} />
          </div>
          <div className="cp-sk shimmer" style={{ width: 60, height: 20, borderRadius: 6 }} />
        </div>
      ))}
    </div>
  );
}

/* ── Empty State ── */
function EmptyCart({ onBrowse }) {
  return (
    <div className="cp-empty">
      <div className="cp-empty__icon"><CartEmptyIcon /></div>
      <h2 className="cp-empty__title">Your cart is empty</h2>
      <p className="cp-empty__sub">Looks like you haven't added anything yet. Let's fix that!</p>
      <button className="cp-empty__btn" onClick={onBrowse}>Browse Menu</button>
    </div>
  );
}

/* ── Cart Item Card ── */
function CartItemCard({ item, onRemove, onIncrease, onDecrease, removing }) {
  const [imgErr, setImgErr] = useState(false);

  return (
    <div className={`cp-item ${removing ? "cp-item--removing" : ""}`}>
      {/* Image */}
      <div className="cp-item__img-wrap">
        {!imgErr && item.food?.image ? (
          <img
            src={item.food.image}
            alt={item.food.name}
            className="cp-item__img"
            onError={() => setImgErr(true)}
          />
        ) : (
          <div className="cp-item__img-fallback">🍽️</div>
        )}
      </div>

      {/* Info */}
      <div className="cp-item__info">
        <h3 className="cp-item__name">{item.food?.name}</h3>
        {item.food?.category?.name && (
          <span className="cp-item__cat">{item.food.category.name}</span>
        )}
        <p className="cp-item__unit-price">₹{item.food?.price} each</p>

        {/* Qty controls */}
        <div className="cp-qty">
          <button
            className="cp-qty__btn"
            onClick={() => onDecrease(item)}
            aria-label="Decrease"
          >−</button>
          <span className="cp-qty__count">{item.quantity}</span>
          <button
            className="cp-qty__btn cp-qty__btn--plus"
            onClick={() => onIncrease(item)}
            aria-label="Increase"
          >+</button>
        </div>
      </div>

      {/* Right */}
      <div className="cp-item__right">
        <p className="cp-item__total">₹{(item.food?.price || 0) * item.quantity}</p>
        <button
          className="cp-item__remove"
          onClick={() => onRemove(item)}
          aria-label="Remove item"
        >
          <TrashIcon />
        </button>
      </div>
    </div>
  );
}

/* ── Main Component ── */
function CartPage() {
  const [cart,       setCart]       = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [removingId, setRemovingId] = useState(null);
  const [coupon,     setCoupon]     = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const navigate = useNavigate();

  useEffect(() => { fetchCart(); }, []);

  const fetchCart = async () => {
    setLoading(true);
    try {
      const res = await getCart();
      setCart(res.data.cart);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const validItems = cart?.items?.filter((item) => item.food) ?? [];

  const totalAmount = validItems.reduce(
    (acc, item) => acc + (item.food?.price || 0) * item.quantity, 0
  );

  const discount    = couponApplied ? Math.round(totalAmount * 0.1) : 0;
  const finalAmount = totalAmount - discount;

 const handleRemove = async (item) => {
  setRemovingId(item._id);

  try {
    await removeFromCart({ foodId: item.food._id });  // ✅ FIXED
    await fetchCart();
  } catch (e) {
    console.log(e);
  } finally {
    setRemovingId(null);
  }
};

  const handleIncrease = async (item) => {
    try {
      await updateCartItem({ foodId: item.food._id, quantity: item.quantity + 1 });
      await fetchCart();
    } catch (e) { console.log(e); }
  };

  const handleDecrease = async (item) => {
    if (item.quantity <= 1) { handleRemove(item); return; }
    try {
      await updateCartItem({ foodId: item.food._id, quantity: item.quantity - 1 });
      await fetchCart();
    } catch (e) { console.log(e); }
  };

  const handleApplyCoupon = () => {
    if (coupon.trim().toUpperCase() === "FOODRUSH10") setCouponApplied(true);
    else alert("Invalid coupon code");
  };

  /* ── Loading ── */
  if (loading) {
    return (
      <div className="cp-page">
        <div className="cp-inner">
          <div className="cp-head">
            <h1 className="cp-page-title">Your Cart</h1>
          </div>
          <div className="cp-layout">
            <CartSkeleton />
            <div className="cp-summary-skeleton shimmer" />
          </div>
        </div>
      </div>
    );
  }

  /* ── Empty ── */
  if (!cart || validItems.length === 0) {
    return (
      <div className="cp-page">
        <div className="cp-inner">
          <EmptyCart onBrowse={() => navigate("/home")} />
        </div>
      </div>
    );
  }

  const totalQty = validItems.reduce((a, i) => a + i.quantity, 0);

  return (
    <div className="cp-page">
      <div className="cp-inner">

        {/* ── Page Header ── */}
        <div className="cp-head">
          <div>
            <h1 className="cp-page-title">Your Cart</h1>
            <p className="cp-page-sub">
              <span className="cp-item-count">{totalQty} item{totalQty !== 1 ? "s" : ""}</span> ready to order
            </p>
          </div>
          <div className="cp-delivery-badge">
            <ClockIcon />
            <span>Est. 30–40 min</span>
          </div>
        </div>

        {/* ── Layout ── */}
        <div className="cp-layout">

          {/* LEFT — Items */}
          <div className="cp-left">
            <div className="cp-items-card">
              {validItems.map((item) => (
                <CartItemCard
                  key={item._id}
                  item={item}
                  onRemove={handleRemove}
                  onIncrease={handleIncrease}
                  onDecrease={handleDecrease}
                  removing={removingId === item._id}
                />
              ))}
            </div>

            {/* Coupon */}
            <div className="cp-coupon">
              <div className="cp-coupon__icon"><TagIcon /></div>
              <input
                type="text"
                className="cp-coupon__input"
                placeholder='Try "FOODRUSH10"'
                value={coupon}
                onChange={(e) => setCoupon(e.target.value)}
                disabled={couponApplied}
              />
              <button
                className={`cp-coupon__btn ${couponApplied ? "cp-coupon__btn--applied" : ""}`}
                onClick={handleApplyCoupon}
                disabled={couponApplied}
              >
                {couponApplied ? "Applied ✓" : "Apply"}
              </button>
            </div>

            {/* Trust row */}
            <div className="cp-trust">
              <span><ShieldIcon /> 100% secure checkout</span>
              <span>🚀 Free delivery</span>
              <span>↩️ Easy returns</span>
            </div>
          </div>

          {/* RIGHT — Summary */}
          <div className="cp-right">
            <div className="cp-summary">
              <h3 className="cp-summary__title">Bill Details</h3>

              <div className="cp-summary__rows">
                <div className="cp-summary__row">
                  <span>Item Total</span>
                  <span>₹{totalAmount}</span>
                </div>
                {couponApplied && (
                  <div className="cp-summary__row cp-summary__row--discount">
                    <span>Coupon Discount</span>
                    <span>−₹{discount}</span>
                  </div>
                )}
                <div className="cp-summary__row">
                  <span>Delivery Fee</span>
                  <span className="cp-free-badge">FREE</span>
                </div>
                <div className="cp-summary__row">
                  <span>Platform Fee</span>
                  <span>₹3</span>
                </div>
              </div>

              <div className="cp-summary__divider" />

              <div className="cp-summary__total">
                <span>To Pay</span>
                <span>₹{finalAmount + 3}</span>
              </div>

              <p className="cp-summary__savings">
                {couponApplied
                  ? `🎉 You're saving ₹${discount} on this order!`
                  : "🚚 Free delivery on this order"}
              </p>

              <button
                className="cp-checkout-btn"
                onClick={() => navigate("/checkout")}
              >
                Proceed to Checkout →
              </button>

              <p className="cp-summary__secure">
                <ShieldIcon /> 100% secure & encrypted payment
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default CartPage;