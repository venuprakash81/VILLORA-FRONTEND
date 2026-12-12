
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MapContainer, TileLayer, Marker,
  useMap, useMapEvents
} from "react-leaflet";
import L from "leaflet";

import {
  User, Store, Mail, Phone, Lock, MapPin,
  Search, Camera, Upload, LocateFixed,
  Eye, EyeOff, CheckCircle, CreditCard,
  Clock, CalendarDays
} from "lucide-react";

import "leaflet/dist/leaflet.css";
import "./OwnerRegister.css";

const API = "https://villora-backend.onrender.com/api/owners/register";

const defaultPosition = [17.3850, 78.4867];

const markerIcon = new L.Icon({
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

const days = [
  "Monday", "Tuesday", "Wednesday", "Thursday",
  "Friday", "Saturday", "Sunday"
];

function MapUpdater({ position }) {
  const map = useMap();

  useEffect(() => {
    map.flyTo(position, 15);
  }, [position, map]);

  return null;
}

function LocationMarker({ position, onSelect }) {
  useMapEvents({
    click(e) {
      onSelect(e.latlng.lat, e.latlng.lng);
    }
  });

  return position
    ? <Marker position={position} icon={markerIcon} />
    : null;
}

function OwnerRegister() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    ownerName: "",
    shopName: "",
    shopAddress: "",
    latitude: "",
    longitude: "",
    mobile: "",
    email: "",
    password: "",
    confirmPassword: "",
    upiId: "",
    openingTime: "09:00",
    closingTime: "21:00",
    openingDays: days.slice(0, 6).join(","),
    shopOpen: true
  });

  const [profileImage, setProfileImage] = useState(null);
  const [qrImage, setQrImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [qrPreview, setQrPreview] = useState("");
  const [position, setPosition] = useState(defaultPosition);

  const [search, setSearch] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
      if (qrPreview) URL.revokeObjectURL(qrPreview);
    };
  }, [preview, qrPreview]);

  const updateField = (e) => {
    const { name, value, checked, type } = e.target;

    setForm(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Select JPG, PNG or WEBP image");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be below 5 MB");
      e.target.value = "";
      return;
    }

    setError("");
    setProfileImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleQR = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Upload a valid QR image");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("QR image must be below 5 MB");
      e.target.value = "";
      return;
    }

    setError("");
    setQrImage(file);
    setQrPreview(URL.createObjectURL(file));
  };

  const toggleDay = (day) => {
    const selected = form.openingDays
      ? form.openingDays.split(",").filter(Boolean)
      : [];

    const updated = selected.includes(day)
      ? selected.filter(item => item !== day)
      : [...selected, day];

    setForm(prev => ({
      ...prev,
      openingDays: updated.join(",")
    }));
  };

  const selectLocation = async (lat, lon, address = "") => {
    setPosition([lat, lon]);

    setForm(prev => ({
      ...prev,
      latitude: String(lat),
      longitude: String(lon),
      shopAddress: address || `${lat}, ${lon}`
    }));

    if (address) return;

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`
      );

      if (!response.ok) throw new Error();

      const data = await response.json();

      setForm(prev => ({
        ...prev,
        shopAddress: data.display_name || `${lat}, ${lon}`
      }));
    } catch {
      setForm(prev => ({
        ...prev,
        shopAddress: `${lat}, ${lon}`
      }));
    }
  };

  const searchLocation = async () => {
    if (!search.trim()) {
      setError("Enter a location to search");
      return;
    }

    try {
      setError("");

      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(search)}&limit=1`
      );

      if (!response.ok) throw new Error();

      const data = await response.json();

      if (!data.length) {
        setError("Location not found");
        return;
      }

      await selectLocation(
        Number(data[0].lat),
        Number(data[0].lon),
        data[0].display_name
      );
    } catch {
      setError("Unable to search location");
    }
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("GPS is not supported");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      pos => selectLocation(
        pos.coords.latitude,
        pos.coords.longitude
      ),
      () => setError("Please allow location permission"),
      { enableHighAccuracy: true, timeout: 15000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (!/^[0-9]{10}$/.test(form.mobile)) {
      setError("Enter a valid 10-digit mobile number");
      return;
    }

    if (!form.latitude || !form.longitude || !form.shopAddress) {
      setError("Select your shop location");
      return;
    }

    if (!profileImage) {
      setError("Upload your profile photo");
      return;
    }

    if (form.upiId.trim() &&
        !/^[A-Za-z0-9._-]+@[A-Za-z0-9.-]+$/.test(form.upiId.trim())) {
      setError("Enter a valid UPI ID");
      return;
    }

    if (form.openingTime === form.closingTime) {
      setError("Opening and closing times cannot be the same");
      return;
    }

    if (!form.openingDays) {
      setError("Select at least one opening day");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();

      [
        "ownerName", "shopName", "shopAddress",
        "latitude", "longitude", "mobile", "email",
        "password", "upiId", "openingTime",
        "closingTime", "openingDays", "shopOpen"
      ].forEach(key => {
        formData.append(key, String(form[key]).trim());
      });

      formData.append("profileImage", profileImage);

      if (qrImage) {
        formData.append("paymentQr", qrImage);
      }

      const response = await fetch(API, {
        method: "POST",
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      window.alert(
        "Shop registered successfully!\n" +
        "Welcome " + data.ownerName +
        "\nPlease login to continue."
      );

      navigate("/owner-login", {
        state: { email: form.email }
      });

    } catch (err) {
      setError(err.message || "Server connection failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="owner-page">
      <div className="owner-card">

        <div className="owner-header">
          <div className="brand-icon">
            <Store size={30} />
          </div>
          <h1>Register Your Shop</h1>
          <p>Join VILORA and grow your business.</p>
          <span className="owner-tag">SHOP OWNER REGISTRATION</span>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="profile-section">
            <div className="profile-photo">
              {preview
                ? <img src={preview} alt="Owner profile" />
                : <User size={55} />}
            </div>

            <h3>Owner Profile Photo</h3>

            <label className="upload-button">
              <Camera size={16} /> Upload Photo
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImage}
                hidden
              />
            </label>

            {profileImage && <small>{profileImage.name}</small>}
          </div>

          <div className="section-title">
            <User size={19} />
            <h3>Owner Information</h3>
          </div>

          <label>Owner Full Name</label>
          <div className="input-wrapper">
            <User size={18} />
            <input
              name="ownerName"
              value={form.ownerName}
              onChange={updateField}
              placeholder="Enter full name"
              required
            />
          </div>

          <label>Shop Name</label>
          <div className="input-wrapper">
            <Store size={18} />
            <input
              name="shopName"
              value={form.shopName}
              onChange={updateField}
              placeholder="Enter shop name"
              required
            />
          </div>

          <div className="section-title">
            <MapPin size={19} />
            <h3>Shop Location</h3>
          </div>

          <div className="location-search">
            <Search size={19} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search area or street"
              onKeyDown={e => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  searchLocation();
                }
              }}
            />
            <button type="button" onClick={searchLocation}>
              Search
            </button>
          </div>

          <button
            type="button"
            className="gps-button"
            onClick={getCurrentLocation}
          >
            <LocateFixed size={18} /> Use My Current Location
          </button>

          <p className="map-hint">
            Click the map to select your shop location.
          </p>

          <div className="owner-map">
            <MapContainer
              center={position}
              zoom={13}
              scrollWheelZoom
            >
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <MapUpdater position={position} />
              <LocationMarker
                position={position}
                onSelect={selectLocation}
              />
            </MapContainer>
          </div>

          <div className="selected-location">
            <MapPin size={21} />
            <div>
              <strong>Selected Shop Address</strong>
              <p>{form.shopAddress || "Select your location"}</p>
            </div>
          </div>

          <div className="coordinates">
            <div>
              <label>Latitude</label>
              <input value={form.latitude} readOnly />
            </div>
            <div>
              <label>Longitude</label>
              <input value={form.longitude} readOnly />
            </div>
          </div>

          <div className="section-title">
            <Phone size={19} />
            <h3>Contact Information</h3>
          </div>

          <label>Mobile Number</label>
          <div className="input-wrapper">
            <Phone size={18} />
            <input
              type="tel"
              name="mobile"
              value={form.mobile}
              onChange={updateField}
              maxLength={10}
              required
            />
          </div>

          <label>Email Address</label>
          <div className="input-wrapper">
            <Mail size={18} />
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={updateField}
              required
            />
          </div>

          <div className="section-title">
            <CreditCard size={19} />
            <h3>UPI Payment Details</h3>
          </div>

          <label>UPI ID</label>
          <div className="input-wrapper">
            <CreditCard size={18} />
            <input
              name="upiId"
              value={form.upiId}
              onChange={updateField}
              placeholder="example@upi"
            />
          </div>

          <div className="qr-upload-area">
            <h4>Upload Your UPI QR Code</h4>

            {qrPreview && (
              <img
                className="owner-payment-qr"
                src={qrPreview}
                alt="Payment QR preview"
              />
            )}

            <label className="upload-button">
              <Upload size={16} />
              Upload Payment QR
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleQR}
                hidden
              />
            </label>
            <small>PNG, JPG or WEBP • Maximum 5 MB</small>
          </div>

          <div className="section-title">
            <Clock size={19} />
            <h3>Shop Opening Details</h3>
          </div>

          <div className="shop-time-grid">
            <div>
              <label>Opening Time</label>
              <input
                type="time"
                name="openingTime"
                value={form.openingTime}
                onChange={updateField}
                required
              />
            </div>

            <div>
              <label>Closing Time</label>
              <input
                type="time"
                name="closingTime"
                value={form.closingTime}
                onChange={updateField}
                required
              />
            </div>
          </div>

          <div className="section-title">
            <CalendarDays size={19} />
            <h3>Opening Days</h3>
          </div>

          <div className="opening-days-grid">
            {days.map(day => (
              <button
                key={day}
                type="button"
                className={
                  form.openingDays.split(",").includes(day)
                    ? "day-button selected"
                    : "day-button"
                }
                onClick={() => toggleDay(day)}
              >
                {day.slice(0, 3)}
              </button>
            ))}
          </div>

          <label className="register-status">
            <input
              type="checkbox"
              name="shopOpen"
              checked={form.shopOpen}
              onChange={updateField}
            />
            Shop is currently open
          </label>

          <div className="section-title">
            <Lock size={19} />
            <h3>Account Security</h3>
          </div>

          <label>Password</label>
          <div className="input-wrapper">
            <Lock size={18} />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={form.password}
              onChange={updateField}
              minLength={8}
              required
            />
            <button
              type="button"
              className="eye-button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <label>Confirm Password</label>
          <div className="input-wrapper">
            <Lock size={18} />
            <input
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={updateField}
              minLength={8}
              required
            />
          </div>

          {error && (
            <div className="error-message">⚠ {error}</div>
          )}

          <button
            type="submit"
            className="register-button"
            disabled={loading}
          >
            {loading ? "Registering..." : "Create Owner Account"}
          </button>

          <div className="login-link">
            Already have an account?
            <button
              type="button"
              onClick={() => navigate("/owner-login")}
            >
              Login Here
            </button>
          </div>

          <div className="secure-note">
            <CheckCircle size={15} />
            Your information is securely protected.
          </div>

        </form>
      </div>
    </div>
  );
}

export default OwnerRegister;
