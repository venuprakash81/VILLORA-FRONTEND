
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import {
  User,
  Mail,
  Phone,
  MapPin,
  Camera,
  ArrowLeft,
  Edit,
  Save,
  X,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  RefreshCw,
  Navigation
} from "lucide-react";

import "./CustomerSettings.css";

const API = "https://villora-backend.onrender.com/api/customers";
const SERVER = "https://villora-backend.onrender.com";

function CustomerSettings() {
  const navigate = useNavigate();

  const [customer, setCustomer] = useState(null);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    latitude: "",
    longitude: ""
  });

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [locationLoading, setLocationLoading] = useState(false);

  // PASSWORD STATES
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);

  // LOAD PROFILE
  useEffect(() => {
    fetchCustomer();
  // Initial profile load only; manual refresh uses the same function.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // PHOTO URL
  const getPhotoUrl = (url) => {
    if (!url) return "";

    if (url.startsWith("http")) return url;

    return `${SERVER}${url.startsWith("/") ? "" : "/"}${url}`;
  };

  // FETCH CUSTOMER USING LOGIN EMAIL
  const fetchCustomer = async () => {
    try {
      setLoading(true);
      setError("");

      const savedCustomer = localStorage.getItem("customer");

      if (!savedCustomer) {
        throw new Error("Customer login information not found.");
      }

      const loggedCustomer = JSON.parse(savedCustomer);

      if (!loggedCustomer.email) {
        throw new Error("Customer email not found.");
      }

      const response = await axios.get(
        `${API}/by-email`,
        {
          params: {
            email: loggedCustomer.email.trim().toLowerCase()
          }
        }
      );

      const data = response.data;

      setCustomer(data);

      setForm({
        fullName: data.fullName || "",
        email: data.email || "",
        phone: data.phone || "",
        address: data.address || "",
        latitude: data.latitude ?? "",
        longitude: data.longitude ?? ""
      });

      setPreview(getPhotoUrl(data.photoUrl));

      localStorage.setItem(
        "customer",
        JSON.stringify(data)
      );

    } catch (err) {
      console.error("PROFILE ERROR:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load customer profile."
      );
    } finally {
      setLoading(false);
    }
  };

  // INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // PHOTO CHANGE
  const handlePhoto = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError("Photo must be smaller than 5 MB.");
      return;
    }

    setPhoto(file);
    setPreview(URL.createObjectURL(file));
    setError("");
  };

  // GET CURRENT LOCATION
  const handleCurrentLocation = () => {
    setError("");
    setMessage("");

    if (!navigator.geolocation) {
      setError("Your browser does not support location.");
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        setForm((prev) => ({
          ...prev,
          latitude: latitude.toFixed(6),
          longitude: longitude.toFixed(6)
        }));

        setLocationLoading(false);
        setMessage("Current location selected successfully!");
      },
      (err) => {
        console.error("LOCATION ERROR:", err);

        const errors = {
          1: "Location permission denied. Allow location access in your browser.",
          2: "Current location is unavailable.",
          3: "Location request timed out."
        };

        setError(
          errors[err.code] || "Unable to get current location."
        );

        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0
      }
    );
  };

  // RESET PASSWORD FIELDS
  const resetPasswordFields = () => {
    setPasswordForm({
      currentPassword: "",
      newPassword: "",
      confirmPassword: ""
    });

    setShowPasswords({
      current: false,
      new: false,
      confirm: false
    });

    setPasswordMessage("");
    setPasswordError("");
  };

  // CANCEL EDITING
  const handleCancel = () => {
    setForm({
      fullName: customer.fullName || "",
      email: customer.email || "",
      phone: customer.phone || "",
      address: customer.address || "",
      latitude: customer.latitude ?? "",
      longitude: customer.longitude ?? ""
    });

    setPreview(getPhotoUrl(customer.photoUrl));
    setPhoto(null);

    resetPasswordFields();

    setEditing(false);
    setError("");
    setMessage("");
  };

  // SAVE CUSTOMER PROFILE
  const handleSave = async (e) => {
    e.preventDefault();

    if (!customer?.id) {
      setError("Customer ID not found.");
      return;
    }

    if (
      form.latitude === "" ||
      form.longitude === "" ||
      !Number.isFinite(Number(form.latitude)) ||
      !Number.isFinite(Number(form.longitude)) ||
      Number(form.latitude) < -90 ||
      Number(form.latitude) > 90 ||
      Number(form.longitude) < -180 ||
      Number(form.longitude) > 180
    ) {
      setError("Please select or enter valid location coordinates.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const formData = new FormData();

      formData.append("fullName", form.fullName);
      formData.append("email", form.email);
      formData.append("phone", form.phone);
      formData.append("address", form.address);
      formData.append("latitude", form.latitude);
      formData.append("longitude", form.longitude);

      if (photo) {
        formData.append("photo", photo);
      }

      const response = await axios.put(
        `${API}/${customer.id}`,
        formData
      );

      const updatedCustomer = response.data;

      setCustomer(updatedCustomer);

      setForm({
        fullName: updatedCustomer.fullName || "",
        email: updatedCustomer.email || "",
        phone: updatedCustomer.phone || "",
        address: updatedCustomer.address || "",
        latitude: updatedCustomer.latitude ?? "",
        longitude: updatedCustomer.longitude ?? ""
      });

      setPreview(getPhotoUrl(updatedCustomer.photoUrl));

      localStorage.setItem(
        "customer",
        JSON.stringify(updatedCustomer)
      );

      setPhoto(null);
      setEditing(false);
      setMessage("Profile updated successfully!");

    } catch (err) {
      console.error("PROFILE UPDATE ERROR:", err);

      setError(
        err.response?.data?.message ||
        "Unable to update profile."
      );

    } finally {
      setSaving(false);
    }
  };

  // CHANGE PASSWORD
  const handlePasswordChange = async (e) => {
    e.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (!passwordForm.currentPassword) {
      setPasswordError("Enter your current password.");
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      setPasswordError(
        "New password must contain at least 8 characters."
      );
      return;
    }

    if (
      passwordForm.newPassword !==
      passwordForm.confirmPassword
    ) {
      setPasswordError(
        "New password and confirm password do not match."
      );
      return;
    }

    if (
      passwordForm.currentPassword ===
      passwordForm.newPassword
    ) {
      setPasswordError(
        "New password must be different from the current password."
      );
      return;
    }

    try {
      setPasswordSaving(true);

      await axios.put(
        `${API}/${customer.id}/change-password`,
        {
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword
        }
      );

      setPasswordMessage("Password changed successfully!");

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });

      setShowPasswords({
        current: false,
        new: false,
        confirm: false
      });

    } catch (err) {
      console.error("PASSWORD ERROR:", err);

      setPasswordError(
        err.response?.data?.message ||
        "Unable to change password."
      );

    } finally {
      setPasswordSaving(false);
    }
  };

  // PASSWORD FIELDS
  const passwordFields = [
    {
      label: "Current Password",
      name: "currentPassword",
      key: "current"
    },
    {
      label: "New Password",
      name: "newPassword",
      key: "new"
    },
    {
      label: "Confirm New Password",
      name: "confirmPassword",
      key: "confirm"
    }
  ];

  // MAP COORDINATES
  const mapLatitude = editing
    ? form.latitude
    : customer?.latitude;

  const mapLongitude = editing
    ? form.longitude
    : customer?.longitude;

  const hasCoordinates =
    mapLatitude !== "" &&
    mapLongitude !== "" &&
    mapLatitude != null &&
    mapLongitude != null &&
    Number.isFinite(Number(mapLatitude)) &&
    Number.isFinite(Number(mapLongitude)) &&
    Math.abs(Number(mapLatitude)) <= 90 &&
    Math.abs(Number(mapLongitude)) <= 180;

  const mapUrl = hasCoordinates
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${Number(mapLongitude) - 0.01}%2C${Number(mapLatitude) - 0.01}%2C${Number(mapLongitude) + 0.01}%2C${Number(mapLatitude) + 0.01}&layer=mapnik&marker=${mapLatitude}%2C${mapLongitude}`
    : "";

  // LOADING SCREEN
  if (loading) {
    return (
      <div className="customer-settings-loading">
        <RefreshCw className="settings-spin" size={30} />
        <h3>Loading your profile...</h3>
      </div>
    );
  }

  // PROFILE ERROR
  if (!customer) {
    return (
      <div className="customer-settings-loading">
        <User size={40} />
        <h2>Profile Not Available</h2>
        <p>{error}</p>
        <button onClick={fetchCustomer}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="customer-settings-page">

      {/* PAGE HEADER */}
      <div className="customer-settings-header">

        <button
          className="settings-back"
          onClick={() => navigate("/customer/dashboard")}
        >
          <ArrowLeft size={18} />
          Dashboard
        </button>

        <h1>My Account</h1>
        <p>Manage your VILORA customer profile.</p>

      </div>

      {/* MAIN CARD */}
      <div className="customer-details-card">

        {/* TOP HEADER */}
        <div className="customer-card-top">

          <div>
            <span className="customer-status">
              <ShieldCheck size={14} />
              CUSTOMER ACCOUNT
            </span>

            <h2>Personal Details</h2>
            <p>View and update your account information.</p>
          </div>

          {!editing ? (
            <button
              className="customer-edit-btn"
              onClick={() => {
                setEditing(true);
                setMessage("");
                setError("");
                resetPasswordFields();
              }}
            >
              <Edit size={17} />
              Edit Profile
            </button>
          ) : (
            <div className="customer-edit-actions">

              <button
                type="button"
                className="customer-cancel-btn"
                onClick={handleCancel}
              >
                <X size={17} />
                Cancel
              </button>

              <button
                type="submit"
                form="customer-settings-form"
                className="customer-save-btn"
                disabled={saving}
              >
                <Save size={17} />
                {saving ? "Saving..." : "Save"}
              </button>

            </div>
          )}

        </div>

        {message && (
          <div className="settings-success">
            {message}
          </div>
        )}

        {error && (
          <div className="settings-error">
            {error}
          </div>
        )}

        {/* CUSTOMER PROFILE FORM */}
        <form
          id="customer-settings-form"
          onSubmit={handleSave}
        >

          {/* PROFILE PHOTO */}
          <div className="customer-profile-section">

            <div className="customer-profile-photo">

              {preview ? (
                <img src={preview} alt="Customer profile" />
              ) : (
                <User size={45} />
              )}

              {editing && (
                <label htmlFor="customer-photo">
                  <Camera size={17} />
                </label>
              )}

              <input
                id="customer-photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                onChange={handlePhoto}
                disabled={!editing}
              />

            </div>

            <div className="customer-profile-info">
              <h3>{customer.fullName || "Customer"}</h3>
              <p>{customer.email}</p>
              <span>VILORA Customer</span>
            </div>

          </div>

          {/* PERSONAL DETAILS */}
          <div className="customer-section-heading">
            <User size={19} />
            <h3>Personal Information</h3>
          </div>

          <div className="customer-details-grid">

            <div className="customer-detail-item">
              <label>
                <User size={17} />
                Full Name
              </label>

              {editing ? (
                <input
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  required
                />
              ) : (
                <p>{customer.fullName || "Not provided"}</p>
              )}
            </div>

            <div className="customer-detail-item">
              <label>
                <Mail size={17} />
                Email Address
              </label>

              {editing ? (
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              ) : (
                <p>{customer.email || "Not provided"}</p>
              )}
            </div>

            <div className="customer-detail-item">
              <label>
                <Phone size={17} />
                Mobile Number
              </label>

              {editing ? (
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />
              ) : (
                <p>{customer.phone || "Not provided"}</p>
              )}
            </div>

            <div className="customer-detail-item full">
              <label>
                <MapPin size={17} />
                Complete Address
              </label>

              {editing ? (
                <textarea
                  name="address"
                  rows="3"
                  value={form.address}
                  onChange={handleChange}
                  required
                />
              ) : (
                <p>{customer.address || "Not provided"}</p>
              )}
            </div>

            <div className="customer-detail-item">
              <label>Latitude</label>

              {editing ? (
                <input
                  type="number"
                  step="any"
                  name="latitude"
                  value={form.latitude}
                  onChange={handleChange}
                />
              ) : (
                <p>{customer.latitude ?? "Not provided"}</p>
              )}
            </div>

            <div className="customer-detail-item">
              <label>Longitude</label>

              {editing ? (
                <input
                  type="number"
                  step="any"
                  name="longitude"
                  value={form.longitude}
                  onChange={handleChange}
                />
              ) : (
                <p>{customer.longitude ?? "Not provided"}</p>
              )}
            </div>

            {/* CURRENT LOCATION BUTTON */}
            {editing && (
              <div className="current-location-wrapper">

                <button
                  type="button"
                  className="current-location-btn"
                  onClick={handleCurrentLocation}
                  disabled={locationLoading}
                >
                  <Navigation size={18} />

                  {locationLoading
                    ? "Getting Current Location..."
                    : "Use Current Location"}
                </button>

                <p>
                  Allow browser location permission to automatically
                  fill your current coordinates.
                </p>

              </div>
            )}

          </div>

          {/* LOCATION MAP */}
          <div className="customer-map-section">

            <div className="map-heading">

              <div>
                <MapPin size={20} />
                <h3>My Location</h3>
              </div>

              {hasCoordinates && (
                <a
                  href={`https://www.openstreetmap.org/?mlat=${mapLatitude}&mlon=${mapLongitude}#map=16/${mapLatitude}/${mapLongitude}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open Map
                </a>
              )}

            </div>

            {hasCoordinates ? (
              <>
                <p>
                  {editing
                    ? "Preview of your selected delivery location"
                    : "Your saved delivery location"}
                </p>

                <iframe
                  title="Customer Location Map"
                  src={mapUrl}
                  loading="lazy"
                  allowFullScreen
                />
              </>
            ) : (
              <div className="map-empty">
                <MapPin size={32} />
                <p>
                  Location not available.
                  {editing
                    ? " Click Use Current Location to select your location."
                    : " Edit your profile to add your location."}
                </p>
              </div>
            )}

          </div>

          {/* ACCOUNT INFORMATION */}
          <div className="customer-account-info">

            <div className="customer-section-heading">
              <ShieldCheck size={19} />
              <h3>Account Information</h3>
            </div>

            <div className="account-info-grid">

              <div>
                <span>Customer ID</span>
                <strong>{customer.id}</strong>
              </div>

              <div>
                <span>Email Address</span>
                <strong>{customer.email}</strong>
              </div>

              <div>
                <span>Account Created</span>
                <strong>
                  {customer.createdAt
                    ? new Date(customer.createdAt).toLocaleDateString()
                    : "Not available"}
                </strong>
              </div>

            </div>

          </div>

        </form>

        {/* CHANGE PASSWORD - ONLY WHILE EDITING */}
        {editing && (
          <div className="customer-password-section">

            <div className="password-section-heading">

              <div className="password-icon">
                <Lock size={22} />
              </div>

              <div>
                <h3>Change Password</h3>
                <p>
                  Your current password is never displayed.
                  Enter a new password if you want to change it.
                </p>
              </div>

            </div>

            <form onSubmit={handlePasswordChange}>

              {passwordFields.map((field) => (
                <div
                  className="password-field"
                  key={field.name}
                >

                  <label>{field.label}</label>

                  <div className="password-input-wrapper">

                    <Lock size={17} />

                    <input
                      type={
                        showPasswords[field.key]
                          ? "text"
                          : "password"
                      }
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                      value={passwordForm[field.name]}
                      onChange={(e) =>
                        setPasswordForm((prev) => ({
                          ...prev,
                          [field.name]: e.target.value
                        }))
                      }
                      required
                      minLength={
                        field.name === "currentPassword"
                          ? undefined
                          : 8
                      }
                    />

                    <button
                      type="button"
                      className="password-eye"
                      onClick={() =>
                        setShowPasswords((prev) => ({
                          ...prev,
                          [field.key]: !prev[field.key]
                        }))
                      }
                    >
                      {showPasswords[field.key]
                        ? <EyeOff size={19} />
                        : <Eye size={19} />}
                    </button>

                  </div>

                </div>
              ))}

              {passwordMessage && (
                <div className="settings-success">
                  {passwordMessage}
                </div>
              )}

              {passwordError && (
                <div className="settings-error">
                  {passwordError}
                </div>
              )}

              <button
                type="submit"
                className="change-password-btn"
                disabled={passwordSaving}
              >
                <Lock size={17} />
                {passwordSaving
                  ? "Updating Password..."
                  : "Update Password"}
              </button>

            </form>

          </div>
        )}

      </div>
    </div>
  );
}

export default CustomerSettings;
