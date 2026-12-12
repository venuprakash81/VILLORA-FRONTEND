
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Package, Upload, IndianRupee, Tag, Boxes,
  FileText, ArrowLeft, Store, Mail
} from "lucide-react";
import "./AddProduct.css";

const API = "https://villora-backend.onrender.com/api";

function AddProduct() {
  const navigate = useNavigate();

  const [owner, setOwner] = useState(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState("");

  const [form, setForm] = useState({
    productName: "",
    category: "",
    description: "",
    price: "",
    stock: "",
    unit: "piece"
  });

  const [image, setImage] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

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

      if (!ownerData.ownerId && !ownerData.id) {
        setError("Owner ID missing. Please login again.");
        return;
      }

      if (!ownerData.email) {
        setError("Owner email missing. Please login again.");
        return;
      }

      setOwner(ownerData);
    } catch {
      setError("Unable to read owner information.");
    }
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleImage = (e) => {
    const selected = e.target.files?.[0];

    if (!selected) return;

    if (!selected.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }

    setImage(selected);
    setPreview(URL.createObjectURL(selected));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!owner) {
      setError("Owner details not available.");
      return;
    }

    if (!form.productName.trim() || !form.category ||
        !form.price || !form.stock) {
      setError("Please fill in all required fields.");
      return;
    }

    if (Number(form.price) <= 0 || Number(form.stock) < 0) {
      setError("Enter a valid price and stock quantity.");
      return;
    }

    const ownerId = owner.ownerId ?? owner.id;

    const formData = new FormData();

    const productData = {
      productName: form.productName.trim(),
      category: form.category,
      description: form.description.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
      unit: form.unit,
      ownerId: Number(ownerId),
      ownerEmail: owner.email,
      shopName: owner.shopName || ""
    };

    formData.append(
      "product",
      new Blob([JSON.stringify(productData)], {
        type: "application/json"
      })
    );

    if (image) {
      formData.append("image", image);
    }

    try {
      setLoading(true);

      const response = await fetch(`${API}/products/add`, {
        method: "POST",
        body: formData
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || "Unable to add product.");
      }

      setMessage("Product added successfully!");

      setForm({
        productName: "",
        category: "",
        description: "",
        price: "",
        stock: "",
        unit: "piece"
      });

      setImage(null);
      setPreview("");

      setTimeout(() => {
        navigate("/owner/products");
      }, 1200);

    } catch (err) {
      console.error("Add product error:", err);
      setError(err.message || "Server connection failed.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  if (!owner && !error) {
    return <div className="add-loading">Loading owner details...</div>;
  }

  return (
    <div className="add-product-page">

      <header className="add-product-header">
        <button onClick={() => navigate("/owner/dashboard")}>
          <ArrowLeft />
        </button>
        <div>
          <h2>Villora</h2>
          <span>Add New Product</span>
        </div>
        <Package size={27} />
      </header>

      <main className="add-product-container">

        <div className="add-product-title">
          <div className="add-title-icon">
            <Package size={28} />
          </div>
          <div>
            <h1>Add New Product</h1>
            <p>Add products to your Villora shop.</p>
          </div>
        </div>

        {owner && (
          <div className="product-owner-info">
            <div><Store size={20} /></div>
            <section>
              <strong>{owner.shopName || "My Shop"}</strong>
              <p><Mail size={14} /> {owner.email}</p>
              <small>Product will be saved under your account.</small>
            </section>
          </div>
        )}

        {error && <div className="add-error">{error}</div>}
        {message && <div className="add-success">{message}</div>}

        <form onSubmit={handleSubmit} className="add-product-form">

          <div className="form-group">
            <label>Product Name *</label>
            <div className="add-input">
              <Package size={18} />
              <input
                type="text"
                name="productName"
                placeholder="Enter product name"
                value={form.productName}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Category *</label>
            <div className="add-input">
              <Tag size={18} />
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                required
              >
                <option value="">Select category</option>
                <option value="Grocery">Grocery</option>
                <option value="Vegetables">Vegetables</option>
                <option value="Fruits">Fruits</option>
                <option value="Dairy">Dairy</option>
                <option value="Bakery">Bakery</option>
                <option value="Electronics">Electronics</option>
                <option value="Clothing">Clothing</option>
                <option value="Household">Household</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>
            <div className="add-input textarea-input">
              <FileText size={18} />
              <textarea
                name="description"
                placeholder="Describe your product"
                value={form.description}
                onChange={handleChange}
                rows="4"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Price (₹) *</label>
              <div className="add-input">
                <IndianRupee size={18} />
                <input
                  type="number"
                  name="price"
                  placeholder="Price"
                  min="0.01"
                  step="0.01"
                  value={form.price}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Stock Quantity *</label>
              <div className="add-input">
                <Boxes size={18} />
                <input
                  type="number"
                  name="stock"
                  placeholder="Quantity"
                  min="0"
                  value={form.stock}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label>Product Unit</label>
            <select
              className="unit-select"
              name="unit"
              value={form.unit}
              onChange={handleChange}
            >
              <option value="piece">Piece</option>
              <option value="kg">Kilogram</option>
              <option value="gram">Gram</option>
              <option value="litre">Litre</option>
              <option value="packet">Packet</option>
              <option value="dozen">Dozen</option>
            </select>
          </div>

          <div className="form-group">
            <label>Product Image</label>

            <label className="product-image-upload">
              {preview ? (
                <img src={preview} alt="Product preview" />
              ) : (
                <>
                  <Upload size={35} />
                  <strong>Upload Product Image</strong>
                  <span>Choose an image from your device</span>
                </>
              )}

              <input
                type="file"
                accept="image/*"
                onChange={handleImage}
                hidden
              />
            </label>
          </div>

          <button
            type="submit"
            className="add-product-submit"
            disabled={loading || !owner}
          >
            {loading ? "Saving Product..." : "Add Product to My Shop"}
          </button>

        </form>
      </main>
    </div>
  );
}

export default AddProduct;
