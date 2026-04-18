import { useEffect, useState, useRef } from "react";
import { getAllOrders, updateOrderStatus } from "../services/orderService";
import "./ManageOrders.css";

// ── Status config ──
const STATUS_CONFIG = {
  pending: {
    label: "Pending",
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
    color: "status-pending",
  },
  preparing: {
    label: "Preparing",
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <path d="M12 2a10 10 0 0 1 10 10" />
        <path d="M12 6v6l4 2" />
        <circle cx="12" cy="12" r="10" strokeDasharray="4 2" />
      </svg>
    ),
    color: "status-preparing",
  },
  delivered: {
    label: "Delivered",
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    ),
    color: "status-delivered",
  },
};

const STATUS_ORDER = ["pending", "preparing", "delivered"];

// ── Custom Dropdown ──
function StatusDropdown({ value, onChange, updating }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const current = STATUS_CONFIG[value];

  const handleSelect = (status) => {
    if (status !== value) onChange(status);
    setOpen(false);
  };

  return (
    <div className={`mo-dropdown ${open ? "mo-dropdown--open" : ""}`} ref={ref}>
      <button
        className={`mo-dropdown-trigger ${current.color} ${updating ? "mo-dropdown--loading" : ""}`}
        onClick={() => !updating && setOpen((p) => !p)}
        disabled={updating}
      >
        <span className="mo-dropdown-icon">{current.icon}</span>
        <span className="mo-dropdown-label">{current.label}</span>
        {updating ? (
          <span className="mo-spinner" />
        ) : (
          <svg
            className={`mo-dropdown-chevron ${open ? "rotated" : ""}`}
            width="14" height="14" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="2.5"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        )}
      </button>

      {open && (
        <div className="mo-dropdown-menu">
          <div className="mo-dropdown-header">Update Status</div>
          {STATUS_ORDER.map((status) => {
            const cfg = STATUS_CONFIG[status];
            const isActive = status === value;
            return (
              <button
                key={status}
                className={`mo-dropdown-option ${cfg.color} ${isActive ? "mo-option--active" : ""}`}
                onClick={() => handleSelect(status)}
              >
                <span className="mo-option-icon">{cfg.icon}</span>
                <span className="mo-option-label">{cfg.label}</span>
                {isActive && (
                  <svg className="mo-option-check" width="14" height="14" viewBox="0 0 24 24"
                    fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Skeleton Card ──
function SkeletonCard({ delay }) {
  return (
    <div className="mo-skeleton-card" style={{ animationDelay: `${delay}s` }}>
      <div className="sk-header">
        <div className="sk-avatar shimmer" />
        <div className="sk-header-text">
          <div className="sk-line sk-title shimmer" />
          <div className="sk-line sk-sub shimmer" />
        </div>
        <div className="sk-line sk-badge shimmer" />
      </div>
      <div className="sk-divider" />
      <div className="sk-body">
        {[1, 2, 3].map((n) => (
          <div key={n} className="sk-line sk-item shimmer" style={{ width: `${75 - n * 10}%` }} />
        ))}
      </div>
      <div className="sk-divider" />
      <div className="sk-footer">
        <div className="sk-line sk-price shimmer" />
        <div className="sk-line sk-select shimmer" />
      </div>
    </div>
  );
}

// ── Main Component ──
function ManageOrders() {
  const [orders, setOrders] = useState(null);
  const [updating, setUpdating] = useState({});

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await getAllOrders();
      setOrders(res.data.orders);
    } catch (error) {
      console.log("Error fetching orders:", error);
    }
  };

  const handleStatusChange = async (id, status) => {
    setUpdating((prev) => ({ ...prev, [id]: true }));
    try {
      await updateOrderStatus(id, status);
      setOrders((prev) =>
        prev.map((o) => (o._id === id ? { ...o, status } : o))
      );
    } catch (error) {
      console.log("Error updating status:", error);
    } finally {
      setUpdating((prev) => ({ ...prev, [id]: false }));
    }
  };

  // ── Loading ──
  if (!orders) {
    return (
      <div className="mo-page">
        <div className="mo-header">
          <div className="mo-header-left">
            <div className="mo-header-icon">🍽</div>
            <div>
              <h1 className="mo-heading">Manage Orders</h1>
              <p className="mo-subheading">Loading orders…</p>
            </div>
          </div>
          <div className="mo-live-badge">
            <span className="mo-live-dot" />
            <span>Live</span>
          </div>
        </div>
        <div className="mo-grid">
          {[...Array(6)].map((_, i) => (
            <SkeletonCard key={i} delay={i * 0.08} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mo-page">
      {/* ── Header ── */}
      <div className="mo-header">
        <div className="mo-header-left">
          <div className="mo-header-icon">🍽</div>
          <div>
            <h1 className="mo-heading">Manage Orders</h1>
            <p className="mo-subheading">
              <span className="mo-order-count">{orders.length}</span> orders in queue
            </p>
          </div>
        </div>
        <div className="mo-live-badge">
          <span className="mo-live-dot" />
          <span>Live</span>
        </div>
      </div>

      {/* ── Empty ── */}
      {orders.length === 0 && (
        <div className="mo-empty">
          <div className="mo-empty-icon">🧾</div>
          <h3>No orders yet</h3>
          <p>New orders will appear here in real time.</p>
        </div>
      )}

      {/* ── Grid ── */}
      <div className="mo-grid">
        {orders.map((order, idx) => (
          <div
            key={order._id}
            className="mo-card"
            style={{ animationDelay: `${idx * 0.06}s` }}
          >
            {/* Card Header */}
            <div className="mo-card-header">
              <div className="mo-order-meta">
                <span className="mo-order-id">
                  #{order._id.slice(-6).toUpperCase()}
                </span>
                <div className="mo-user-info">
                  <div className="mo-avatar">
                    {order.user?.name?.charAt(0).toUpperCase() || "?"}
                  </div>
                  <div className="mo-user-text">
                    <p className="mo-user-name">{order.user?.name}</p>
                    <p className="mo-user-email">{order.user?.email}</p>
                  </div>
                </div>
              </div>

              {/* Status Pill (read-only display) */}
              <span className={`mo-status-pill ${STATUS_CONFIG[order.status]?.color}`}>
                <span className="mo-pill-dot" />
                {STATUS_CONFIG[order.status]?.label || order.status}
              </span>
            </div>

            <div className="mo-divider" />

            {/* Items */}
            <div className="mo-card-items">
              <p className="mo-items-label">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                </svg>
                Order Items
              </p>
              {order.foods?.slice(0, 3).map((item) => {
                const food = item.food || item;
                return (
                  <div key={food._id} className="mo-item">
                    <div className="mo-item-left">
                      <span className="mo-item-dot" />
                      <span className="mo-item-name">{food.name}</span>
                    </div>
                    <span className="mo-item-price">₹{food.price}</span>
                  </div>
                );
              })}
              {order.foods?.length > 3 && (
                <p className="mo-more">+{order.foods.length - 3} more items</p>
              )}
            </div>

            <div className="mo-divider" />

            {/* Footer */}
            <div className="mo-card-footer">
              <div className="mo-total-wrap">
                <span className="mo-total-label">Total</span>
                <span className="mo-total-amount">₹{order.totalPrice}</span>
              </div>

              <StatusDropdown
                value={order.status}
                onChange={(status) => handleStatusChange(order._id, status)}
                updating={!!updating[order._id]}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ManageOrders;