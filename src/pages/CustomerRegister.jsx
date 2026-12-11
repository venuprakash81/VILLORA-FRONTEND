
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  UserRound,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  MapPin,
  Camera,
  ShoppingBag,
  Search,
  LocateFixed,
  ArrowRight,
  X,
} from "lucide-react";

import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
} from "react-leaflet";

import L from "leaflet";
import axios from "axios";
import "leaflet/dist/leaflet.css";
import "./CustomerRegister.css";

// Correct backend API URL
const API = "https://villora-backend.onrender.com/api/customers/register";

// Leaflet marker icon
const markerIcon = new L.Icon({
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

// Map click handler
function MapClickHandler({ onSelect }) {
  useMapEvents({
    click(e) {
      onSelect(e.latlng.lat, e.latlng.lng);
    },
  });

  return null;
}

function CustomerRegister() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");

  const [location, setLocation] = useState({
    address: "",
    latitude: null,
    longitude: null,
  });

  const [locationSearch, setLocationSearch] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showMap, setShowMap] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [terms, setTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const defaultPosition = [17.385, 78.4867];

  // Form input changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Photo upload
  const handlePhoto = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select a valid image.");
      setMessageType("error");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image must be smaller than 5 MB.");
      setMessageType("error");
      return;
    }

    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
    setMessage("");
  };

  // Search location
  const searchLocation = async () => {
    if (!locationSearch.trim()) {
      setMessage("Please enter a location to search.");
      setMessageType("error");
      return;
    }

    setLocationLoading(true);
    setSearchResults([]);

    try {
      const response = await axios.get(
        "https://nominatim.openstreetmap.org/search",
        {
          params: {
            q: locationSearch,
            format: "json",
            limit: 5,
          },
          headers: {
            Accept: "application/json",
          },
        }
      );

      setSearchResults(response.data);

      if (response.data.length === 0) {
        setMessage("No location found. Try another search.");
        setMessageType("error");
      } else {
        setMessage("");
      }
    } catch (error) {
      setMessage("Unable to search location. Please try again.");
      setMessageType("error");
    } finally {
      setLocationLoading(false);
    }
  };

  // Select search result
  const selectLocation = (place) => {
    setLocation({
      address: place.display_name,
      latitude: Number(place.lat),
      longitude: Number(place.lon),
    });

    setLocationSearch(place.display_name);
    setSearchResults([]);
    setShowMap(true);
    setMessage("");
  };

  // Reverse geocoding
  const reverseGeocode = async (lat, lng) => {
    setLocationLoading(true);

    try {
      const response = await axios.get(
        "https://nominatim.openstreetmap.org/reverse",
        {
          params: {
            lat,
            lon: lng,
            format: "json",
          },
        }
      );

      setLocation({
        address: response.data.display_name || `${lat}, ${lng}`,
        latitude: lat,
        longitude: lng,
      });

      setLocationSearch(response.data.display_name || "");
      setSearchResults([]);
      setMessage("");
    } catch (error) {
      setLocation({
        address: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
        latitude: lat,
        longitude: lng,
      });
    } finally {
      setLocationLoading(false);
    }
  };

  // Current GPS location
  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setMessage("Location is not supported by your browser.");
      setMessageType("error");
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        await reverseGeocode(
          position.coords.latitude,
          position.coords.longitude
        );

        setShowMap(true);
      },
      () => {
        setLocationLoading(false);
        setMessage("Please allow location permission in your browser.");
        setMessageType("error");
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
      }
    );
  };

  // Customer registration
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");

    if (form.password !== form.confirmPassword) {
      setMessage("Passwords do not match.");
      setMessageType("error");
      return;
    }

    if (form.password.length < 8) {
      setMessage("Password must be at least 8 characters.");
      setMessageType("error");
      return;
    }

    if (!location.address || location.latitude == null ||
        location.longitude == null) {
      setMessage("Please select your location.");
      setMessageType("error");
      return;
    }

    if (!terms) {
      setMessage("Please accept the Terms and Conditions.");
      setMessageType("error");
      return;
    }

    const payload = {
      fullName: form.fullName.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      password: form.password,
      address: location.address,
      latitude: location.latitude,
      longitude: location.longitude,
    };

    const formData = new FormData();

    formData.append(
      "customer",
      new Blob([JSON.stringify(payload)], {
        type: "application/json",
      })
    );

    if (photo) {
      formData.append("photo", photo);
    }

    try {
      setLoading(true);

      // Send POST multipart request
      const response = await axios.post(API, formData);

      setMessage(
        response.data.message || "Registration successful!"
      );

      setMessageType("success");

      setTimeout(() => {
        navigate("/customer/login");
      }, 1800);

    } catch (error) {
      console.error("Registration error:", error);

      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Registration failed. Please try again.";

      setMessage(errorMessage);
      setMessageType("error");

    } finally {
      setLoading(false);
    }
  };

  const mapPosition = [
    location.latitude ?? defaultPosition[0],
    location.longitude ?? defaultPosition[1],
  ];

  return (
    <div className="vilora-register-page">

      {/* LEFT SIDE */}
      <section className="register-left">

        <Link to="/" className="register-brand">
          <span className="register-brand-icon">
            <ShoppingBag />
          </span>
          VILORA
        </Link>

        <div className="register-left-content">

          <span className="register-eyebrow">
            YOUR LOCAL MARKETPLACE
          </span>

          <h1>
            Everything local.
            <br />
            <span>Everything closer.</span>
          </h1>

          <p>
            Discover nearby stores, shop for your daily essentials,
            and support the businesses that make your community special.
          </p>

          <div className="register-feature">
            <span>🛍️</span>
            <div>
              <strong>Shop nearby stores</strong>
              <small>Discover local shops in your area</small>
            </div>
          </div>

          <div className="register-feature">
            <span>📍</span>
            <div>
              <strong>Location-based shopping</strong>
              <small>Find stores and products close to you</small>
            </div>
          </div>

          <div className="register-feature">
            <span>🚚</span>
            <div>
              <strong>Local doorstep delivery</strong>
              <small>Get your orders delivered conveniently</small>
            </div>
          </div>

        </div>

        <div className="register-left-footer">
          Local Shops. One Digital Marketplace.
        </div>

      </section>

      {/* RIGHT SIDE */}
      <section className="register-right">

        <div className="register-form-wrapper">

          <div className="register-mobile-brand">
            <Link to="/" className="register-brand">
              <span className="register-brand-icon">
                <ShoppingBag />
              </span>
              VILORA
            </Link>
          </div>

          <div className="register-heading">
            <span>CREATE YOUR ACCOUNT</span>
            <h2>Join VILORA</h2>
            <p>
              Enter your details to get started with local shopping.
            </p>
          </div>

          {message && (
            <div className={`register-alert ${messageType}`}>
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="register-form">

            {/* PHOTO */}
            <div className="register-photo-section">

              <label
                htmlFor="customerPhoto"
                className="register-photo-upload"
              >
                {photoPreview ? (
                  <img src={photoPreview} alt="Profile preview" />
                ) : (
                  <div className="register-photo-placeholder">
                    <Camera size={25} />
                  </div>
                )}

                <span className="register-camera-icon">
                  <Camera size={14} />
                </span>
              </label>

              <div className="register-photo-text">
                <strong>Profile Photo</strong>
                <span>Upload a photo (optional)</span>
              </div>

              <input
                type="file"
                id="customerPhoto"
                accept="image/*"
                hidden
                onChange={handlePhoto}
              />

            </div>

            {/* NAME */}
            <div className="register-input-group">
              <label>Full Name</label>

              <div className="register-input">
                <UserRound size={18} />

                <input
                  type="text"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={form.fullName}
                  onChange={handleChange}
                  required
                  minLength={3}
                />
              </div>
            </div>

            {/* EMAIL */}
            <div className="register-input-group">
              <label>Email Address</label>

              <div className="register-input">
                <Mail size={18} />

                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* PHONE */}
            <div className="register-input-group">
              <label>Mobile Number</label>

              <div className="register-input">
                <Phone size={18} />

                <input
                  type="tel"
                  name="phone"
                  placeholder="10-digit mobile number"
                  value={form.phone}
                  onChange={handleChange}
                  pattern="[6-9][0-9]{9}"
                  maxLength={10}
                  required
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div className="register-input-group">
              <label>Password</label>

              <div className="register-input">
                <Lock size={18} />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create password (minimum 8 characters)"
                  value={form.password}
                  onChange={handleChange}
                  minLength={8}
                  required
                />

                <button
                  type="button"
                  className="register-eye"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* CONFIRM PASSWORD */}
            <div className="register-input-group">
              <label>Confirm Password</label>

              <div className="register-input">
                <Lock size={18} />

                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Re-enter password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  className="register-eye"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* LOCATION */}
            <div className="register-input-group register-location-group">

              <label>Your Location</label>

              <div className="register-location-search">
                <div className="register-input">

                  <MapPin size={18} />

                  <input
                    type="text"
                    placeholder="Search village, area, city or landmark"
                    value={locationSearch}
                    onChange={(e) => setLocationSearch(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        searchLocation();
                      }
                    }}
                  />

                  <button
                    type="button"
                    className="register-search-button"
                    onClick={searchLocation}
                    disabled={locationLoading}
                  >
                    <Search size={17} />
                  </button>

                </div>
              </div>

              <button
                type="button"
                className="register-current-location"
                onClick={useCurrentLocation}
              >
                <LocateFixed size={16} />
                {locationLoading
                  ? "Finding location..."
                  : "Use my current location"}
              </button>

              {/* LOCATION RESULTS */}
              {searchResults.length > 0 && (
                <div className="register-location-results">
                  {searchResults.map((place) => (
                    <button
                      type="button"
                      key={place.place_id}
                      onClick={() => selectLocation(place)}
                    >
                      <MapPin size={16} />
                      <span>{place.display_name}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* SELECTED LOCATION */}
              {location.address && (
                <div className="register-selected-location">

                  <div className="register-selected-icon">
                    <MapPin size={17} />
                  </div>

                  <div>
                    <strong>Selected Location</strong>
                    <p>{location.address}</p>
                    <small>
                      {location.latitude?.toFixed(5)},{" "}
                      {location.longitude?.toFixed(5)}
                    </small>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setLocation({
                        address: "",
                        latitude: null,
                        longitude: null,
                      });
                      setLocationSearch("");
                    }}
                  >
                    <X size={17} />
                  </button>

                </div>
              )}

              {/* MAP TOGGLE */}
              <button
                type="button"
                className="register-map-toggle"
                onClick={() => setShowMap(!showMap)}
              >
                <MapPin size={16} />
                {showMap ? "Hide Map" : "Choose location on map"}
              </button>

              {/* MAP */}
              {showMap && (
                <div className="register-map-container">

                  <MapContainer
                    center={mapPosition}
                    zoom={location.latitude ? 15 : 12}
                    scrollWheelZoom
                    key={`${mapPosition[0]}-${mapPosition[1]}`}
                    style={{ height: "300px", width: "100%" }}
                  >

                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    <MapClickHandler onSelect={reverseGeocode} />

                    {location.latitude != null && (
                      <Marker
                        position={mapPosition}
                        icon={markerIcon}
                      />
                    )}

                  </MapContainer>

                  <div className="register-map-hint">
                    Click anywhere on the map to select your location.
                  </div>

                </div>
              )}

            </div>

            {/* TERMS */}
            <label className="register-terms">

              <input
                type="checkbox"
                checked={terms}
                onChange={(e) => setTerms(e.target.checked)}
              />

              <span>
                I agree to VILORA's{" "}
                <Link to="/terms">Terms & Conditions</Link>
                {" "}and{" "}
                <Link to="/privacy">Privacy Policy</Link>.
              </span>

            </label>

            {/* SUBMIT */}
            <button
              type="submit"
              className="register-submit"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create Account"}

              {!loading && <ArrowRight size={18} />}
            </button>

          </form>

          <div className="register-login">
            Already registered?
            <Link to="/customer/login"> Login here</Link>
          </div>

          <div className="register-security">
            <Lock size={14} />
            Your information is securely protected.
          </div>

        </div>

      </section>

    </div>
  );
}

export default CustomerRegister;
