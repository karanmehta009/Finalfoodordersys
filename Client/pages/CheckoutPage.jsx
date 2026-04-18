import { useEffect, useState, useRef } from "react";
import { getCart } from "../services/cartService";
import { placeOrder } from "../services/orderService";
import { useNavigate } from "react-router-dom";
import "./CheckoutPage.css";

/* ── Icons ── */
const LocationIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
  </svg>
);
const CODIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/><line x1="12" y1="12" x2="12" y2="16"/><line x1="10" y1="14" x2="14" y2="14"/>
  </svg>
);
const UPIIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/>
  </svg>
);
const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);
const ClockIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
  </svg>
);
const ShieldIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);
const NoteIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
  </svg>
);

/* ── Toast ── */
function Toast({ toasts }) {
  return (
    <div className="ck-toast-stack">
      {toasts.map((t) => (
        <div key={t.id} className={`ck-toast ck-toast--${t.type}`}>
          <span>{t.type === "success" ? "🎉" : t.type === "error" ? "❌" : "⚠️"}</span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Skeleton ── */
function CheckoutSkeleton() {
  return (
    <div className="ck-page">
      <div className="ck-inner">
        <div className="ck-layout">
          <div className="ck-left">
            <div className="ck-sk ck-sk--card shimmer" />
            <div className="ck-sk ck-sk--card shimmer" style={{ height: 180 }} />
          </div>
          <div className="ck-sk ck-sk--summary shimmer" />
        </div>
      </div>
    </div>
  );
}

/* ── Payment Option Card ── */
function PaymentCard({ value, current, onChange, icon, label, sub }) {
  const active = current === value;
  return (
    <button
      type="button"
      className={`ck-pay-card ${active ? "ck-pay-card--active" : ""}`}
      onClick={() => onChange(value)}
    >
      <span className={`ck-pay-card__icon ${active ? "ck-pay-card__icon--active" : ""}`}>
        {icon}
      </span>
      <div className="ck-pay-card__text">
        <span className="ck-pay-card__label">{label}</span>
        <span className="ck-pay-card__sub">{sub}</span>
      </div>
      <span className={`ck-pay-card__check ${active ? "ck-pay-card__check--active" : ""}`}>
        <CheckIcon />
      </span>
    </button>
  );
}

/* ── Main Component ── */
function CheckoutPage() {
  const [cart,     setCart]     = useState(null);
  const [address,  setAddress]  = useState("");
  const [payment,  setPayment]  = useState("cod");
  const [note,     setNote]     = useState("");
  const [loading,  setLoading]  = useState(true);
  const [placing,  setPlacing]  = useState(false);
  const [toasts,   setToasts]   = useState([]);
  const [addrErr,  setAddrErr]  = useState(false);

  const navigate   = useNavigate();
  const toastId    = useRef(0);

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

  const pushToast = (message, type = "success") => {
    const id = ++toastId.current;
    setToasts(p => [...p, { id, message, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3200);
  };

  /* loading */
  if (loading) return <CheckoutSkeleton />;

  /* guard */
  if (!cart) return <CheckoutSkeleton />;

  /* filter + totals — all original logic preserved */
  const validItems = cart.items.filter((item) => item.food);

  const total = validItems.reduce(
    (acc, item) => acc + (item.food?.price || 0) * item.quantity, 0
  );

  const DELIVERY   = 0;
  const PLATFORM   = 3;
  const grandTotal = total + DELIVERY + PLATFORM;
  const totalQty   = validItems.reduce((a, i) => a + i.quantity, 0);

  const handleOrder = async () => {
    if (!address.trim()) {
      setAddrErr(true);
      pushToast("Please enter your delivery address", "warn");
      return;
    }

    if (placing) return;
    setPlacing(true);

    try {
      await placeOrder();
      pushToast("Order placed successfully! 🎉", "success");
      setTimeout(() => navigate("/orders"), 1200);
    } catch (error) {
      pushToast(error.response?.data?.message || "Failed to place order. Try again.", "error");
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="ck-page">
      <Toast toasts={toasts} />

      <div className="ck-inner">

        {/* ── Page Header ── */}
        <div className="ck-head">
          <div>
            <h1 className="ck-page-title">Checkout</h1>
            <p className="ck-page-sub">
              <span className="ck-item-pill">{totalQty} item{totalQty !== 1 ? "s" : ""}</span>
              &nbsp;· Review and place your order
            </p>
          </div>
          <div className="ck-eta-badge">
            <ClockIcon />
            <span>Est. 30–40 min</span>
          </div>
        </div>

        <div className="ck-layout">

          {/* ════════════════════
              LEFT COLUMN
          ════════════════════ */}
          <div className="ck-left">

            {/* ── Delivery Address ── */}
            <section className="ck-card">
              <div className="ck-card__head">
                <span className="ck-card__head-icon"><LocationIcon /></span>
                <h2 className="ck-card__title">Delivery Address</h2>
              </div>

              <div className={`ck-textarea-wrap ${addrErr ? "ck-textarea-wrap--error" : ""}`}>
                <textarea
                  className="ck-textarea"
                  rows={4}
                  placeholder="Enter your full delivery address — flat no., street, landmark, city…"
                  value={address}
                  onChange={(e) => { setAddress(e.target.value); setAddrErr(false); }}
                />
              </div>

              {addrErr && (
                <p className="ck-field-error">⚠ Delivery address is required</p>
              )}

              <div className="ck-addr-tags">
                {["Home", "Work", "Other"].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    className="ck-addr-tag"
                    onClick={() => setAddress(prev => prev ? prev : tag + " — ")}
                  >
                    {tag === "Home" ? "🏠" : tag === "Work" ? "💼" : "📍"} {tag}
                  </button>
                ))}
              </div>
            </section>

            {/* ── Payment Method ── */}
            <section className="ck-card">
              <div className="ck-card__head">
                <span className="ck-card__head-icon"><UPIIcon /></span>
                <h2 className="ck-card__title">Payment Method</h2>
              </div>

              <div className="ck-pay-options">
                <PaymentCard
                  value="cod"
                  current={payment}
                  onChange={setPayment}
                  icon={<CODIcon />}
                  label="Cash on Delivery"
                  sub="Pay when your order arrives"
                />
                <PaymentCard
                  value="online"
                  current={payment}
                  onChange={setPayment}
                  icon={<UPIIcon />}
                  label="UPI / Card"
                  sub="GPay, PhonePe, Paytm, Debit/Credit"
                />
              </div>

              {payment === "online" && (
                <div className="ck-online-note">
                  🔒 This is a demo — no real payment will be charged
                </div>
              )}
            </section>

            {/* ── Order Notes ── */}
            <section className="ck-card">
              <div className="ck-card__head">
                <span className="ck-card__head-icon"><NoteIcon /></span>
                <h2 className="ck-card__title">Order Notes <span className="ck-optional">(Optional)</span></h2>
              </div>
              <div className="ck-textarea-wrap">
                <textarea
                  className="ck-textarea"
                  rows={2}
                  placeholder="Any special instructions? e.g. extra spicy, no onions…"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>
            </section>

          </div>

          {/* ════════════════════
              RIGHT — SUMMARY
          ════════════════════ */}
          <div className="ck-right">
            <div className="ck-summary">

              <h3 className="ck-summary__title">Order Summary</h3>

              {/* Items */}
              <div className="ck-summary__items">
                {validItems.map((item) => (
                  <div key={item._id} className="ck-summary__item">
                    <div className="ck-summary__item-left">
                      <span className="ck-summary__qty">{item.quantity}×</span>
                      <span className="ck-summary__name">{item.food?.name}</span>
                    </div>
                    <span className="ck-summary__item-price">
                      ₹{(item.food?.price || 0) * item.quantity}
                    </span>
                  </div>
                ))}
              </div>

              <div className="ck-summary__divider" />

              {/* Bill rows */}
              <div className="ck-summary__rows">
                <div className="ck-summary__row">
                  <span>Item Total</span>
                  <span>₹{total}</span>
                </div>
                <div className="ck-summary__row">
                  <span>Delivery Fee</span>
                  <span className="ck-free">FREE</span>
                </div>
                <div className="ck-summary__row">
                  <span>Platform Fee</span>
                  <span>₹{PLATFORM}</span>
                </div>
              </div>

              <div className="ck-summary__divider" />

              {/* Grand total */}
              <div className="ck-summary__total">
                <span>To Pay</span>
                <span>₹{grandTotal}</span>
              </div>

              <p className="ck-summary__saving">🚚 Free delivery on this order!</p>

              {/* Place order */}
              <button
                className="ck-place-btn"
                onClick={handleOrder}
                disabled={placing}
              >
                {placing ? (
                  <><span className="ck-spinner" /> Placing Order…</>
                ) : (
                  <>Place Order &nbsp;🚀</>
                )}
              </button>

              <p className="ck-summary__secure">
                <ShieldIcon /> 100% secure &amp; encrypted payment
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default CheckoutPage;