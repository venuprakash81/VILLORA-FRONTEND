
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  UserRound, Store, Phone, Mail, MapPin, CreditCard,
  Clock, CalendarDays, Pencil, Save, X, Loader2
} from "lucide-react";
import "./OwnerSettings.css";

const API = "https://villora-backend.onrender.com/api";
const SERVER = "https://villora-backend.onrender.com";

const getOwner = () => {
  const stored =
    localStorage.getItem("ownerInfo") ||
    sessionStorage.getItem("ownerInfo") ||
    localStorage.getItem("owner") ||
    sessionStorage.getItem("owner");

  try {
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

const OwnerShopSettings = () => {
  const [owner, setOwner] = useState(getOwner);
  const [form, setForm] = useState({});
  const [editing, setEditing] = useState(false);
  const [qrFile, setQrFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadOwnerDetails();
  }, []);

  const loadOwnerDetails = async () => {
    const currentOwner = getOwner();

    if (!currentOwner?.email) {
      setMessage("Owner login details not found. Please login again.");
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get(
        `${API}/owners/profile/email/${encodeURIComponent(currentOwner.email)}`
      );

      const details = response.data.owner || response.data;

      setOwner(details);
      setForm(details);

      localStorage.setItem("ownerInfo", JSON.stringify(details));
      localStorage.setItem("owner", JSON.stringify(details));
    } catch (error) {
      console.error(error);
      setMessage("Unable to load owner details.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleSave = async () => {
    if (!owner?.email) {
      setMessage("Owner email is missing.");
      return;
    }

    if (!form.upiId?.trim() && !qrFile && !form.paymentQr) {
      setMessage("Please provide either a UPI ID or a payment QR code.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const data = new FormData();

      data.append("ownerName", form.ownerName || "");
      data.append("shopName", form.shopName || "");
      data.append("shopAddress", form.shopAddress || "");
      data.append("mobile", form.mobile || "");
      data.append("email", form.email || "");
      data.append("upiId", form.upiId || "");
      data.append("openingTime", form.openingTime || "");
      data.append("closingTime", form.closingTime || "");
      data.append("openingDays", form.openingDays || "");
      data.append("shopOpen", String(Boolean(form.shopOpen)));

      if (qrFile) {
        data.append("paymentQr", qrFile);
      }

      const response = await axios.put(
        `${API}/owners/payment-settings/email/${encodeURIComponent(owner.email)}`,
        data
      );

      const updated = response.data.owner || response.data;

      setForm((previous) => ({ ...previous, ...updated }));
      setOwner((previous) => ({ ...previous, ...updated }));

      localStorage.setItem("ownerInfo", JSON.stringify({ ...owner, ...updated }));
      localStorage.setItem("owner", JSON.stringify({ ...owner, ...updated }));

      setEditing(false);
      setQrFile(null);
      setMessage("Owner settings updated successfully.");
    } catch (error) {
      console.error(error);
      setMessage(
        error.response?.data?.message || "Unable to update owner settings."
      );
    } finally {
      setSaving(false);
    }
  };

  const cancelEdit = () => {
    setForm(owner || {});
    setQrFile(null);
    setEditing(false);
    setMessage("");
  };

  const imageUrl = (path) => {
    if (!path) return "";
    return path.startsWith("http") ? path : `${SERVER}${path}`;
  };

  const Field = ({ label, name, icon: Icon, type = "text" }) => (
    <div className="owner-detail-field">
      <label>{label}</label>
      <div className="owner-field-value">
        {Icon && <Icon size={17} />}
        {editing ? (
          <input
            type={type}
            name={name}
            value={form[name] || ""}
            onChange={handleChange}
            placeholder={`Enter ${label.toLowerCase()}`}
          />
        ) : (
          <span>{form[name] || "Not provided"}</span>
        )}
      </div>
    </div>
  );

  if (loading) {
    return <div className="owner-settings-loading">
      <Loader2 className="owner-spin" /> Loading owner details...
    </div>;
  }

  return (
    <div className="owner-settings-page">

      <div className="owner-settings-header">
        <div>
          <h1>Owner Settings</h1>
          <p>View and manage your owner and shop information</p>
        </div>

        <div className="owner-header-actions">
          {!editing ? (
            <button className="owner-edit-btn" onClick={() => setEditing(true)}>
              <Pencil size={17} /> Edit Details
            </button>
          ) : (
            <>
              <button className="owner-cancel-btn" onClick={cancelEdit}>
                <X size={17} /> Cancel
              </button>
              <button
                className="owner-save-btn"
                onClick={handleSave}
                disabled={saving}
              >
                <Save size={17} />
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </>
          )}
        </div>
      </div>

      {message && <div className="owner-settings-message">{message}</div>}

      {/* PROFILE */}
      <section className="owner-settings-card">
        <div className="owner-category-heading">
          <UserRound />
          <div>
            <h2>Owner Profile</h2>
            <p>Personal information</p>
          </div>
        </div>

        <div className="owner-profile-content">
          {owner?.profileImage && (
            <img
              className="owner-profile-photo"
              src={imageUrl(owner.profileImage)}
              alt="Owner profile"
            />
          )}

          <div className="owner-details-grid">
            <Field label="Owner Name" name="ownerName" icon={UserRound} />
            <Field label="Owner Email" name="email" icon={Mail} />
            <Field label="Mobile Number" name="mobile" icon={Phone} />
          </div>
        </div>
      </section>

      {/* SHOP */}
      <section className="owner-settings-card">
        <div className="owner-category-heading">
          <Store />
          <div>
            <h2>Shop Information</h2>
            <p>Your registered shop details</p>
          </div>
        </div>

        <div className="owner-details-grid">
          <Field label="Shop Name" name="shopName" icon={Store} />
          <Field label="Shop Address" name="shopAddress" icon={MapPin} />
          <Field label="Latitude" name="latitude" />
          <Field label="Longitude" name="longitude" />
        </div>
      </section>

      {/* CONTACT */}
      <section className="owner-settings-card">
        <div className="owner-category-heading">
          <Phone />
          <div>
            <h2>Contact Information</h2>
            <p>Customer contact details</p>
          </div>
        </div>

        <div className="owner-details-grid">
          <Field label="Contact Mobile" name="mobile" icon={Phone} />
          <Field label="Contact Email" name="email" icon={Mail} />
        </div>
      </section>

      {/* PAYMENT */}
      <section className="owner-settings-card">
        <div className="owner-category-heading">
          <CreditCard />
          <div>
            <h2>Payment Details</h2>
            <p>UPI and customer payment QR information</p>
          </div>
        </div>

        <div className="owner-details-grid">
          <Field label="UPI ID" name="upiId" icon={CreditCard} />
        </div>

        <div className="owner-qr-section">
          <label>Payment QR Code</label>

          {editing && (
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setQrFile(e.target.files?.[0] || null)}
            />
          )}

          {(qrFile || form.paymentQr) ? (
            <img
              className="owner-payment-qr"
              src={
                qrFile
                  ? URL.createObjectURL(qrFile)
                  : imageUrl(form.paymentQr)
              }
              alt="Payment QR"
            />
          ) : (
            <p>No payment QR uploaded</p>
          )}
        </div>
      </section>

      {/* SHOP TIMINGS */}
      <section className="owner-settings-card">
        <div className="owner-category-heading">
          <Clock />
          <div>
            <h2>Shop Opening Settings</h2>
            <p>Shop timings and availability</p>
          </div>
        </div>

        <div className="owner-details-grid">
          <Field
            label="Opening Time"
            name="openingTime"
            icon={Clock}
            type="time"
          />
          <Field
            label="Closing Time"
            name="closingTime"
            icon={Clock}
            type="time"
          />
          <Field
            label="Opening Days"
            name="openingDays"
            icon={CalendarDays}
          />
        </div>

        <div className="owner-shop-status">
          <div>
            <strong>Shop Availability</strong>
            <p>Allow customers to view and order from your shop</p>
          </div>

          {editing ? (
            <label className="owner-toggle">
              <input
                type="checkbox"
                name="shopOpen"
                checked={Boolean(form.shopOpen)}
                onChange={handleChange}
              />
              <span></span>
            </label>
          ) : (
            <span className={`owner-status ${form.shopOpen ? "open" : "closed"}`}>
              {form.shopOpen ? "OPEN" : "CLOSED"}
            </span>
          )}
        </div>
      </section>

    </div>
  );
};

export default OwnerShopSettings;
