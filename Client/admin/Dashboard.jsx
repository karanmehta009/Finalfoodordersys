import { useEffect, useState } from "react";
import { getAllOrders } from "../services/orderService";
import { getFoods } from "../services/foodService";
import { getAllUsers } from "../services/userService";
import "./Dashboard.css";

/* ── Icons ── */
const OrdersIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/>
  </svg>
);
const RevenueIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
  </svg>
);
const FoodsIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8h1a4 4 0 010 8h-1"/><path d="M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/>
  </svg>
);
const UsersIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>
  </svg>
);
const ClockIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
  </svg>
);
const ManageOrdersIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
  </svg>
);
const ManageFoodsIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
  </svg>
);
const CategoriesIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
  </svg>
);
const UsersActionIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/>
  </svg>
);

/* ── Status config ── */
const STATUS_MAP = {
  pending:   { cls: "db-badge--pending",   label: "Pending"   },
  preparing: { cls: "db-badge--preparing", label: "Preparing" },
  delivered: { cls: "db-badge--delivered", label: "Delivered" },
  cancelled: { cls: "db-badge--cancelled", label: "Cancelled" },
};

/* ── Format date ── */
const fmtDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

/* ── Skeleton ── */
function DashSkeleton() {
  return (
    <div className="db-page">
      <div className="db-inner">
        {/* header skeleton */}
        <div className="db-sk shimmer" style={{ width: 220, height: 32, borderRadius: 8, marginBottom: 8 }} />
        <div className="db-sk shimmer" style={{ width: 160, height: 14, borderRadius: 6, marginBottom: 36 }} />
        {/* stat cards */}
        <div className="db-stats-grid">
          {[1,2,3,4].map(i => (
            <div className="db-stat-skeleton shimmer" key={i} />
          ))}
        </div>
        {/* actions */}
        <div className="db-sk shimmer" style={{ width: 160, height: 20, borderRadius: 6, margin: "36px 0 16px" }} />
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {[1,2,3,4].map(i => <div className="db-sk shimmer" key={i} style={{ width: 150, height: 52, borderRadius: 12 }} />)}
        </div>
        {/* orders */}
        <div className="db-sk shimmer" style={{ width: 160, height: 20, borderRadius: 6, margin: "36px 0 16px" }} />
        {[1,2,3,4,5].map(i => (
          <div className="db-order-skeleton shimmer" key={i} />
        ))}
      </div>
    </div>
  );
}

/* ── Stat Card ── */
function StatCard({ label, value, icon, colorClass, index }) {
  return (
    <div className={`db-stat-card ${colorClass}`} style={{ animationDelay: `${index * 0.08}s` }}>
      <div className="db-stat-card__icon">{icon}</div>
      <div className="db-stat-card__body">
        <p className="db-stat-card__label">{label}</p>
        <p className="db-stat-card__value">{value}</p>
      </div>
    </div>
  );
}

/* ── Main Component ── */
function Dashboard() {
  const [orders,  setOrders]  = useState([]);
  const [foods,   setFoods]   = useState([]);
  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [orderRes, foodRes, userRes] = await Promise.all([
        getAllOrders(),
        getFoods(),
        getAllUsers(),
      ]);
      setOrders(orderRes.data.orders);
      setFoods(foodRes.data.foods);
      setUsers(userRes.data.users);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const totalRevenue = orders.reduce((acc, order) => acc + order.totalPrice, 0);

  if (loading) return <DashSkeleton />;

  const pendingCount   = orders.filter(o => o.status === "pending").length;
  const deliveredCount = orders.filter(o => o.status === "delivered").length;

  return (
    <div className="db-page">
      <div className="db-inner">

        {/* ── Page Header ── */}
        <div className="db-head">
          <div>
            <h1 className="db-page-title">
              <span className="db-title-icon">📊</span> Admin Dashboard
            </h1>
            <p className="db-page-sub">Welcome back — here's what's happening today</p>
          </div>
          <div className="db-head-badge">
            <ClockIcon />
            <span>{new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</span>
          </div>
        </div>

        {/* ── Stat Cards ── */}
        <div className="db-stats-grid">
          <StatCard index={0} label="Total Orders"   value={orders.length}       icon={<OrdersIcon />}  colorClass="db-stat--red"    />
          <StatCard index={1} label="Total Revenue"  value={`₹${totalRevenue.toLocaleString()}`} icon={<RevenueIcon />} colorClass="db-stat--green"  />
          <StatCard index={2} label="Food Items"     value={foods.length}        icon={<FoodsIcon />}   colorClass="db-stat--blue"   />
          <StatCard index={3} label="Registered Users" value={users.length}      icon={<UsersIcon />}   colorClass="db-stat--purple" />
        </div>

        {/* ── Mini stats row ── */}
        <div className="db-mini-row">
          <div className="db-mini">
            <span className="db-mini__dot db-mini__dot--yellow" />
            <span className="db-mini__label">Pending</span>
            <span className="db-mini__val">{pendingCount}</span>
          </div>
          <div className="db-mini-divider" />
          <div className="db-mini">
            <span className="db-mini__dot db-mini__dot--green" />
            <span className="db-mini__label">Delivered</span>
            <span className="db-mini__val">{deliveredCount}</span>
          </div>
          <div className="db-mini-divider" />
          <div className="db-mini">
            <span className="db-mini__dot db-mini__dot--blue" />
            <span className="db-mini__label">Avg. Order</span>
            <span className="db-mini__val">₹{orders.length ? Math.round(totalRevenue / orders.length) : 0}</span>
          </div>
        </div>

        {/* ── Quick Actions ── */}
        <section className="db-section">
          <div className="db-section__head">
            <h2 className="db-section__title">⚡ Quick Actions</h2>
            <p className="db-section__sub">Manage your app from here</p>
          </div>

          <div className="db-actions-grid">
            {[
              { href: "/admin/orders",     icon: <ManageOrdersIcon />,  label: "Manage Orders",  sub: "View & update orders",   color: "db-action--red"    },
              { href: "/admin/foods",      icon: <ManageFoodsIcon />,   label: "Manage Foods",   sub: "Add, edit, delete items", color: "db-action--orange" },
              { href: "/admin/categories", icon: <CategoriesIcon />,    label: "Categories",     sub: "Organise food categories",color: "db-action--blue"   },
              { href: "/admin/users",      icon: <UsersActionIcon />,   label: "Users",          sub: "View all registered users",color:"db-action--purple"  },
            ].map(({ href, icon, label, sub, color }) => (
              <a key={href} href={href} className={`db-action-card ${color}`}>
                <span className="db-action-card__icon">{icon}</span>
                <div className="db-action-card__text">
                  <span className="db-action-card__label">{label}</span>
                  <span className="db-action-card__sub">{sub}</span>
                </div>
                <span className="db-action-card__arrow">→</span>
              </a>
            ))}
          </div>
        </section>

        {/* ── Recent Orders ── */}
        <section className="db-section">
          <div className="db-section__head">
            <h2 className="db-section__title">🕒 Recent Orders</h2>
            <a href="/admin/orders" className="db-section__link">View all →</a>
          </div>

          <div className="db-orders-card">
            {orders.slice(0, 5).map((order, i) => {
              const cfg = STATUS_MAP[order.status] || STATUS_MAP.pending;
              return (
                <div
                  key={order._id}
                  className="db-order-row"
                  style={{ animationDelay: `${i * 0.07}s` }}
                >
                  {/* Avatar */}
                  <div className="db-order-row__avatar">
                    {order.user?.name?.charAt(0).toUpperCase() ?? "?"}
                  </div>

                  {/* Info */}
                  <div className="db-order-row__info">
                    <p className="db-order-row__name">{order.user?.name ?? "Unknown User"}</p>
                    <p className="db-order-row__meta">
                      <span>#{order._id.slice(-6).toUpperCase()}</span>
                      {order.createdAt && <><span className="db-order-row__sep">·</span><span>{fmtDate(order.createdAt)}</span></>}
                    </p>
                  </div>

                  {/* Price */}
                  <p className="db-order-row__price">₹{order.totalPrice}</p>

                  {/* Badge */}
                  <span className={`db-badge ${cfg.cls}`}>
                    <span className="db-badge__dot" />
                    {cfg.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

      </div>
    </div>
  );
}

export default Dashboard;