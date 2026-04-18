import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./ProfilePage.css";

/* ── Icons ── */
const UserIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
  </svg>
);
const MailIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
  </svg>
);
const ShieldIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);
const EditIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);
const SaveIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);
const LogoutIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);
const OrderIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="15" y2="17"/>
  </svg>
);
const CartIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
    <path d="M1 1h4l2.68 13.39a2 2 0 001.99 1.61h9.72a2 2 0 001.98-1.61L23 6H6"/>
  </svg>
);
const CameraIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/>
  </svg>
);
const ChevronIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <polyline points="9 18 15 12 9 6"/>
  </svg>
);

/* ── Toast ── */
function Toast({ toasts }) {
  return (
    <div className="pp-toast-stack">
      {toasts.map((t) => (
        <div key={t.id} className={`pp-toast pp-toast--${t.type}`}>
          <span>{t.type === "success" ? "✅" : t.type === "error" ? "❌" : "ℹ️"}</span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Main Component ── */
function ProfilePage() {
  const navigate    = useNavigate();
  const storedUser  = JSON.parse(localStorage.getItem("user"));

  const [user,         setUser]         = useState(storedUser);
  const [editMode,     setEditMode]     = useState(false);
  const [editName,     setEditName]     = useState(storedUser?.name || "");
  const [toasts,       setToasts]       = useState([]);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const toastId = useRef(0);

  const pushToast = (message, type = "success") => {
    const id = ++toastId.current;
    setToasts(p => [...p, { id, message, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3000);
  };

  /* ── original logic preserved ── */
  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const handleSave = () => {
    if (!editName.trim()) { pushToast("Name cannot be empty", "error"); return; }
    const updated = { ...user, name: editName };
    localStorage.setItem("user", JSON.stringify(updated));
    setUser(updated);
    setEditMode(false);
    pushToast("Profile updated successfully!", "success");
  };

  const handleCancelEdit = () => {
    setEditName(user.name);
    setEditMode(false);
  };

  const avatarLetter = user?.name?.charAt(0).toUpperCase() ?? "U";
  const isAdmin      = user?.role === "admin";

  return (
    <div className="pp-page">
      <Toast toasts={toasts} />

      {/* Background blobs */}
      <div className="pp-blob pp-blob--1" />
      <div className="pp-blob pp-blob--2" />

      <div className="pp-inner">

        {/* 
            PROFILE CARD
         */}
        <div className="pp-card">

          {/* ── Avatar section ── */}
          <div className="pp-avatar-section">
            <div className="pp-avatar-wrap">
              <div className="pp-avatar">{avatarLetter}</div>
              <button className="pp-avatar-cam" aria-label="Change photo">
                <CameraIcon />
              </button>
            </div>
            <div className="pp-avatar-info">
              <h1 className="pp-name">{user?.name}</h1>
              <p className="pp-email">{user?.email}</p>
              <span className={`pp-role-badge ${isAdmin ? "pp-role-badge--admin" : "pp-role-badge--user"}`}>
                <ShieldIcon />
                {isAdmin ? "Administrator" : "Member"}
              </span>
            </div>
          </div>

          {/* ── Profile fields ── */}
          <div className="pp-fields">

            {/* Name */}
            <div className="pp-field">
              <div className="pp-field__label">
                <span className="pp-field__icon"><UserIcon /></span>
                <span>Full Name</span>
              </div>
              {editMode ? (
                <div className="pp-input-wrap">
                  <input
                    className="pp-input"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    autoFocus
                    placeholder="Enter your name"
                  />
                </div>
              ) : (
                <p className="pp-field__value">{user?.name}</p>
              )}
            </div>

            {/* Email */}
            <div className="pp-field">
              <div className="pp-field__label">
                <span className="pp-field__icon"><MailIcon /></span>
                <span>Email Address</span>
              </div>
              <p className="pp-field__value pp-field__value--muted">{user?.email}</p>
              <span className="pp-field__readonly">Read-only</span>
            </div>

            {/* Role */}
            <div className="pp-field">
              <div className="pp-field__label">
                <span className="pp-field__icon"><ShieldIcon /></span>
                <span>Account Role</span>
              </div>
              <span className={`pp-role-pill ${isAdmin ? "pp-role-pill--admin" : "pp-role-pill--user"}`}>
                {user?.role}
              </span>
            </div>

          </div>

          {/* ── Action buttons ── */}
          <div className="pp-actions">
            {editMode ? (
              <>
                <button className="pp-btn pp-btn--save" onClick={handleSave}>
                  <SaveIcon /> Save Changes
                </button>
                <button className="pp-btn pp-btn--cancel" onClick={handleCancelEdit}>
                  Cancel
                </button>
              </>
            ) : (
              <button className="pp-btn pp-btn--edit" onClick={() => { setEditMode(true); setEditName(user.name); }}>
                <EditIcon /> Edit Profile
              </button>
            )}
          </div>

        </div>

        {/* ════════════════════════
            QUICK ACTIONS CARD
        ════════════════════════ */}
        <div className="pp-actions-card">
          <h3 className="pp-actions-card__title">Quick Actions</h3>

          <button className="pp-action-row" onClick={() => navigate("/orders")}>
            <span className="pp-action-row__icon pp-action-row__icon--orange">
              <OrderIcon />
            </span>
            <div className="pp-action-row__text">
              <span className="pp-action-row__label">My Orders</span>
              <span className="pp-action-row__sub">View your order history</span>
            </div>
            <span className="pp-action-row__chevron"><ChevronIcon /></span>
          </button>

          {!isAdmin && (
            <button className="pp-action-row" onClick={() => navigate("/cart")}>
              <span className="pp-action-row__icon pp-action-row__icon--brand">
                <CartIcon />
              </span>
              <div className="pp-action-row__text">
                <span className="pp-action-row__label">My Cart</span>
                <span className="pp-action-row__sub">Review items before checkout</span>
              </div>
              <span className="pp-action-row__chevron"><ChevronIcon /></span>
            </button>
          )}
        </div>

        {/* ════════════════════════
            LOGOUT
        ════════════════════════ */}
        {!showLogoutConfirm ? (
          <button className="pp-logout-btn" onClick={() => setShowLogoutConfirm(true)}>
            <LogoutIcon /> Sign Out
          </button>
        ) : (
          <div className="pp-logout-confirm">
            <p>Are you sure you want to sign out?</p>
            <div className="pp-logout-confirm__btns">
              <button className="pp-btn pp-btn--danger" onClick={handleLogout}>
                Yes, Sign Out
              </button>
              <button className="pp-btn pp-btn--cancel" onClick={() => setShowLogoutConfirm(false)}>
                Cancel
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default ProfilePage;