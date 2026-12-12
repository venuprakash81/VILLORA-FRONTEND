
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Tags,
  Search,
  Plus,
  Edit3,
  Trash2,
  X,
  RefreshCw,
  Package,
  FolderOpen,
  AlertTriangle,
  CheckCircle,
  Tag
} from "lucide-react";
import "./OwnerCategories.css";

const API = "https://villora-backend.onrender.com/api";

function OwnerCategories() {
  const navigate = useNavigate();

  const [owner, setOwner] = useState({});
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [categoryName, setCategoryName] = useState("");
  const [description, setDescription] = useState("");
  const [modalError, setModalError] = useState("");

  const [deleteCategory, setDeleteCategory] = useState(null);

  useEffect(() => {
    const savedOwner =
      localStorage.getItem("ownerInfo") ||
      sessionStorage.getItem("ownerInfo");

    if (!savedOwner) {
      navigate("/owner-login");
      return;
    }

    try {
      const parsed = JSON.parse(savedOwner);
      setOwner(parsed);
      loadData(parsed.ownerId || parsed.id);
    } catch {
      setError("Unable to read owner login information.");
      setLoading(false);
    }
  }, [navigate]);

  const loadData = async (ownerId) => {
    if (!ownerId) {
      setError("Owner ID is missing. Please log in again.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const [categoryResponse, productResponse] = await Promise.all([
        fetch(`${API}/categories/owner/${ownerId}`),
        fetch(`${API}/products/owner/${ownerId}`)
      ]);

      if (!categoryResponse.ok) {
        throw new Error(
          `Categories API returned ${categoryResponse.status}.`
        );
      }

      if (!productResponse.ok) {
        throw new Error(
          `Products API returned ${productResponse.status}.`
        );
      }

      const categoryData = await categoryResponse.json();
      const productData = await productResponse.json();

      setCategories(Array.isArray(categoryData) ? categoryData : []);
      setProducts(Array.isArray(productData) ? productData : []);
    } catch (err) {
      setError(
        err.message ||
        "Unable to load categories. Check your backend endpoints."
      );
    } finally {
      setLoading(false);
    }
  };

  const getProductCount = (name) =>
    products.filter(
      (product) =>
        String(product.category || "").toLowerCase() ===
        String(name || "").toLowerCase()
    ).length;

  const filteredCategories = useMemo(() => {
    const term = search.trim().toLowerCase();

    return categories.filter((category) =>
      String(category.categoryName || category.name || "")
        .toLowerCase()
        .includes(term)
    );
  }, [categories, search]);

  const openAddModal = () => {
    setEditingCategory(null);
    setCategoryName("");
    setDescription("");
    setModalError("");
    setModalOpen(true);
  };

  const openEditModal = (category) => {
    setEditingCategory(category);
    setCategoryName(category.categoryName || category.name || "");
    setDescription(category.description || "");
    setModalError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingCategory(null);
    setModalError("");
  };

  const saveCategory = async (event) => {
    event.preventDefault();

    const name = categoryName.trim();

    if (!name) {
      setModalError("Please enter a category name.");
      return;
    }

    const duplicate = categories.some((category) => {
      const currentId = category.id;
      const existingName = category.categoryName || category.name || "";

      return (
        existingName.toLowerCase() === name.toLowerCase() &&
        currentId !== editingCategory?.id
      );
    });

    if (duplicate) {
      setModalError("This category already exists.");
      return;
    }

    const ownerId = owner.ownerId || owner.id;

    const payload = {
      categoryName: name,
      description: description.trim(),
      ownerId
    };

    setSaving(true);
    setModalError("");
    setNotice("");

    try {
      const isEditing = Boolean(editingCategory);
      const url = isEditing
        ? `${API}/categories/${editingCategory.id}/owner/${ownerId}`
        : `${API}/categories/owner/${ownerId}`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(
          message || `Could not save category (${response.status}).`
        );
      }

      setModalOpen(false);
      setNotice(isEditing ? "Category updated successfully." : "Category added successfully.");
      await loadData(ownerId);
    } catch (err) {
      setModalError(err.message || "Unable to save category.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteCategory) return;

    const ownerId = owner.ownerId || owner.id;

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const response = await fetch(
        `${API}/categories/${deleteCategory.id}/owner/${ownerId}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        const message = await response.text();
        throw new Error(
          message || `Could not delete category (${response.status}).`
        );
      }

      setDeleteCategory(null);
      setNotice("Category deleted successfully.");
      await loadData(ownerId);
    } catch (err) {
      setError(err.message || "Unable to delete category.");
      setDeleteCategory(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="villora-categories">
      <header className="categories-header">
        <div className="categories-heading">
          <div className="categories-heading-icon">
            <Tags size={25} />
          </div>
          <div>
            <h1>Product Categories</h1>
            <p>Organize and manage your shop product categories</p>
          </div>
        </div>

        <div className="categories-header-actions">
          <button
            className="categories-refresh"
            onClick={() => loadData(owner.ownerId || owner.id)}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
          <button className="categories-add-button" onClick={openAddModal}>
            <Plus size={18} />
            Add Category
          </button>
        </div>
      </header>

      <section className="categories-banner">
        <div>
          <span>SHOP ORGANIZATION</span>
          <h2>Manage Your Categories</h2>
          <p>
            Group your products into categories to make your shop easier to browse.
          </p>
        </div>
        <div className="categories-banner-icon">
          <FolderOpen size={65} />
        </div>
      </section>

      {error && (
        <div className="categories-alert error">
          <AlertTriangle size={18} />
          <span>{error}</span>
          <button onClick={() => loadData(owner.ownerId || owner.id)}>
            Retry
          </button>
        </div>
      )}

      {notice && (
        <div className="categories-alert success">
          <CheckCircle size={18} />
          <span>{notice}</span>
          <button onClick={() => setNotice("")}>Dismiss</button>
        </div>
      )}

      <section className="categories-summary">
        <div className="categories-summary-card">
          <div className="categories-summary-icon purple">
            <Tags size={22} />
          </div>
          <div>
            <span>Total Categories</span>
            <strong>{loading ? "..." : categories.length}</strong>
          </div>
        </div>

        <div className="categories-summary-card">
          <div className="categories-summary-icon green">
            <Package size={22} />
          </div>
          <div>
            <span>Total Products</span>
            <strong>{loading ? "..." : products.length}</strong>
          </div>
        </div>

        <div className="categories-summary-card">
          <div className="categories-summary-icon orange">
            <FolderOpen size={22} />
          </div>
          <div>
            <span>Categories With Products</span>
            <strong>
              {loading
                ? "..."
                : categories.filter(
                    (category) =>
                      getProductCount(category.categoryName || category.name) > 0
                  ).length}
            </strong>
          </div>
        </div>
      </section>

      <section className="categories-content">
        <div className="categories-content-heading">
          <div>
            <h2>All Categories</h2>
            <p>Manage the categories available in your shop.</p>
          </div>
          <span>{filteredCategories.length} Categories</span>
        </div>

        <div className="categories-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="categories-empty">Loading categories...</div>
        ) : filteredCategories.length === 0 ? (
          <div className="categories-empty">
            <FolderOpen size={43} />
            <h3>No categories found</h3>
            <p>Add your first category to organize your products.</p>
            <button onClick={openAddModal}>
              <Plus size={17} /> Add Category
            </button>
          </div>
        ) : (
          <div className="categories-grid">
            {filteredCategories.map((category, index) => {
              const name = category.categoryName || category.name || "Category";
              const count = getProductCount(name);

              return (
                <article className="category-card" key={category.id || index}>
                  <div className="category-card-top">
                    <div className="category-card-icon">
                      <Tag size={25} />
                    </div>
                    <span className="category-card-count">
                      {count} {count === 1 ? "Product" : "Products"}
                    </span>
                  </div>

                  <h3>{name}</h3>
                  <p>
                    {category.description || "No category description added."}
                  </p>

                  <div className="category-card-footer">
                    <button
                      className="category-edit-button"
                      onClick={() => openEditModal(category)}
                    >
                      <Edit3 size={15} /> Edit
                    </button>
                    <button
                      className="category-delete-button"
                      onClick={() => setDeleteCategory(category)}
                    >
                      <Trash2 size={15} /> Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {modalOpen && (
        <div className="category-modal-overlay" onClick={closeModal}>
          <div
            className="category-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="category-modal-header">
              <div>
                <h2>{editingCategory ? "Edit Category" : "Add New Category"}</h2>
                <p>Enter the category information below.</p>
              </div>
              <button onClick={closeModal} disabled={saving}>
                <X size={21} />
              </button>
            </div>

            <form onSubmit={saveCategory}>
              <label htmlFor="categoryName">Category Name *</label>
              <input
                id="categoryName"
                type="text"
                placeholder="Example: Grocery"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                maxLength={80}
                required
              />

              <label htmlFor="categoryDescription">Description</label>
              <textarea
                id="categoryDescription"
                placeholder="Enter a short category description..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                maxLength={500}
              />

              {modalError && (
                <div className="category-modal-error">
                  <AlertTriangle size={16} />
                  {modalError}
                </div>
              )}

              <div className="category-modal-actions">
                <button
                  type="button"
                  className="category-cancel-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="category-save-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingCategory
                      ? "Update Category"
                      : "Save Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteCategory && (
        <div
          className="category-modal-overlay"
          onClick={() => !saving && setDeleteCategory(null)}
        >
          <div
            className="category-delete-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="delete-warning-icon">
              <AlertTriangle size={27} />
            </div>
            <h2>Delete Category?</h2>
            <p>
              Are you sure you want to delete{" "}
              <strong>
                {deleteCategory.categoryName || deleteCategory.name}
              </strong>
              ?
            </p>
            <p className="delete-note">
              Make sure no products are still using this category.
            </p>
            <div className="category-modal-actions">
              <button
                className="category-cancel-button"
                onClick={() => setDeleteCategory(null)}
                disabled={saving}
              >
                Cancel
              </button>
              <button
                className="category-confirm-delete"
                onClick={handleDelete}
                disabled={saving}
              >
                {saving ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="categories-footer">
        © {new Date().getFullYear()} Villora · Product Categories
      </footer>
    </div>
  );
}

export default OwnerCategories;
