
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Boxes,
  Package,
  Search,
  RefreshCw,
  Plus,
  Minus,
  Edit3,
  AlertTriangle,
  X,
  Filter,
  ArrowUpDown,
  PackageX,
  Warehouse
} from "lucide-react";
import "./OwnerInventory.css";

const API = "https://villora-backend.onrender.com/api";
const LOW_STOCK_LIMIT = 5;

const getStock = (product) => Math.max(0, Number(product.stock ?? 0));
const getStockStatus = (product) => {
  const stock = getStock(product);
  if (stock === 0) return "Out of Stock";
  if (stock <= LOW_STOCK_LIMIT) return "Low Stock";
  return "In Stock";
};

function OwnerInventory() {
  const navigate = useNavigate();

  const [owner, setOwner] = useState({});
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("name");

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [stockValue, setStockValue] = useState("");
  const [adjustment, setAdjustment] = useState("set");
  const [modalError, setModalError] = useState("");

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
      loadProducts(parsed.ownerId || parsed.id);
    } catch {
      setError("Unable to read owner login information.");
      setLoading(false);
    }
  }, [navigate]);

  const loadProducts = async (ownerId) => {
    if (!ownerId) {
      setError("Owner ID is missing. Please log in again.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API}/products/owner/${ownerId}`
      );

      if (!response.ok) {
        throw new Error(
          `Unable to load products. Server returned ${response.status}.`
        );
      }

      const data = await response.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load inventory.");
    } finally {
      setLoading(false);
    }
  };

  const categories = useMemo(() => {
    const unique = [...new Set(
      products.map((p) => p.category).filter(Boolean)
    )];
    return ["All", ...unique];
  }, [products]);

  const summary = useMemo(() => {
    const totalUnits = products.reduce(
      (sum, product) => sum + getStock(product), 0
    );

    const lowStockCount = products.filter(
      (product) => getStock(product) > 0 &&
        getStock(product) <= LOW_STOCK_LIMIT
    ).length;

    const outOfStockCount = products.filter(
      (product) => getStock(product) === 0
    ).length;

    return {
      totalProducts: products.length,
      totalUnits,
      lowStockCount,
      outOfStockCount
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (search.trim()) {
      const term = search.toLowerCase();
      result = result.filter((product) =>
        String(product.productName || "").toLowerCase().includes(term) ||
        String(product.category || "").toLowerCase().includes(term)
      );
    }

    if (categoryFilter !== "All") {
      result = result.filter(
        (product) => product.category === categoryFilter
      );
    }

    if (statusFilter !== "All") {
      result = result.filter(
        (product) => getStockStatus(product) === statusFilter
      );
    }

    if (sortBy === "name") {
      result.sort((a, b) =>
        String(a.productName || "").localeCompare(
          String(b.productName || "")
        )
      );
    } else if (sortBy === "stock-low") {
      result.sort((a, b) => getStock(a) - getStock(b));
    } else if (sortBy === "stock-high") {
      result.sort((a, b) => getStock(b) - getStock(a));
    }

    return result;
  }, [products, search, categoryFilter, statusFilter, sortBy]);

  const openStockModal = (product, mode = "set") => {
    setSelectedProduct(product);
    setStockValue(String(getStock(product)));
    setAdjustment(mode);
    setModalError("");
  };

  const closeStockModal = () => {
    if (saving) return;
    setSelectedProduct(null);
    setStockValue("");
    setModalError("");
  };

  const saveStock = async (event) => {
    event.preventDefault();

    if (!selectedProduct) return;

    const enteredValue = Number(stockValue);

    if (
      stockValue.trim() === "" ||
      !Number.isInteger(enteredValue) ||
      enteredValue < 0
    ) {
      setModalError("Enter a valid whole number greater than or equal to 0.");
      return;
    }

    let newStock = enteredValue;

    if (adjustment === "increase") {
      newStock = getStock(selectedProduct) + enteredValue;
    } else if (adjustment === "decrease") {
      newStock = getStock(selectedProduct) - enteredValue;

      if (newStock < 0) {
        setModalError("Stock cannot be less than zero.");
        return;
      }
    }

    const ownerId = owner.ownerId || owner.id;
    const productId = selectedProduct.id;

    if (!productId || !ownerId) {
      setModalError("Product ID or owner ID is missing.");
      return;
    }

    const updatedProduct = {
      productName: selectedProduct.productName,
      category: selectedProduct.category,
      description: selectedProduct.description || "",
      price: selectedProduct.price,
      stock: newStock,
      unit: selectedProduct.unit || "piece"
    };

    setSaving(true);
    setModalError("");

    try {
      const response = await fetch(
        `${API}/products/${productId}/owner/${ownerId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(updatedProduct)
        }
      );

      if (!response.ok) {
        const message = await response.text();
        throw new Error(
          message || `Stock update failed (${response.status}).`
        );
      }

      setProducts((current) =>
        current.map((product) =>
          product.id === productId
            ? { ...product, stock: newStock }
            : product
        )
      );

      setSelectedProduct(null);
      setStockValue("");
    } catch (err) {
      setModalError(
        err.message || "Could not update stock. Check your backend endpoint."
      );
    } finally {
      setSaving(false);
    }
  };

  const getImageUrl = (product) => {
    const image = product.imageUrl || product.image;

    if (!image) return "";

    return image.startsWith("http")
      ? image
      : `http://localhost:8081${image.startsWith("/") ? "" : "/"}${image}`;
  };

  const getStatusClass = (product) => {
    const status = getStockStatus(product);

    if (status === "In Stock") return "inventory-status-good";
    if (status === "Low Stock") return "inventory-status-low";
    return "inventory-status-out";
  };

  return (
    <div className="villora-inventory">
      <header className="inventory-header">
        <div className="inventory-header-left">
          <div className="inventory-title-icon">
            <Boxes size={25} />
          </div>
          <div>
            <h1>Inventory / Stock</h1>
            <p>Manage your shop products and available quantities</p>
          </div>
        </div>

        <button
          className="inventory-refresh"
          onClick={() => loadProducts(owner.ownerId || owner.id)}
          disabled={loading}
        >
          <RefreshCw size={17} className={loading ? "inventory-spin" : ""} />
          Refresh
        </button>
      </header>

      <section className="inventory-welcome">
        <div>
          <span>INVENTORY MANAGEMENT</span>
          <h2>{owner.shopName || "My Shop"} Inventory</h2>
          <p>Keep track of your available products and avoid running out of stock.</p>
        </div>
        <div className="inventory-welcome-icon">
          <Warehouse size={65} strokeWidth={1.4} />
        </div>
      </section>

      {error && (
        <div className="inventory-error">
          <AlertTriangle size={19} />
          <span>{error}</span>
          <button onClick={() => loadProducts(owner.ownerId || owner.id)}>
            Retry
          </button>
        </div>
      )}

      <section className="inventory-summary">
        <div className="inventory-summary-card">
          <div className="inventory-summary-icon purple">
            <Package size={22} />
          </div>
          <div>
            <span>Total Products</span>
            <strong>{loading ? "..." : summary.totalProducts}</strong>
            <small>Products in your shop</small>
          </div>
        </div>

        <div className="inventory-summary-card">
          <div className="inventory-summary-icon green">
            <Boxes size={22} />
          </div>
          <div>
            <span>Available Stock</span>
            <strong>{loading ? "..." : summary.totalUnits}</strong>
            <small>Total available units</small>
          </div>
        </div>

        <div className="inventory-summary-card">
          <div className="inventory-summary-icon orange">
            <AlertTriangle size={22} />
          </div>
          <div>
            <span>Low Stock</span>
            <strong>{loading ? "..." : summary.lowStockCount}</strong>
            <small>Products needing restock</small>
          </div>
        </div>

        <div className="inventory-summary-card">
          <div className="inventory-summary-icon red">
            <PackageX size={22} />
          </div>
          <div>
            <span>Out of Stock</span>
            <strong>{loading ? "..." : summary.outOfStockCount}</strong>
            <small>Products unavailable</small>
          </div>
        </div>
      </section>

      <section className="inventory-products-section">
        <div className="inventory-section-heading">
          <div>
            <h2>Product Stock Details</h2>
            <p>View and update the available quantity of each product.</p>
          </div>
          <span className="inventory-product-count">
            {filteredProducts.length} Products
          </span>
        </div>

        <div className="inventory-filters">
          <div className="inventory-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search product name or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="inventory-filter-control">
            <Filter size={16} />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category === "All" ? "All Categories" : category}
                </option>
              ))}
            </select>
          </div>

          <div className="inventory-filter-control">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Stock Status</option>
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>

          <div className="inventory-filter-control">
            <ArrowUpDown size={16} />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="name">Product Name</option>
              <option value="stock-low">Lowest Stock</option>
              <option value="stock-high">Highest Stock</option>
            </select>
          </div>
        </div>

        <div className="inventory-table-container">
          <table className="inventory-table">
            <thead>
              <tr>
                <th>PRODUCT</th>
                <th>CATEGORY</th>
                <th>PRICE</th>
                <th>AVAILABLE STOCK</th>
                <th>STOCK STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="inventory-empty">
                    Loading your inventory...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="6" className="inventory-empty">
                    <PackageX size={35} />
                    <strong>No products found</strong>
                    <span>Try changing your filters or add a product.</span>
                    <button onClick={() => navigate("/owner/add-product")}>
                      <Plus size={16} /> Add Product
                    </button>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => {
                  const imageUrl = getImageUrl(product);
                  const stock = getStock(product);

                  return (
                    <tr key={product.id}>
                      <td>
                        <div className="inventory-product-cell">
                          <div className="inventory-product-image">
                            {imageUrl ? (
                              <img
                                src={imageUrl}
                                alt={product.productName}
                                onError={(e) => {
                                  e.currentTarget.style.display = "none";
                                }}
                              />
                            ) : (
                              <Package size={25} />
                            )}
                          </div>
                          <div>
                            <strong>{product.productName}</strong>
                            <small>Product ID: {product.id}</small>
                          </div>
                        </div>
                      </td>

                      <td>{product.category || "Other"}</td>

                      <td className="inventory-price">
                        ₹{Number(product.price || 0).toLocaleString("en-IN")}
                        <small> / {product.unit || "piece"}</small>
                      </td>

                      <td>
                        <div className="inventory-stock-value">
                          <strong>{stock}</strong>
                          <span>{product.unit || "piece"}</span>
                        </div>
                      </td>

                      <td>
                        <span className={`inventory-status ${getStatusClass(product)}`}>
                          {getStockStatus(product)}
                        </span>
                      </td>

                      <td>
                        <div className="inventory-actions">
                          <button
                            className="stock-action decrease"
                            onClick={() => openStockModal(product, "decrease")}
                            title="Decrease stock"
                            disabled={stock === 0}
                          >
                            <Minus size={16} />
                          </button>

                          <button
                            className="stock-action increase"
                            onClick={() => openStockModal(product, "increase")}
                            title="Increase stock"
                          >
                            <Plus size={16} />
                          </button>

                          <button
                            className="stock-action edit"
                            onClick={() => openStockModal(product, "set")}
                            title="Edit stock"
                          >
                            <Edit3 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="inventory-mobile-list">
          {loading ? (
            <p className="inventory-mobile-empty">Loading inventory...</p>
          ) : filteredProducts.length === 0 ? (
            <p className="inventory-mobile-empty">No products found.</p>
          ) : (
            filteredProducts.map((product) => {
              const imageUrl = getImageUrl(product);
              const stock = getStock(product);

              return (
                <article className="inventory-mobile-card" key={product.id}>
                  <div className="inventory-mobile-product">
                    <div className="inventory-product-image">
                      {imageUrl ? (
                        <img src={imageUrl} alt={product.productName} />
                      ) : (
                        <Package size={25} />
                      )}
                    </div>
                    <div className="inventory-mobile-product-info">
                      <strong>{product.productName}</strong>
                      <span>{product.category || "Other"}</span>
                      <b>₹{Number(product.price || 0).toLocaleString("en-IN")}</b>
                    </div>
                  </div>

                  <div className="inventory-mobile-details">
                    <span>Available Stock</span>
                    <strong>{stock} {product.unit || "piece"}</strong>
                    <span className={`inventory-status ${getStatusClass(product)}`}>
                      {getStockStatus(product)}
                    </span>
                  </div>

                  <div className="inventory-mobile-actions">
                    <button
                      className="stock-action decrease"
                      onClick={() => openStockModal(product, "decrease")}
                      disabled={stock === 0}
                    >
                      <Minus size={16} /> Decrease
                    </button>
                    <button
                      className="stock-action increase"
                      onClick={() => openStockModal(product, "increase")}
                    >
                      <Plus size={16} /> Add Stock
                    </button>
                    <button
                      className="stock-action edit"
                      onClick={() => openStockModal(product, "set")}
                    >
                      <Edit3 size={16} /> Edit
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>

      <footer className="inventory-footer">
        © {new Date().getFullYear()} Villora · Inventory Management
      </footer>

      {selectedProduct && (
        <div className="inventory-modal-overlay" onClick={closeStockModal}>
          <div
            className="inventory-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="inventory-modal-header">
              <div>
                <h2>Update Stock</h2>
                <p>{selectedProduct.productName}</p>
              </div>
              <button onClick={closeStockModal} disabled={saving}>
                <X size={21} />
              </button>
            </div>

            <form onSubmit={saveStock}>
              <div className="inventory-current-stock">
                <span>Current Available Stock</span>
                <strong>
                  {getStock(selectedProduct)} {selectedProduct.unit || "piece"}
                </strong>
              </div>

              <label>Stock Update Type</label>
              <div className="stock-adjustment-options">
                <button
                  type="button"
                  className={adjustment === "set" ? "selected" : ""}
                  onClick={() => {
                    setAdjustment("set");
                    setStockValue(String(getStock(selectedProduct)));
                    setModalError("");
                  }}
                >
                  Set Quantity
                </button>
                <button
                  type="button"
                  className={adjustment === "increase" ? "selected" : ""}
                  onClick={() => {
                    setAdjustment("increase");
                    setStockValue("");
                    setModalError("");
                  }}
                >
                  Add Stock
                </button>
                <button
                  type="button"
                  className={adjustment === "decrease" ? "selected" : ""}
                  onClick={() => {
                    setAdjustment("decrease");
                    setStockValue("");
                    setModalError("");
                  }}
                >
                  Remove Stock
                </button>
              </div>

              <label htmlFor="inventoryStockValue">
                {adjustment === "set"
                  ? "New total stock"
                  : adjustment === "increase"
                    ? "Quantity to add"
                    : "Quantity to remove"}
              </label>

              <input
                id="inventoryStockValue"
                type="number"
                min="0"
                step="1"
                value={stockValue}
                onChange={(e) => setStockValue(e.target.value)}
                placeholder="Enter quantity"
                required
              />

              {modalError && (
                <div className="inventory-modal-error">
                  <AlertTriangle size={16} />
                  {modalError}
                </div>
              )}

              <div className="inventory-modal-actions">
                <button
                  type="button"
                  className="inventory-cancel-button"
                  onClick={closeStockModal}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inventory-save-button"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Stock"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default OwnerInventory;
