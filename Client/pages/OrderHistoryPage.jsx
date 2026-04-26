import { useEffect, useState } from "react";
import { getMyOrders } from "../services/orderService";
import { useNavigate } from "react-router-dom";

import "./OrderHistoryPage.css";

/* ── Icons ── */
const PackageIcon = () => (
  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16.5 9.4l-9-5.19M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 002 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
    <polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>
  </svg>
);
const ReorderIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="1 4 1 10 7 10"/><polyline points="23 20 23 14 17 14"/>
    <path d="M20.49 9A9 9 0 005.64 5.64L1 10M23 14l-4.64 4.36A9 9 0 013.51 15"/>
  </svg>
);
const ChevronIcon = ({ open }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" style={{ transition: "transform 0.25s ease", transform: open ? "rotate(180deg)" : "rotate(0deg)" }}>
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);
const ClockIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
  </svg>
);
const DotIcon = () => (
  <svg width="7" height="7" viewBox="0 0 8 8">
    <circle cx="4" cy="4" r="4" fill="currentColor"/>
  </svg>
);

/* ── Status config ── */
const STATUS = {
  pending:   { label: "Pending",   cls: "ohp-badge--pending",   dot: "#f59e0b", timeline: 1 },
  preparing: { label: "Preparing", cls: "ohp-badge--preparing", dot: "#3b82f6", timeline: 2 },
  delivered: { label: "Delivered", cls: "ohp-badge--delivered", dot: "#16a34a", timeline: 3 },
  cancelled: { label: "Cancelled", cls: "ohp-badge--cancelled", dot: "#ef4444", timeline: 0 },
};

const TIMELINE_STEPS = ["Order Placed", "Preparing", "Delivered","cancelled"];

/* ── Helpers ── */
const formatDate = (d) => {
  const date = new Date(d);
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};
const formatTime = (d) => {
  return new Date(d).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
};

/* ── Skeleton ── */
function OrderSkeleton() {
  return (
    <div className="ohp-grid">
      {[1, 2, 3, 4].map((i) => (
        <div className="ohp-skeleton" key={i}>
          <div className="ohp-sk-row">
            <div className="ohp-sk shimmer" style={{ width: "40%", height: 16 }} />
            <div className="ohp-sk shimmer" style={{ width: 72, height: 24, borderRadius: 999 }} />
          </div>
          <div className="ohp-sk shimmer" style={{ width: "60%", height: 13, marginTop: 8 }} />
          <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 8 }}>
            <div className="ohp-sk shimmer" style={{ width: "85%", height: 13 }} />
            <div className="ohp-sk shimmer" style={{ width: "70%", height: 13 }} />
          </div>
          <div className="ohp-sk-row" style={{ marginTop: 18 }}>
            <div className="ohp-sk shimmer" style={{ width: 70, height: 22 }} />
            <div className="ohp-sk shimmer" style={{ width: 90, height: 34, borderRadius: 999 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Empty State ── */
function EmptyOrders({ onBrowse }) {
  return (
    <div className="ohp-empty">
      <div className="ohp-empty__icon"><PackageIcon /></div>
      <h2 className="ohp-empty__title">No orders yet</h2>
      <p className="ohp-empty__sub">You haven't placed any orders. Time to dig in!</p>
      <button className="ohp-empty__btn" onClick={onBrowse}>Browse Menu</button>
    </div>
  );
}

/* ── Timeline ── */
function OrderTimeline({ status }) {
  const step = STATUS[status]?.timeline ?? 0;
  if (status === "cancelled") return null;
  return (
    <div className="ohp-timeline">
      {TIMELINE_STEPS.map((label, idx) => {
        const done    = idx + 1 <= step;
        const current = idx + 1 === step;
        return (
          <div className="ohp-tl-step" key={label}>
            <div className={`ohp-tl-dot ${done ? "ohp-tl-dot--done" : ""} ${current ? "ohp-tl-dot--current" : ""}`}>
              {done && <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>}
            </div>
            {idx < TIMELINE_STEPS.length - 1 && (
              <div className={`ohp-tl-line ${done && step > idx + 1 ? "ohp-tl-line--done" : ""}`} />
            )}
            <span className={`ohp-tl-label ${done ? "ohp-tl-label--done" : ""}`}>{label}</span>
          </div>
        );
      })}
    </div>
  );
}

/* ── Order Card ── */
function OrderCard({ order, index }) {
  const [expanded, setExpanded] = useState(false);
  const foods      = order.foods || [];
  const validFoods = foods.filter((f) => f.food);
  const preview    = validFoods.slice(0, 2);
  const extra      = validFoods.length - 2;
  const cfg        = STATUS[order.status] || STATUS.pending;

  return (
    <div
      className="ohp-card"
      style={{ animationDelay: `${index * 0.07}s` }}
    >
      {/* ── Header ── */}
      <div className="ohp-card__header">
        <div>
          <p className="ohp-card__id">Order #{order._id.slice(-6).toUpperCase()}</p>
          <p className="ohp-card__date">
            <ClockIcon /> {formatDate(order.createdAt)} · {formatTime(order.createdAt)}
          </p>
        </div>
        <span className={`ohp-badge ${cfg.cls}`}>
          <span className="ohp-badge__dot" style={{ background: cfg.dot }} />
          {cfg.label}
        </span>
      </div>

      {/* ── Timeline ── */}
      <OrderTimeline status={order.status} />

      {/* ── Items preview ── */}
      <div className="ohp-card__items">
        {preview.map((item) => (
          <div key={item._id} className="ohp-card__item">
            <span className="ohp-card__item-dot"><DotIcon /></span>
            <span className="ohp-card__item-name">{item.food?.name}</span>
            <span className="ohp-card__item-qty">×{item.quantity}</span>
            <span className="ohp-card__item-price">
              ₹{(item.food?.price || 0) * item.quantity}
            </span>
          </div>
        ))}

        {/* Expanded items */}
        {expanded && validFoods.slice(2).map((item) => (
          <div key={item._id} className="ohp-card__item ohp-card__item--extra">
            <span className="ohp-card__item-dot"><DotIcon /></span>
            <span className="ohp-card__item-name">{item.food?.name}</span>
            <span className="ohp-card__item-qty">×{item.quantity}</span>
            <span className="ohp-card__item-price">
              ₹{(item.food?.price || 0) * item.quantity}
            </span>
          </div>
        ))}

        {extra > 0 && (
          <button
            className="ohp-card__more"
            onClick={() => setExpanded(e => !e)}
          >
            {expanded ? "Show less" : `+${extra} more item${extra > 1 ? "s" : ""}`}
            <ChevronIcon open={expanded} />
          </button>
        )}
      </div>

      {/* ── Footer ── */}
      <div className="ohp-card__footer">
        <div>
          <p className="ohp-card__total-label">Total Paid</p>
          <p className="ohp-card__total">₹{order.totalPrice}</p>
        </div>
        <button className="ohp-reorder-btn">
          <ReorderIcon /> Cancel Order
        </button>
      </div>
    </div>
  );
}

/* ── Main Component ── */
function OrderHistoryPage() {
  const [orders,  setOrders]  = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await getMyOrders();
      setOrders(res.data.orders);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ohp-page">
      <div className="ohp-inner">

        {/* ── Header ── */}
        <div className="ohp-head">
          <div>
            <h1 className="ohp-page-title">My Orders</h1>
            {!loading && orders?.length > 0 && (
              <p className="ohp-page-sub">{orders.length} order{orders.length !== 1 ? "s" : ""} placed</p>
            )}
          </div>
        </div>

        {/* ── States ── */}
        {loading ? (
          <OrderSkeleton />
        ) : !orders || orders.length === 0 ? (
          <EmptyOrders onBrowse={() => navigate("/home")} />
        ) : (
          <div className="ohp-grid">
            {orders.map((order, i) => (
              <OrderCard key={order._id} order={order} index={i} />
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export default OrderHistoryPage;