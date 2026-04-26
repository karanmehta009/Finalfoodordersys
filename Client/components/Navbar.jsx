import { useNavigate, useLocation } from "react-router-dom";
import { useState, useRef, useEffect, useCallback } from "react";
import "./Navbar.css";

/* ── ICONS ── */
const HomeIcon    = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z"/><path d="M9 21V12h6v9"/></svg>;
const CartIcon    = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 001.99 1.61h9.72a2 2 0 001.98-1.61L23 6H6"/></svg>;
const OrderIcon   = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="15" y2="17"/></svg>;
const AdminIcon   = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 010 14.14M4.93 4.93a10 10 0 000 14.14"/></svg>;
const UserIcon    = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
const LogoutIcon  = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>;
const MenuIcon    = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>;
const CloseIcon   = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const ChevronIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="6 9 12 15 18 9"/></svg>;
const MenuBookIcon= () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v15H6.5A2.5 2.5 0 004 19.5V4a2 2 0 012-2z"/></svg>;
const InfoIcon    = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>;
const ContactIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a4 4 0 01-4 4H7l-4 4V5a4 4 0 014-4h10a4 4 0 014 4z"/></svg>;

/* Replace with real cart count from state/context */
const CART_COUNT = 0;

function Navbar() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const user      = JSON.parse(localStorage.getItem("user"));

  const [open,       setOpen]       = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled,   setScrolled]   = useState(false);
  const [tooltip,    setTooltip]    = useState(null);

  const dropdownRef  = useRef();
  const hamburgerRef = useRef();

  /* ── Scroll shadow ── */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* ── Close dropdown on outside click ── */
  useEffect(() => {
    const handler = (e) => {
      if (!dropdownRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* ── Close drawer on route change ── */
  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  /* ── ESC closes dropdown + drawer ── */
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape") { setOpen(false); setMobileOpen(false); }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  /* ── Lock body scroll when drawer open ── */
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  const handleLogout = useCallback(() => {
    localStorage.clear();
    navigate("/login");
  }, [navigate]);

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { label: "Home",    path: "/home",            icon: <HomeIcon />,     roles: ["user","admin"] },
    { label: "Menu",    path: "/menu",            icon: <MenuBookIcon />, roles: ["user","admin"] },
    { label: "About",   path: "/about",           icon: <InfoIcon />,     roles: ["user","admin"] },
    { label: "Contact", path: "/contact",         icon: <ContactIcon />,  roles: ["user","admin"] },
    { label: "Cart",    path: "/cart",            icon: <CartIcon />,     roles: ["user"], badge: CART_COUNT },
    { label: "Orders",  path: "/orders",          icon: <OrderIcon />,    roles: ["user"] },
    { label: "Admin",   path: "/admin/dashboard", icon: <AdminIcon />,    roles: ["admin"], isAdmin: true },
  ].filter(l => l.roles.includes(user?.role));

  const avatarLetter = user?.name?.charAt(0).toUpperCase() ?? "U";

  return (
    <>
      <header className={`nb-wrapper ${scrolled ? "nb-wrapper--scrolled" : ""}`}>
        <nav className="nb-container">

          {/* ── LOGO ── */}
          <div
            className="nb-logo"
            onClick={() => navigate("/home")}
            role="button"
            tabIndex={0}
            aria-label="FoodRush home"
            onKeyDown={(e) => e.key === "Enter" && navigate("/home")}
          >
            <span className="nb-logo__flame">🔥</span>
            <span className="nb-logo__text">Food Rush</span>
          </div>

          {/* ── DESKTOP NAV LINKS ── */}
          <ul className="nb-links" role="list">
            {navLinks.map(({ label, path, icon, isAdmin, badge }, i) => (
              <li key={path} style={{ "--i": i }} className="nb-links__item">
                <button
                  className={`nb-link ${isActive(path) ? "nb-link--active" : ""} ${isAdmin ? "nb-link--admin" : ""}`}
                  onClick={() => navigate(path)}
                  aria-label={label}
                  aria-current={isActive(path) ? "page" : undefined}
                  onMouseEnter={() => setTooltip(label)}
                  onMouseLeave={() => setTooltip(null)}
                >
                  <span className="nb-link__icon">{icon}</span>
                  <span className="nb-link__label">{label}</span>
                  {badge > 0 && (
                    <span className="nb-badge-dot" aria-label={`${badge} items in cart`}>
                      {badge > 9 ? "9+" : badge}
                    </span>
                  )}
                  {isActive(path) && <span className="nb-link__dot" aria-hidden="true" />}
                </button>

                {/* Desktop tooltip */}
                {tooltip === label && !isActive(path) && (
                  <div className="nb-tooltip" role="tooltip">{label}</div>
                )}
              </li>
            ))}
          </ul>

          {/* ── RIGHT SECTION ── */}
          <div className="nb-right">
            {user && (
              <div className="nb-avatar-wrap" ref={dropdownRef}>

                {/* Avatar trigger */}
                <button
                  className={`nb-avatar ${open ? "nb-avatar--open" : ""}`}
                  onClick={() => setOpen(o => !o)}
                  aria-haspopup="true"
                  aria-expanded={open}
                  aria-label="Open user menu"
                >
                  <span className="nb-avatar__letter">{avatarLetter}</span>
                  <span className={`nb-avatar__chevron ${open ? "nb-avatar__chevron--up" : ""}`}>
                    <ChevronIcon />
                  </span>
                </button>

                {/* Dropdown */}
                <div
                  className={`nb-dropdown ${open ? "nb-dropdown--open" : ""}`}
                  role="menu"
                  aria-hidden={!open}
                >
                  <div className="nb-dropdown__header">
                    <div className="nb-dropdown__avatar" aria-hidden="true">{avatarLetter}</div>
                    <div>
                      <p className="nb-dropdown__name">{user.name}</p>
                      <span className={`nb-badge ${user.role === "admin" ? "nb-badge--admin" : "nb-badge--user"}`}>
                        {user.role === "admin" ? "Admin" : "Member"}
                      </span>
                    </div>
                  </div>

                  <div className="nb-dropdown__divider" role="separator" />

                  <button
                    className="nb-dropdown__item"
                    onClick={() => { navigate("/profile"); setOpen(false); }}
                    role="menuitem"
                  >
                    <span className="nb-dropdown__item-icon"><UserIcon /></span>
                    Profile
                  </button>

                  {user.role !== "admin" && (
                    <button
                      className="nb-dropdown__item"
                      onClick={() => { navigate("/orders"); setOpen(false); }}
                      role="menuitem"
                    >
                      <span className="nb-dropdown__item-icon"><OrderIcon /></span>
                      My Orders
                    </button>
                  )}

                  {user.role === "admin" && (
                    <button
                      className="nb-dropdown__item nb-dropdown__item--admin"
                      onClick={() => { navigate("/admin/dashboard"); setOpen(false); }}
                      role="menuitem"
                    >
                      <span className="nb-dropdown__item-icon"><AdminIcon /></span>
                      Admin Panel
                    </button>
                  )}

                  <div className="nb-dropdown__divider" role="separator" />

                  <button
                    className="nb-dropdown__item nb-dropdown__item--logout"
                    onClick={handleLogout}
                    role="menuitem"
                  >
                    <span className="nb-dropdown__item-icon"><LogoutIcon /></span>
                    Logout
                  </button>
                </div>
              </div>
            )}

            {/* ── HAMBURGER ── */}
            <button
              ref={hamburgerRef}
              className="nb-hamburger"
              onClick={() => setMobileOpen(o => !o)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              aria-controls="nb-drawer"
            >
              <span className={`nb-hamburger__icon ${mobileOpen ? "nb-hamburger__icon--open" : ""}`}>
                <span /><span /><span />
              </span>
            </button>
          </div>

        </nav>
      </header>

      {/* ── MOBILE DRAWER ── */}
      <div
        id="nb-drawer"
        className={`nb-drawer ${mobileOpen ? "nb-drawer--open" : ""}`}
        aria-hidden={!mobileOpen}
        role="dialog"
        aria-label="Navigation menu"
      >
        <div className="nb-drawer__inner">

          {/* User info */}
          {user && (
            <div className="nb-drawer__user">
              <div className="nb-drawer__avatar" aria-hidden="true">{avatarLetter}</div>
              <div>
                <p className="nb-drawer__name">{user.name}</p>
                <span className={`nb-badge ${user.role === "admin" ? "nb-badge--admin" : "nb-badge--user"}`}>
                  {user.role === "admin" ? "Admin" : "Member"}
                </span>
              </div>
            </div>
          )}

          {/* Nav links */}
          <ul className="nb-drawer__links" role="list">
            {navLinks.map(({ label, path, icon, isAdmin, badge }, i) => (
              <li key={path} style={{ "--i": i }}>
                <button
                  className={`nb-drawer__link
                    ${isActive(path)  ? "nb-drawer__link--active" : ""}
                    ${isAdmin         ? "nb-drawer__link--admin"  : ""}
                  `}
                  onClick={() => navigate(path)}
                  aria-current={isActive(path) ? "page" : undefined}
                >
                  <span className="nb-drawer__link-icon">{icon}</span>
                  {label}
                  {badge > 0 && (
                    <span className="nb-badge-dot nb-badge-dot--sm" aria-label={`${badge} items`}>
                      {badge > 9 ? "9+" : badge}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>

          <div className="nb-drawer__divider" role="separator" />

          <button
            className="nb-drawer__link"
            onClick={() => navigate("/profile")}
          >
            <span className="nb-drawer__link-icon"><UserIcon /></span>
            Profile
          </button>

          <button
            className="nb-drawer__link nb-drawer__link--logout"
            onClick={handleLogout}
          >
            <span className="nb-drawer__link-icon"><LogoutIcon /></span>
            Logout
          </button>
        </div>
      </div>

      {/* Backdrop */}
      {mobileOpen && (
        <div
          className="nb-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}
    </>
  );
}

export default Navbar;