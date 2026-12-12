
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";

import {
  Search,
  RefreshCw,
  Package,
  Store,
  UserRound,
  Mail,
  Eye,
  X,
  ShoppingBag,
  Filter,
  
  Trash2,
  AlertTriangle,
  TrendingUp
} from "lucide-react";

import "./AllProducts.css";

const API = "https://villora-backend.onrender.com/api/products/all";
const SERVER = "https://villora-backend.onrender.com";

export default function AllProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [emailFilter, setEmailFilter] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API, {
        headers: { Accept: "application/json" },
        timeout: 15000
      });

      if (!Array.isArray(response.data)) {
        throw new Error("Invalid products response from backend");
      }

      setProducts(response.data);
    } catch (err) {
      console.error("PRODUCT API ERROR:", err);
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load products"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Convert relative image paths into full URLs.
  const getImage = (imageUrl) => {
    if (!imageUrl) return null;

    if (
      imageUrl.startsWith("http://") ||
      imageUrl.startsWith("https://")
    ) {
      return imageUrl;
    }

    return `${SERVER}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
  };

  // Format prices in Indian currency.
  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2
    });
  };

  // Calculate product price after adding 10%.
  const getIncreasedPrice = (price) => {
    return Number((Number(price || 0) * 1.10).toFixed(2));
  };

  // Delete product.
  const deleteProduct = async (product) => {
    if (!product?.id) {
      alert("Product ID is missing. Unable to delete.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${product.productName || "this product"}"?\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(product.id);

      await axios.delete(
        `${SERVER}/api/products/${product.id}`,
        {
          headers: { Accept: "application/json" },
          timeout: 15000
        }
      );

      setProducts((previous) =>
        previous.filter(
          (item) => String(item.id) !== String(product.id)
        )
      );

      setSelectedProduct((previous) =>
        previous &&
        String(previous.id) === String(product.id)
          ? null
          : previous
      );

      alert("Product deleted successfully!");
    } catch (err) {
      console.error("DELETE PRODUCT ERROR:", err);

      alert(
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unable to delete product. Please try again."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Search and filter products.
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const keyword = search.toLowerCase().trim();

      const matchesSearch =
        !keyword ||
        String(product.productName || "")
          .toLowerCase()
          .includes(keyword) ||
        String(product.category || "")
          .toLowerCase()
          .includes(keyword) ||
        String(product.ownerName || "")
          .toLowerCase()
          .includes(keyword) ||
        String(product.ownerEmail || "")
          .toLowerCase()
          .includes(keyword) ||
        String(product.shopName || "")
          .toLowerCase()
          .includes(keyword);

      const matchesEmail =
        !emailFilter ||
        String(product.ownerEmail || "").toLowerCase() ===
          emailFilter.toLowerCase();

      return matchesSearch && matchesEmail;
    });
  }, [products, search, emailFilter]);

  // Unique owner emails.
  const ownerEmails = useMemo(() => {
    return [
      ...new Set(
        products
          .map((product) => product.ownerEmail)
          .filter(Boolean)
      )
    ];
  }, [products]);

  // Email owner.
  const emailOwner = (email, productName) => {
    if (!email) {
      alert("Owner email is not available.");
      return;
    }

    const subject = encodeURIComponent(
      `Enquiry about ${productName || "your product"} - VILORA`
    );

    const body = encodeURIComponent(
      `Hello,\n\nI am interested in your product: ${productName || ""}.\n\nPlease share more details.\n\nThank you.`
    );

    window.location.href =
      `mailto:${email}?subject=${subject}&body=${body}`;
  };

  // Dashboard statistics.
  const totalProducts = products.length;

  const totalOwners = new Set(
    products.map((product) => product.ownerEmail).filter(Boolean)
  ).size;

  const totalStock = products.reduce(
    (sum, product) => sum + Number(product.stock || 0),
    0
  );

  const totalIncreasedValue = products.reduce(
    (sum, product) =>
      sum + getIncreasedPrice(product.price),
    0
  );

  return (
    <div className="all-products-page">

      {/* HEADER */}

      <div className="all-products-header">
        <div>
          <div className="all-products-heading">
            <div className="all-products-heading-icon">
              <ShoppingBag size={23} />
            </div>

            <div>
              <h1>All Products</h1>
              <p>
                Manage products, owners, stock and increased prices.
              </p>
            </div>
          </div>
        </div>

        <button
          className="refresh-products-btn"
          onClick={fetchProducts}
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={loading ? "loading-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* STATISTICS */}

      <div className="all-products-stats">

        <div className="product-stat-card">
          <div className="product-stat-icon purple">
            <Package size={22} />
          </div>

          <div>
            <span>Total Products</span>
            <h2>{totalProducts}</h2>
          </div>
        </div>

        <div className="product-stat-card">
          <div className="product-stat-icon blue">
            <Store size={22} />
          </div>

          <div>
            <span>Total Owners</span>
            <h2>{totalOwners}</h2>
          </div>
        </div>

        <div className="product-stat-card">
          <div className="product-stat-icon orange">
            <ShoppingBag size={22} />
          </div>

          <div>
            <span>Total Stock</span>
            <h2>{totalStock}</h2>
          </div>
        </div>

        <div className="product-stat-card">
          <div className="product-stat-icon green">
            <TrendingUp size={22} />
          </div>

          <div>
            <span>Sum of Increased Prices</span>
            <h2>{formatPrice(totalIncreasedValue)}</h2>
          </div>
        </div>

      </div>

      {/* SEARCH AND FILTER */}

      <div className="all-products-toolbar">

        <div className="product-search-box">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search product, category, owner or shop..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {search && (
            <button onClick={() => setSearch("")}>
              <X size={16} />
            </button>
          )}
        </div>

        <div className="product-filter-box">
          <Filter size={17} />

          <select
            value={emailFilter}
            onChange={(e) => setEmailFilter(e.target.value)}
          >
            <option value="">All Owners</option>

            {ownerEmails.map((email) => (
              <option key={email} value={email}>
                {email}
              </option>
            ))}
          </select>
        </div>

        <div className="product-result-count">
          Showing <strong>{filteredProducts.length}</strong> products
        </div>

      </div>

      {/* ERROR */}

      {error && (
        <div className="products-error">
          <AlertTriangle size={18} />
          {error}
          <button onClick={fetchProducts}>Retry</button>
        </div>
      )}

      {/* PRODUCT TABLE */}

      <div className="all-products-table-container">

        {loading ? (
          <div className="products-loading">
            <RefreshCw size={25} className="loading-spin" />
            <p>Loading products...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="products-empty">
            <Package size={40} />
            <h3>No products found</h3>
            <p>Try changing your search or filter.</p>
          </div>
        ) : (
          <div className="products-table-scroll">

            <table className="all-products-table">

              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Original Price</th>
                  <th>Increased Price (+10%)</th>
                  <th>Stock</th>
                  <th>Shop</th>
                  <th>Owner</th>
                  <th>Owner Email</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => {

                  const increasedPrice =
                    getIncreasedPrice(product.price);

                  return (
                    <tr key={product.id}>

                      {/* PRODUCT */}

                      <td>
                        <div className="product-name-cell">

                          {product.imageUrl ? (
                            <img
                              src={getImage(product.imageUrl)}
                              alt={product.productName || "Product"}
                              className="product-table-image"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <div className="product-image-placeholder">
                              <Package size={20} />
                            </div>
                          )}

                          <div>
                            <strong>
                              {product.productName || "Unnamed Product"}
                            </strong>
                            <small>ID: {product.id}</small>
                          </div>

                        </div>
                      </td>

                      {/* CATEGORY */}

                      <td>
                        <span className="product-category-badge">
                          {product.category || "N/A"}
                        </span>
                      </td>

                      {/* ORIGINAL PRICE */}

                      <td>
                        <span className="original-price">
                          {formatPrice(product.price)}
                        </span>
                      </td>

                      {/* INCREASED PRICE */}

                      <td>
                        <div className="increased-price-cell">
                          <strong>
                            {formatPrice(increasedPrice)}
                          </strong>

                          <span>+10%</span>
                        </div>
                      </td>

                      {/* STOCK */}

                      <td>
                        <span
                          className={
                            Number(product.stock || 0) > 0
                              ? "stock-available"
                              : "stock-unavailable"
                          }
                        >
                          {product.stock ?? 0}
                        </span>
                      </td>

                      {/* SHOP */}

                      <td>
                        <div className="product-shop-cell">
                          <Store size={15} />
                          {product.shopName || "N/A"}
                        </div>
                      </td>

                      {/* OWNER */}

                      <td>
                        <div className="product-owner-cell">
                          <UserRound size={15} />
                          {product.ownerName || "N/A"}
                        </div>
                      </td>

                      {/* EMAIL */}

                      <td>
                        <span className="product-email">
                          {product.ownerEmail || "N/A"}
                        </span>
                      </td>

                      {/* ACTIONS */}

                      <td>
                        <div className="product-action-buttons">

                          <button
                            className="view-product-btn"
                            onClick={() => setSelectedProduct(product)}
                            title="View product details"
                          >
                            <Eye size={15} />
                            View
                          </button>

                          <button
                            className="delete-product-btn"
                            onClick={() => deleteProduct(product)}
                            disabled={deletingId === product.id}
                            title="Delete product"
                          >
                            <Trash2 size={15} />
                            {deletingId === product.id
                              ? "Deleting..."
                              : "Delete"}
                          </button>

                        </div>
                      </td>

                    </tr>
                  );
                })}
              </tbody>

            </table>

          </div>
        )}

      </div>

      {/* PRODUCT DETAILS MODAL */}

      {selectedProduct && (
        <div
          className="product-modal-overlay"
          onClick={() => setSelectedProduct(null)}
        >

          <div
            className="product-details-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="product-modal-header">

              <div>
                <h2>Product Details</h2>
                <p>Complete product information</p>
              </div>

              <button
                className="product-modal-close"
                onClick={() => setSelectedProduct(null)}
              >
                <X size={20} />
              </button>

            </div>

            <div className="product-modal-content">

              {selectedProduct.imageUrl && (
                <img
                  src={getImage(selectedProduct.imageUrl)}
                  alt={selectedProduct.productName || "Product"}
                  className="product-modal-image"
                />
              )}

              <div className="product-detail-item">
                <span>Product Name</span>
                <strong>
                  {selectedProduct.productName || "N/A"}
                </strong>
              </div>

              <div className="product-detail-item">
                <span>Product ID</span>
                <strong>{selectedProduct.id}</strong>
              </div>

              <div className="product-detail-item">
                <span>Category</span>
                <strong>
                  {selectedProduct.category || "N/A"}
                </strong>
              </div>

              <div className="product-detail-item">
                <span>Original Price</span>
                <strong>
                  {formatPrice(selectedProduct.price)}
                </strong>
              </div>

              <div className="product-detail-item increased-detail">
                <span>Increased Price (+10%)</span>
                <strong>
                  {formatPrice(
                    getIncreasedPrice(selectedProduct.price)
                  )}
                </strong>
              </div>

              <div className="product-detail-item">
                <span>Stock</span>
                <strong>
                  {selectedProduct.stock ?? 0}
                </strong>
              </div>

              <div className="product-detail-item">
                <span>Shop Name</span>
                <strong>
                  {selectedProduct.shopName || "N/A"}
                </strong>
              </div>

              <div className="product-detail-item">
                <span>Owner Name</span>
                <strong>
                  {selectedProduct.ownerName || "N/A"}
                </strong>
              </div>

              <div className="product-detail-item">
                <span>Owner Email</span>
                <strong>
                  {selectedProduct.ownerEmail || "N/A"}
                </strong>
              </div>

              <div className="product-detail-item">
                <span>Price Increase</span>
                <strong className="green-detail">
                  {formatPrice(
                    getIncreasedPrice(selectedProduct.price) -
                    Number(selectedProduct.price || 0)
                  )}
                </strong>
              </div>

              <div className="modal-contact-buttons">

                <button
                  className="modal-email-btn"
                  onClick={() =>
                    emailOwner(
                      selectedProduct.ownerEmail,
                      selectedProduct.productName
                    )
                  }
                >
                  <Mail size={17} />
                  Email Owner
                </button>

                <button
                  className="modal-delete-product-btn"
                  onClick={() => deleteProduct(selectedProduct)}
                  disabled={deletingId === selectedProduct.id}
                >
                  <Trash2 size={17} />
                  {deletingId === selectedProduct.id
                    ? "Deleting..."
                    : "Delete Product"}
                </button>

              </div>

              <div className="delete-warning">
                <AlertTriangle size={17} />
                Deleting a product is permanent. Make sure you want to
                remove this product before confirming.
              </div>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}
