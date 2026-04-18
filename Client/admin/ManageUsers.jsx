import { useEffect, useState } from "react";
import { getAllUsers, deleteUser } from "../services/userService";
import "./ManageUsers.css";

// ── Toast Component ──
function Toast({ toasts }) {
  return (
    <div className="mu-toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`mu-toast mu-toast-${t.type}`}>
          <span className="mu-toast-icon">
            {t.type === "success" && (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            )}
            {t.type === "error" && (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            )}
            {t.type === "confirm" && (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            )}
          </span>
          <span className="mu-toast-msg">{t.message}</span>
        </div>
      ))}
    </div>
  );
}

// ── Confirm Dialog Component ──
function ConfirmDialog({ visible, onConfirm, onCancel }) {
  if (!visible) return null;
  return (
    <div className="mu-overlay">
      <div className="mu-confirm-dialog">
        <div className="mu-confirm-icon">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14H6L5 6" />
            <path d="M10 11v6M14 11v6" />
            <path d="M9 6V4h6v2" />
          </svg>
        </div>
        <h3 className="mu-confirm-title">Delete User?</h3>
        <p className="mu-confirm-sub">This action cannot be undone. The user will be permanently removed.</p>
        <div className="mu-confirm-actions">
          <button className="mu-confirm-cancel" onClick={onCancel}>Cancel</button>
          <button className="mu-confirm-delete" onClick={onConfirm}>Yes, Delete</button>
        </div>
      </div>
    </div>
  );
}

// ── Skeleton Row ──
function SkeletonRow() {
  return (
    <tr className="mu-skeleton-row">
      <td>
        <div className="mu-user">
          <div className="mu-avatar mu-skeleton-avatar shimmer" />
          <div className="mu-skeleton-text shimmer" style={{ width: "120px" }} />
        </div>
      </td>
      <td><div className="mu-skeleton-text shimmer" style={{ width: "160px" }} /></td>
      <td><div className="mu-skeleton-badge shimmer" /></td>
      <td><div className="mu-skeleton-badge shimmer" /></td>
      <td><div className="mu-skeleton-btn shimmer" /></td>
    </tr>
  );
}

// ── Main Component ──
function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState({ visible: false, userId: null });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await getAllUsers();
      setUsers(res.data.users);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  // ── Toast Helper ──
  const showToast = (message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  // ── Delete Flow ──
  const handleDeleteClick = (id) => {
    setConfirmState({ visible: true, userId: id });
  };

  const handleConfirmDelete = async () => {
    const id = confirmState.userId;
    setConfirmState({ visible: false, userId: null });
    try {
      await deleteUser(id);
      setUsers(users.filter((u) => u._id !== id));
      showToast("User deleted successfully.", "success");
    } catch (error) {
      console.log(error);
      showToast("Failed to delete user. Please try again.", "error");
    }
  };

  const handleCancelDelete = () => {
    setConfirmState({ visible: false, userId: null });
  };

  return (
    <div className="mu-page">

      {/* ── Toast Notifications ── */}
      <Toast toasts={toasts} />

      {/* ── Confirm Dialog ── */}
      <ConfirmDialog
        visible={confirmState.visible}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />

      {/* ── Header ── */}
      <div className="mu-header">
        <div className="mu-header-left">
          <h2 className="mu-title">Manage Users</h2>
          <p className="mu-subtitle">View and manage all registered users</p>
        </div>
        <div className="mu-total-badge">
          <span className="mu-total-dot" />
          <span className="mu-total-count">{users.length}</span>
          <span className="mu-total-label">Total Users</span>
        </div>
      </div>

      {/* ── Skeleton Loading ── */}
      {loading && (
        <div className="mu-card">
          <div className="mu-table-wrapper">
            <table className="mu-table">
              <thead className="mu-thead">
                <tr>
                  <th>User</th><th>Email</th><th>Role</th><th>Status</th><th>Action</th>
                </tr>
              </thead>
              <tbody>
                {[...Array(5)].map((_, i) => <SkeletonRow key={i} />)}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Empty State ── */}
      {!loading && users.length === 0 && (
        <div className="mu-empty">
          <div className="mu-empty-icon">
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <h3 className="mu-empty-title">No users found</h3>
          <p className="mu-empty-sub">Users will appear here once they register.</p>
        </div>
      )}

      {/* ── Table ── */}
      {!loading && users.length > 0 && (
        <div className="mu-card mu-fade-in">
          <div className="mu-table-wrapper">
            <table className="mu-table">
              <thead className="mu-thead">
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user, index) => (
                  <tr
                    key={user._id}
                    className="mu-row"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <td>
                      <div className="mu-user">
                        <div className="mu-avatar">
                          {user.name?.charAt(0).toUpperCase()}
                        </div>
                        <span className="mu-name">{user.name}</span>
                      </div>
                    </td>

                    <td className="mu-email">{user.email}</td>

                    <td>
                      <span className={`mu-badge ${user.role === "admin" ? "mu-admin" : "mu-user-role"}`}>
                        {user.role === "admin" ? "⬡ Admin" : "◎ User"}
                      </span>
                    </td>

                    <td>
                      <span className="mu-status">
                        <span className="mu-status-dot" />
                        Active
                      </span>
                    </td>

                    <td>
                      <button
                        onClick={() => handleDeleteClick(user._id)}
                        className="mu-delete-btn"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6l-1 14H6L5 6" />
                          <path d="M10 11v6M14 11v6" />
                          <path d="M9 6V4h6v2" />
                        </svg>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageUsers;