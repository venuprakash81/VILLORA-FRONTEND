
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import {
  Store,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  ShieldCheck
} from "lucide-react";

import "./OwnerLogin.css";

const API = "https://villora-backend.onrender.com/api/owners/login";

function OwnerLogin() {
  const navigate = useNavigate();

  const [loginType, setLoginType] = useState("email");

  const [form, setForm] = useState({
    email: "",
    mobile: "",
    password: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.password.trim()) {
      setError("Please enter your password.");
      return;
    }

    if (loginType === "email" && !form.email.trim()) {
      setError("Please enter your registered email.");
      return;
    }

    if (
      loginType === "mobile" &&
      !/^[0-9]{10}$/.test(form.mobile)
    ) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        email: loginType === "email" ? form.email.trim() : null,
        mobile: loginType === "mobile" ? form.mobile.trim() : null,
        password: form.password
      };

      const response = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Invalid email/mobile or password."
        );
      }

      // Accept common backend response formats.
      const details = data.owner || data;

      const ownerId =
        details.ownerId ??
        details.id ??
        data.ownerId ??
        data.id;

      if (ownerId == null) {
        console.error("Backend login response:", data);
        throw new Error(
          "Owner ID was not returned. Check OwnerLoginController."
        );
      }

      // Save complete owner information.
      const ownerData = {
        ownerId: ownerId,
        id: ownerId,
        ownerName: details.ownerName || details.fullName || "",
        shopName: details.shopName || "",
        email: details.email || form.email.trim(),
        mobile: details.mobile || details.phone || form.mobile,
        shopAddress: details.shopAddress || details.address || "",
        latitude: details.latitude ?? null,
        longitude: details.longitude ?? null,

        // Preserve actual uploaded profile photo URL.
        profileImage:
          details.profileImage ||
          details.photoUrl ||
          details.imageUrl ||
          details.photo ||
          null
      };

      // Remove any previous owner's information.
      localStorage.removeItem("ownerInfo");
      sessionStorage.removeItem("ownerInfo");

      const storage = remember ? localStorage : sessionStorage;

      storage.setItem("ownerInfo", JSON.stringify(ownerData));

      console.log("Owner logged in:", ownerData);

      alert(
        `Welcome Back, ${ownerData.ownerName || "Owner"}!\n\nLogin Successful.`
      );

      // Must match the App.js route.
      navigate("/owner/dashboard", {
        replace: true,
        state: { owner: ownerData }
      });

    } catch (err) {
      console.error("Owner login error:", err);
      setError(err.message || "Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="owner-login-page">

      <div className="owner-login-card">

        <div className="login-brand-icon">
          <Store size={34} />
        </div>

        <div className="login-heading">
          <h1>Welcome Back!</h1>
          <p>
            Login to manage your shop
            and grow your business.
          </p>
        </div>

        {/* LOGIN TYPE */}
        <div className="login-tabs">

          <button
            type="button"
            className={loginType === "email" ? "active" : ""}
            onClick={() => {
              setLoginType("email");
              setError("");
            }}
          >
            <Mail size={17} />
            Email
          </button>

          <button
            type="button"
            className={loginType === "mobile" ? "active" : ""}
            onClick={() => {
              setLoginType("mobile");
              setError("");
            }}
          >
            <Phone size={17} />
            Mobile
          </button>

        </div>

        {/* LOGIN FORM */}
        <form onSubmit={handleSubmit}>

          {loginType === "email" ? (
            <>
              <label>Email Address</label>

              <div className="login-input">
                <Mail size={18} />

                <input
                  type="email"
                  name="email"
                  placeholder="Enter registered email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </>
          ) : (
            <>
              <label>Mobile Number</label>

              <div className="login-input">
                <Phone size={18} />

                <input
                  type="tel"
                  name="mobile"
                  placeholder="Enter registered mobile"
                  value={form.mobile}
                  onChange={handleChange}
                  maxLength={10}
                  required
                />
              </div>
            </>
          )}

          <label>Password</label>

          <div className="login-input">
            <Lock size={18} />

            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              required
            />

            <button
              type="button"
              className="login-eye"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>

          {/* REMEMBER ME */}
          <div className="login-options">
            <label className="remember-label">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              Remember me
            </label>
          </div>

          {error && (
            <div className="login-error">
              ⚠ {error}
            </div>
          )}

          <button
            type="submit"
            className="owner-login-button"
            disabled={loading}
          >
            <LogIn size={19} />
            {loading ? "Logging in..." : "Login to Your Shop"}
          </button>

        </form>

        {/* REGISTER */}
        <div className="register-redirect">
          Don't have an owner account?

          <Link to="/owner/register">
            <UserPlus size={16} />
            Register Now
          </Link>
        </div>

        <div className="login-security">
          <ShieldCheck size={16} />
          Your account information is protected.
        </div>

      </div>

    </div>
  );
}

export default OwnerLogin;
