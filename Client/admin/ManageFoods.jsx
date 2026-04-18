import { useEffect, useState, useMemo, useCallback } from "react";
import {
  getFoods, addFood, deleteFood, updateFood,
} from "../services/foodService";
import { getCategories } from "../services/categoryService";
import toast, { Toaster } from "react-hot-toast";
import "./ManageFoods.css";

/* ── Icons ── */
const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
);
const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
);
const TrashIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
);
const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
);
const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
);
const ImageIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
);
const FilterIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
);
const AlertIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
);
const EmptyIcon = () => (
  <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"><path d="M18 8h1a4 4 0 010 8h-1"/><path d="M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>
);

/* ════════════════════════════════════════
   SKELETON CARD
════════════════════════════════════════ */
function SkeletonCard() {
  return (
    <div className="mf-skeleton">
      <div className="mf-sk mf-sk--img shimmer" />
      <div className="mf-sk-body">
        <div className="mf-sk shimmer" style={{ width: "45%", height: 12, borderRadius: 6 }} />
        <div className="mf-sk shimmer" style={{ width: "75%", height: 16, borderRadius: 6, marginTop: 8 }} />
        <div className="mf-sk shimmer" style={{ width: "35%", height: 14, borderRadius: 6, marginTop: 6 }} />
        <div className="mf-sk-footer">
          <div className="mf-sk shimmer" style={{ flex: 1, height: 32, borderRadius: 8 }} />
          <div className="mf-sk shimmer" style={{ flex: 1, height: 32, borderRadius: 8 }} />
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════
   FOOD CARD
════════════════════════════════════════ */
function FoodCard({ food, onEdit, onDelete }) {
  const [imgErr, setImgErr] = useState(false);

  return (
    <div className="mf-food-card">
      <div className="mf-food-card__img-wrap">
        {!imgErr && food.image ? (
          <img
            src={food.image}
            alt={food.name}
            className="mf-food-card__img"
            onError={() => setImgErr(true)}
          />
        ) : (
          <div className="mf-food-card__img-fallback">
            <ImageIcon />
            <span>No Image</span>
          </div>
        )}
        {food.category?.name && (
          <span className="mf-food-card__cat">{food.category.name}</span>
        )}
      </div>

      <div className="mf-food-card__body">
        <h3 className="mf-food-card__name">{food.name}</h3>
        <p className="mf-food-card__price">₹{food.price}</p>

        <div className="mf-food-card__actions">
          <button className="mf-btn mf-btn--edit" onClick={() => onEdit(food)}>
            <EditIcon /> Edit
          </button>
          <button className="mf-btn mf-btn--delete" onClick={() => onDelete(food)}>
            <TrashIcon /> Delete
          </button>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════
   DELETE CONFIRM MODAL
════════════════════════════════════════ */
function DeleteModal({ food, onConfirm, onCancel }) {
  if (!food) return null;
  return (
    <div className="mf-overlay" onClick={onCancel}>
      <div className="mf-modal mf-modal--sm" onClick={(e) => e.stopPropagation()}>
        <div className="mf-delete-icon"><AlertIcon /></div>
        <h3 className="mf-modal__title">Delete Food?</h3>
        <p className="mf-modal__sub">
          Are you sure you want to delete <strong>{food.name}</strong>? This action cannot be undone.
        </p>
        <div className="mf-modal__footer">
          <button className="mf-btn mf-btn--danger-solid" onClick={onConfirm}>
            Yes, Delete
          </button>
          <button className="mf-btn mf-btn--secondary" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════
   FOOD FORM MODAL
════════════════════════════════════════ */
function FoodModal({ editFood, form, setForm, previewImg, setPreviewImg, categories, onSubmit, onClose }) {
  const isValid = form.name.trim() && form.price && form.category;

  return (
    <div className="mf-overlay" onClick={onClose}>
      <div className="mf-modal mf-modal--lg" onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div className="mf-modal__header">
          <div>
            <h3 className="mf-modal__title">{editFood ? "Edit Food" : "Add New Food"}</h3>
            <p className="mf-modal__sub">{editFood ? "Update the food details below" : "Fill in the details to add a new item"}</p>
          </div>
          <button className="mf-modal__close" onClick={onClose}><CloseIcon /></button>
        </div>

        {/* Image preview */}
        <div className="mf-preview-wrap">
          {previewImg ? (
            <img
              src={previewImg}
              alt="Preview"
              className="mf-preview-img"
              onError={() => setPreviewImg(null)}
            />
          ) : (
            <div className="mf-preview-empty">
              <ImageIcon />
              <span>Image preview will appear here</span>
            </div>
          )}
        </div>

        {/* Form */}
        <form onSubmit={onSubmit} className="mf-form">
          <div className="mf-form__grid">

            <div className="mf-form__field">
              <label className="mf-form__label">Food Name <span className="mf-required">*</span></label>
              <input
                className={`mf-input ${!form.name.trim() && form.name !== "" ? "mf-input--error" : ""}`}
                placeholder="e.g. Paneer Butter Masala"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="mf-form__field">
              <label className="mf-form__label">Price (₹) <span className="mf-required">*</span></label>
              <input
                type="number"
                className="mf-input"
                placeholder="e.g. 299"
                value={form.price}
                min="0"
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </div>

            <div className="mf-form__field mf-form__field--full">
              <label className="mf-form__label">Category <span className="mf-required">*</span></label>
              <select
                className="mf-input mf-select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option value="">— Select a category —</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div className="mf-form__field mf-form__field--full">
              <label className="mf-form__label">Image URL</label>
              <input
                className="mf-input"
                placeholder="https://example.com/image.jpg"
                value={form.image}
                onChange={(e) => {
                  setForm({ ...form, image: e.target.value });
                  setPreviewImg(e.target.value);
                }}
              />
            </div>

          </div>

          <div className="mf-modal__footer">
            <button
              type="submit"
              className="mf-btn mf-btn--primary"
              disabled={!isValid}
            >
              {editFood ? "Update Food" : "Add Food"}
            </button>
            <button type="button" className="mf-btn mf-btn--secondary" onClick={onClose}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════
   MAIN COMPONENT
════════════════════════════════════════ */
export default function ManageFoods() {
  const [foods,      setFoods]      = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [showModal,  setShowModal]  = useState(false);
  const [editFood,   setEditFood]   = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [previewImg, setPreviewImg] = useState(null);
  const [search,     setSearch]     = useState("");
  const [catFilter,  setCatFilter]  = useState("");

  const [form, setForm] = useState({ name: "", price: "", category: "", image: "" });

  useEffect(() => {
    fetchFoods();
    fetchCategories();
  }, []);

  /* ── API calls (all original logic preserved) ── */
  const fetchFoods = async () => {
    setLoading(true);
    try {
      const res = await getFoods();
      setFoods(res.data.foods);
    } catch {
      toast.error("Failed to fetch foods");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await getCategories();
      setCategories(res.data.categories);
    } catch {
      toast.error("Failed to fetch categories");
    }
  };

  const openModal = useCallback((food = null) => {
    if (food) {
      setEditFood(food);
      setForm({ name: food.name, price: food.price, category: food.category?._id, image: food.image });
      setPreviewImg(food.image);
    } else {
      setEditFood(null);
      setForm({ name: "", price: "", category: "", image: "" });
      setPreviewImg(null);
    }
    setShowModal(true);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editFood) await updateFood(editFood._id, form);
      else await addFood(form);
      toast.success(editFood ? "Food updated successfully!" : "Food added successfully!");
      setShowModal(false);
      fetchFoods();
    } catch {
      toast.error("Error saving food");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await deleteFood(deleteTarget._id);
      toast.success("Food deleted successfully!");
      setDeleteTarget(null);
      fetchFoods();
    } catch {
      toast.error("Error deleting food");
    }
  };

  /* ── useMemo filtering ── */
  const filteredFoods = useMemo(() => {
    let result = [...foods];
    if (catFilter) result = result.filter((f) => f.category?._id === catFilter);
    if (search.trim()) result = result.filter((f) => f.name.toLowerCase().includes(search.toLowerCase()));
    return result;
  }, [foods, search, catFilter]);

  return (
    <div className="mf-page">
      <Toaster
        position="top-right"
        toastOptions={{
          style: { fontFamily: "Plus Jakarta Sans, sans-serif", fontSize: "0.875rem", fontWeight: 600 },
          success: { iconTheme: { primary: "#16a34a", secondary: "#fff" } },
          error:   { iconTheme: { primary: "#dc2626",  secondary: "#fff" } },
        }}
      />

      <div className="mf-inner">

        {/* ── Page Header ── */}
        <header className="mf-header">
          <div>
            <h1 className="mf-header__title">
              <span className="mf-header__icon">🍽</span> Manage Foods
            </h1>
            <p className="mf-header__sub">{foods.length} items · {categories.length} categories</p>
          </div>
          <button className="mf-btn mf-btn--primary mf-btn--lg" onClick={() => openModal()}>
            <PlusIcon /> Add Food
          </button>
        </header>

        {/* ── Filters ── */}
        <div className="mf-filters">
          <div className="mf-search-wrap">
            <span className="mf-search-icon"><SearchIcon /></span>
            <input
              className="mf-search"
              type="text"
              placeholder="Search foods by name…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button className="mf-search-clear" onClick={() => setSearch("")}>
                <CloseIcon />
              </button>
            )}
          </div>

          <div className="mf-filter-wrap">
            <span className="mf-filter-icon"><FilterIcon /></span>
            <select
              className="mf-filter-select"
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>{cat.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* ── Results meta ── */}
        {!loading && (search || catFilter) && (
          <p className="mf-results-meta">
            Showing <strong>{filteredFoods.length}</strong> result{filteredFoods.length !== 1 ? "s" : ""}
            {search && <> for "<strong>{search}</strong>"</>}
            {catFilter && <> in <strong>{categories.find(c => c._id === catFilter)?.name}</strong></>}
          </p>
        )}

        {/* ── Grid ── */}
        {loading ? (
          <div className="mf-grid">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : filteredFoods.length === 0 ? (
          <div className="mf-empty">
            <div className="mf-empty__icon"><EmptyIcon /></div>
            <h3 className="mf-empty__title">
              {foods.length === 0 ? "No foods yet" : "No results found"}
            </h3>
            <p className="mf-empty__sub">
              {foods.length === 0
                ? "Add your first food item to get started"
                : `Try adjusting your search or filter`}
            </p>
            {foods.length === 0 && (
              <button className="mf-btn mf-btn--primary" onClick={() => openModal()}>
                <PlusIcon /> Add First Food
              </button>
            )}
          </div>
        ) : (
          <div className="mf-grid">
            {filteredFoods.map((food, i) => (
              <div key={food._id} style={{ animationDelay: `${i * 0.05}s` }} className="mf-card-wrap">
                <FoodCard
                  food={food}
                  onEdit={openModal}
                  onDelete={(f) => setDeleteTarget(f)}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Food Form Modal ── */}
      {showModal && (
        <FoodModal
          editFood={editFood}
          form={form}
          setForm={setForm}
          previewImg={previewImg}
          setPreviewImg={setPreviewImg}
          categories={categories}
          onSubmit={handleSubmit}
          onClose={() => setShowModal(false)}
        />
      )}

      {/* ── Delete Confirm Modal ── */}
      {deleteTarget && (
        <DeleteModal
          food={deleteTarget}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}