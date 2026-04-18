import { useEffect, useState, useRef } from "react";
import {
  getCategories,
  addCategory,
  deleteCategory,
} from "../services/categoryService";
import "./ManageCategories.css";

/* ── Icons ── */
const FolderIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/>
  </svg>
);
const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);
const TrashIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
  </svg>
);
const SearchIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);
const EmptyIcon = () => (
  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/>
    <line x1="12" y1="11" x2="12" y2="17"/><line x1="9" y1="14" x2="15" y2="14"/>
  </svg>
);
const XIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);
const AlertIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <triangle points="10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
);

/* ── Toast ── */
function Toast({ toasts }) {
  return (
    <div className="mc-toast-stack">
      {toasts.map((t) => (
        <div key={t.id} className={`mc-toast mc-toast--${t.type}`}>
          <span>{t.type === "success" ? "✅" : "❌"}</span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Confirm Modal ── */
function ConfirmModal({ onConfirm, onCancel, name }) {
  return (
    <div className="mc-modal-overlay" onClick={onCancel}>
      <div className="mc-modal" onClick={(e) => e.stopPropagation()}>
        <div className="mc-modal__icon">
          <TrashIcon />
        </div>
        <h3 className="mc-modal__title">Delete Category?</h3>
        <p className="mc-modal__desc">
          Are you sure you want to delete <strong>"{name}"</strong>? This action cannot be undone.
        </p>
        <div className="mc-modal__actions">
          <button className="mc-modal__cancel" onClick={onCancel}>Cancel</button>
          <button className="mc-modal__confirm" onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}

/* ── Skeleton Card ── */
function SkeletonCard() {
  return (
    <div className="mc-skeleton">
      <div className="mc-skeleton__icon" />
      <div className="mc-skeleton__line mc-skeleton__line--long" />
      <div className="mc-skeleton__line mc-skeleton__line--short" />
    </div>
  );
}

/* ── Main Component ── */
function ManageCategories() {
  const [categories,   setCategories]   = useState([]);
  const [name,         setName]         = useState("");
  const [search,       setSearch]       = useState("");
  const [loading,      setLoading]      = useState(false);
  const [fetching,     setFetching]     = useState(true);
  const [nameError,    setNameError]    = useState("");
  const [toasts,       setToasts]       = useState([]);
  const [confirmState, setConfirmState] = useState(null); // { id, name }
  const toastId = useRef(0);
  const inputRef = useRef();

  useEffect(() => { fetchCategories(); }, []);

  const pushToast = (message, type = "success") => {
    const id = ++toastId.current;
    setToasts((p) => [...p, { id, message, type }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 3500);
  };

  const fetchCategories = async () => {
    setFetching(true);
    try {
      const res = await getCategories();
      setCategories(res.data.categories || []);
    } catch (err) {
      console.error("Error fetching categories:", err);
      setCategories([]);
      pushToast("Failed to load categories.", "error");
    } finally {
      setFetching(false);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setNameError("Category name cannot be empty.");
      inputRef.current?.focus();
      return;
    }
    setNameError("");
    setLoading(true);
    try {
      await addCategory({ name: name.trim() });
      setName("");
      pushToast(`"${name.trim()}" added successfully!`, "success");
      fetchCategories();
    } catch (err) {
      pushToast("Error adding category.", "error");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const requestDelete = (id, catName) => {
    setConfirmState({ id, name: catName });
  };

  const handleDeleteConfirmed = async () => {
    const { id, name: catName } = confirmState;
    setConfirmState(null);
    try {
      await deleteCategory(id);
      pushToast(`"${catName}" deleted.`, "success");
      fetchCategories();
    } catch (err) {
      pushToast("Error deleting category.", "error");
      console.error(err);
    }
  };

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mc-page">
      <Toast toasts={toasts} />

      {confirmState && (
        <ConfirmModal
          name={confirmState.name}
          onConfirm={handleDeleteConfirmed}
          onCancel={() => setConfirmState(null)}
        />
      )}

      <div className="mc-container">

        {/* ── Header ── */}
        <div className="mc-header">
          <div className="mc-header__left">
            <div className="mc-header__icon">
              <FolderIcon />
            </div>
            <div>
              <h1 className="mc-title">Manage Categories</h1>
              <p className="mc-subtitle">Organise your food menu into categories</p>
            </div>
          </div>
          <div className="mc-badge">
            {categories.length} {categories.length === 1 ? "Category" : "Categories"}
          </div>
        </div>

        {/* ── Toolbar: Form + Search ── */}
        <div className="mc-toolbar">

          {/* Add form */}
          <form className="mc-form" onSubmit={handleAdd} noValidate>
            <div className={`mc-input-wrap ${nameError ? "mc-input-wrap--error" : ""}`}>
              <span className="mc-input-icon"><PlusIcon /></span>
              <input
                ref={inputRef}
                type="text"
                className="mc-input"
                placeholder="New category name…"
                value={name}
                onChange={(e) => { setName(e.target.value); if (nameError) setNameError(""); }}
                disabled={loading}
                autoComplete="off"
              />
            </div>
            {nameError && <span className="mc-error-msg">{nameError}</span>}
            <button type="submit" className="mc-add-btn" disabled={loading}>
              {loading ? <span className="mc-spinner" /> : <PlusIcon />}
              <span>{loading ? "Adding…" : "Add Category"}</span>
            </button>
          </form>

          {/* Search */}
          <div className="mc-search-wrap">
            <span className="mc-search-icon"><SearchIcon /></span>
            <input
              type="text"
              className="mc-search"
              placeholder="Search categories…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button className="mc-search-clear" onClick={() => setSearch("")} aria-label="Clear search">
                <XIcon />
              </button>
            )}
          </div>
        </div>

        {/* ── Grid ── */}
        <div className="mc-grid">
          {fetching ? (
            Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
          ) : filtered.length === 0 ? (
            <div className="mc-empty">
              <div className="mc-empty__icon"><EmptyIcon /></div>
              <p className="mc-empty__title">
                {search ? "No results found" : "No categories yet"}
              </p>
              <p className="mc-empty__desc">
                {search
                  ? `No categories match "${search}"`
                  : "Add your first category using the form above"}
              </p>
            </div>
          ) : (
            filtered.map((cat, i) => (
              <div
                className="mc-card"
                key={cat._id}
                style={{ "--delay": `${i * 0.04}s` }}
              >
                <div className="mc-card__icon">
                  <FolderIcon />
                </div>
                <div className="mc-card__body">
                  <h3 className="mc-card__name">{cat.name}</h3>
                  <span className="mc-card__id">ID: {cat._id?.slice(-6)}</span>
                </div>
                <button
                  className="mc-delete-btn"
                  onClick={() => requestDelete(cat._id, cat.name)}
                  aria-label={`Delete ${cat.name}`}
                  title="Delete category"
                >
                  <TrashIcon />
                </button>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
}

export default ManageCategories;