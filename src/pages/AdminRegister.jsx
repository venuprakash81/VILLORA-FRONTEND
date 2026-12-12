
import React, { useState } from "react";
import "./AdminRegister.css";

const API = "https://villora-backend.onrender.com/api/admin";

function AdminRegister() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    mobile: ""
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleImage = (e) => {
    const file = e.target.files[0];

    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!image) {
      setMessage("Please upload admin image");
      return;
    }

    const data = new FormData();

    data.append("name", form.name);
    data.append("email", form.email);
    data.append("password", form.password);
    data.append("mobile", form.mobile);
    data.append("image", image);

    try {
      const response = await fetch(`${API}/register`, {
        method: "POST",
        body: data
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Registration failed");
      }

      setMessage("Admin registered successfully!");

      setForm({
        name: "",
        email: "",
        password: "",
        mobile: ""
      });

      setImage(null);
      setPreview("");

    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div className="admin-register-page">
      <form
        className="admin-register-card"
        onSubmit={handleSubmit}
      >
        <h1>VILORA</h1>
        <h2>Admin Registration</h2>
        <p>Create your administrator account</p>

        <div className="admin-image-upload">
          <label htmlFor="adminImage">
            {preview ? (
              <img src={preview} alt="Admin preview" />
            ) : (
              <span>+</span>
            )}
          </label>

          <input
            type="file"
            id="adminImage"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImage}
          />

          <small>Upload Admin Profile Image</small>
        </div>

        <input
          type="text"
          name="name"
          placeholder="Admin Full Name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Email Address"
          value={form.email}
          onChange={handleChange}
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Create Password"
          value={form.password}
          onChange={handleChange}
          minLength={8}
          required
        />

        <input
          type="tel"
          name="mobile"
          placeholder="Mobile Number"
          value={form.mobile}
          onChange={handleChange}
          pattern="[0-9]{10}"
          maxLength={10}
          required
        />

        <button type="submit">
          REGISTER ADMIN
        </button>

        {message && (
          <div className="admin-message">
            {message}
          </div>
        )}
      </form>
    </div>
  );
}

export default AdminRegister;
