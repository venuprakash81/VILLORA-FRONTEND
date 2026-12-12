
import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Package, Search, Plus, Edit, Trash2, ArrowLeft,
  RefreshCw, X, Save, Boxes, Store
} from "lucide-react";
import "./OwnerProducts.css";

const API = "https://villora-backend.onrender.com/api";
const SERVER = "https://villora-backend.onrender.com";

function OwnerProducts() {
  const navigate = useNavigate();

  const [owner, setOwner] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [editingProduct, setEditingProduct] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadProducts = useCallback(async (ownerId) => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API}/products/owner/${ownerId}`
      );

      if (!response.ok) {
        throw new Error(`Unable to load products (${response.status})`);
      }

      const data = await response.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const savedOwner =
      localStorage.getItem("ownerInfo") ||
      sessionStorage.getItem("ownerInfo");

    if (!savedOwner) {
      navigate("/owner-login");
      return;
    }

    try {
      const ownerData = JSON.parse(savedOwner);
      setOwner(ownerData);

      const ownerId = ownerData.ownerId ?? ownerData.id;

      if (!ownerId) {
        setError("Owner ID not found. Please login again.");
        setLoading(false);
        return;
      }

      loadProducts(ownerId);
    } catch {
      setError("Unable to read owner details.");
      setLoading(false);
    }
  }, [navigate, loadProducts]);

  const ownerId = owner?.ownerId ?? owner?.id;

  const formatMoney = (amount) =>
    "₹" + Number(amount || 0).toLocaleString("en-IN");

  const getImageUrl = (path) => {
    if (!path) return null;
    return path.startsWith("http")
      ? path
      : `${SERVER}${path.startsWith("/") ? "" : "/"}${path}`;
  };

  const categories = [
    "All",
    ...new Set(products.map((p) => p.category).filter(Boolean))
  ];

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      (product.productName || "")
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  const openEdit = (product) => {
    setEditingProduct({
      ...product,
      price: product.price ?? "",
      stock: product.stock ?? "",
      description: product.description ?? "",
      category: product.category ?? "",
      productName: product.productName ?? "",
      unit: product.unit || "piece"
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditingProduct((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const updateProduct = async (e) => {
    e.preventDefault();

    if (!editingProduct) return;

    try {
      setSaving(true);

      const response = await fetch(
        `${API}/products/${editingProduct.id}/owner/${ownerId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            productName: editingProduct.productName,
            category: editingProduct.category,
            description: editingProduct.description,
            price: Number(editingProduct.price),
            stock: Number(editingProduct.stock),
            unit: editingProduct.unit
          })
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Unable to update product.");
      }

      setEditingProduct(null);
      await loadProducts(ownerId);
      alert("Product updated successfully!");
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (productId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${API}/products/${productId}/owner/${ownerId}`,
        {
          method: "DELETE"
        }
      );

      if (!response.ok) {
        throw new Error("Unable to delete product.");
      }

      setProducts((previous) =>
        previous.filter((product) => product.id !== productId)
      );

      alert("Product deleted successfully!");
    } catch (err) {
      alert(err.message);
    }
  };

  if (!owner && loading) {
    return <div className="products-loading">Loading owner details...</div>;
  }

  return (
    <div className="owner-products-page">

      <header className="products-header">
        <button onClick={() => navigate("/owner/dashboard")}>
          <ArrowLeft />
        </button>

        <div className="products-brand">
          <div className="products-logo">V</div>
          <div>
            <h2>Villora</h2>
            <span>My Products</span>
          </div>
        </div>

        <button
          className="add-new-product"
          onClick={() => navigate("/owner/add-product")}
        >
          <Plus size={18} /> Add Product
        </button>
      </header>

      <main className="products-main">

        <section className="products-welcome">
          <div>
            <span>SHOP INVENTORY</span>
            <h1>My Products</h1>
            <p>
              Manage products listed in {owner?.shopName || "your shop"}.
            </p>
          </div>
          <Store size={48} />
        </section>

        <section className="products-summary">
          <div>
            <Package />
            <div>
              <h2>{products.length}</h2>
              <p>Total Products</p>
            </div>
          </div>

          <div>
            <Boxes />
            <div>
              <h2>
                {products.reduce(
                  (total, p) => total + Number(p.stock || 0), 0
                )}
              </h2>
              <p>Total Stock</p>
            </div>
          </div>
        </section>

        <section className="products-toolbar">
          <div className="product-search">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search your products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <button
            className="refresh-products"
            onClick={() => loadProducts(ownerId)}
          >
            <RefreshCw size={17} />
          </button>
        </section>

        {error && (
          <div className="products-error">
            {error}
            <button onClick={() => loadProducts(ownerId)}>Retry</button>
          </div>
        )}

        {loading ? (
          <div className="products-loading">Loading products...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="no-products">
            <Package size={55} />
            <h2>No Products Found</h2>
            <p>Add your first product to your Villora shop.</p>
            <button onClick={() => navigate("/owner/add-product")}>
              <Plus size={18} /> Add Product
            </button>
          </div>
        ) : (
          <section className="products-grid">
            {filteredProducts.map((product) => {
              const imageUrl = getImageUrl(
                product.imageUrl || product.image
              );

              return (
                <article className="product-card" key={product.id}>

                  <div className="product-image">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={product.productName}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <Package size={50} />
                    )}
                  </div>

                  <div className="product-info">
                    <span className="product-category">
                      {product.category || "Other"}
                    </span>

                    <h3>{product.productName}</h3>

                    <p className="product-description">
                      {product.description || "No description available"}
                    </p>

                    <div className="product-price">
                      {formatMoney(product.price)}
                      <small> / {product.unit || "piece"}</small>
                    </div>

                    <div className="product-stock">
                      <Boxes size={16} />
                      Stock: {product.stock ?? 0}
                    </div>

                    <div className="product-actions">
                      <button
                        className="edit-product-button"
                        onClick={() => openEdit(product)}
                      >
                        <Edit size={16} /> Edit
                      </button>

                      <button
                        className="delete-product-button"
                        onClick={() => deleteProduct(product.id)}
                      >
                        <Trash2 size={16} /> Delete
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>

      {/* EDIT PRODUCT MODAL */}
      {editingProduct && (
        <div className="edit-modal-overlay">
          <div className="edit-product-modal">

            <div className="edit-modal-header">
              <div>
                <h2>Edit Product</h2>
                <p>Update your product details</p>
              </div>

              <button onClick={() => setEditingProduct(null)}>
                <X />
              </button>
            </div>

            <form onSubmit={updateProduct}>
              <label>Product Name</label>
              <input
                name="productName"
                value={editingProduct.productName}
                onChange={handleEditChange}
                required
              />

              <label>Category</label>
              <input
                name="category"
                value={editingProduct.category}
                onChange={handleEditChange}
                required
              />

              <label>Description</label>
              <textarea
                name="description"
                value={editingProduct.description}
                onChange={handleEditChange}
                rows="3"
              />

              <div className="edit-form-row">
                <div>
                  <label>Price (₹)</label>
                  <input
                    name="price"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={editingProduct.price}
                    onChange={handleEditChange}
                    required
                  />
                </div>

                <div>
                  <label>Stock</label>
                  <input
                    name="stock"
                    type="number"
                    min="0"
                    value={editingProduct.stock}
                    onChange={handleEditChange}
                    required
                  />
                </div>
              </div>

              <label>Unit</label>
              <select
                name="unit"
                value={editingProduct.unit}
                onChange={handleEditChange}
              >
                <option value="piece">Piece</option>
                <option value="kg">Kilogram</option>
                <option value="gram">Gram</option>
                <option value="litre">Litre</option>
                <option value="packet">Packet</option>
                <option value="dozen">Dozen</option>
              </select>

              <div className="edit-modal-actions">
                <button
                  type="button"
                  className="cancel-edit"
                  onClick={() => setEditingProduct(null)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-edit"
                  disabled={saving}
                >
                  <Save size={17} />
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default OwnerProducts;
