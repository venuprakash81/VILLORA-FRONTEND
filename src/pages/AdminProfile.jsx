
import React, { useEffect, useState } from "react";
import {
    UserRound,
    Mail,
    Phone,
    Camera,
    Save,
    Lock,
    ShieldCheck,
    Pencil,
    X,
    Eye,
    EyeOff
} from "lucide-react";
import "./AdminProfile.css";

function AdminProfile() {

    const [admin, setAdmin] = useState({});
    const [editing, setEditing] = useState(false);

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [mobile, setMobile] = useState("");
    const [image, setImage] = useState("");

    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {
        loadAdmin();
    }, []);

    const loadAdmin = () => {
        const savedAdmin = JSON.parse(
            localStorage.getItem("admin") || "{}"
        );

        setAdmin(savedAdmin);
        setName(savedAdmin.name || "");
        setEmail(savedAdmin.email || "");
        setMobile(savedAdmin.mobile || "");
        setImage(savedAdmin.image || "");
    };

    const handleImage = (e) => {
        const file = e.target.files[0];

        if (file) {
            if (!file.type.startsWith("image/")) {
                setMessage("Please select a valid image");
                return;
            }

            const reader = new FileReader();

            reader.onload = () => {
                setImage(reader.result);
            };

            reader.readAsDataURL(file);
        }
    };

    const saveProfile = () => {

        const updatedAdmin = {
            ...admin,
            name,
            email,
            mobile,
            image
        };

        localStorage.setItem(
            "admin",
            JSON.stringify(updatedAdmin)
        );

        setAdmin(updatedAdmin);
        setEditing(false);
        setMessage("Profile updated successfully!");

    };

    const changePassword = (e) => {
        e.preventDefault();

        if (!oldPassword || !newPassword || !confirmPassword) {
            setMessage("Please fill all password fields");
            return;
        }

        if (newPassword.length < 8) {
            setMessage("Password must contain at least 8 characters");
            return;
        }

        if (newPassword !== confirmPassword) {
            setMessage("New passwords do not match");
            return;
        }

        // Frontend-only demonstration.
        // This is not secure password authentication.
        const savedPassword = localStorage.getItem("adminPassword");

        if (savedPassword && savedPassword !== oldPassword) {
            setMessage("Current password is incorrect");
            return;
        }

        localStorage.setItem("adminPassword", newPassword);

        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");

        setMessage("Password updated locally!");
    };

    return (
        <div className="vilora-admin-profile">

            <div className="admin-profile-heading">
                <div>
                    <h1>My Profile</h1>
                    <p>Manage your administrator account</p>
                </div>

                <ShieldCheck size={35} />
            </div>

            {message && (
                <div className="admin-profile-message">
                    {message}
                    <button onClick={() => setMessage("")}>
                        <X size={17} />
                    </button>
                </div>
            )}

            <div className="admin-profile-grid">

                {/* PROFILE CARD */}

                <div className="admin-profile-card">

                    <div className="admin-profile-cover"></div>

                    <div className="admin-profile-avatar-section">

                        <div className="admin-profile-avatar">

                            {image ? (
                                <img src={image} alt="Admin Profile" />
                            ) : (
                                <UserRound size={55} />
                            )}

                            <label className="admin-camera">
                                <Camera size={18} />

                                <input
                                    type="file"
                                    accept="image/*"
                                    hidden
                                    onChange={handleImage}
                                />
                            </label>

                        </div>

                        <h2>{name || "Administrator"}</h2>

                        <span className="admin-role">
                            <ShieldCheck size={15} />
                            VILORA ADMIN
                        </span>

                    </div>

                    <div className="admin-profile-contact">

                        <div>
                            <Mail />
                            <span>{email || "No email available"}</span>
                        </div>

                        <div>
                            <Phone />
                            <span>{mobile || "No mobile number"}</span>
                        </div>

                    </div>

                    <button
                        className="admin-edit-button"
                        onClick={() => setEditing(!editing)}
                    >
                        <Pencil size={17} />
                        {editing ? "Cancel Editing" : "Edit Profile"}
                    </button>

                </div>

                {/* PROFILE DETAILS */}

                <div className="admin-profile-right">

                    <div className="admin-profile-form">

                        <div className="admin-form-heading">
                            <div>
                                <h2>Personal Information</h2>
                                <p>Update your personal details</p>
                            </div>
                        </div>

                        <div className="admin-form-fields">

                            <div>
                                <label>Full Name</label>

                                <input
                                    value={name}
                                    disabled={!editing}
                                    onChange={(e) =>
                                        setName(e.target.value)
                                    }
                                />
                            </div>

                            <div>
                                <label>Email Address</label>

                                <input
                                    value={email}
                                    disabled
                                />
                            </div>

                            <div>
                                <label>Mobile Number</label>

                                <input
                                    value={mobile}
                                    disabled={!editing}
                                    onChange={(e) =>
                                        setMobile(e.target.value)
                                    }
                                />
                            </div>

                        </div>

                        {editing && (
                            <button
                                className="admin-save-button"
                                onClick={saveProfile}
                            >
                                <Save size={18} />
                                Save Changes
                            </button>
                        )}

                    </div>

                    {/* PASSWORD */}

                    <form
                        className="admin-profile-form"
                        onSubmit={changePassword}
                    >

                        <div className="admin-form-heading">
                            <div>
                                <h2>
                                    <Lock size={20} />
                                    Change Password
                                </h2>

                                <p>Update your account password</p>
                            </div>
                        </div>

                        <div className="admin-form-fields">

                            <div>
                                <label>Current Password</label>

                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={oldPassword}
                                    onChange={(e) =>
                                        setOldPassword(e.target.value)
                                    }
                                    required
                                />
                            </div>

                            <div>
                                <label>New Password</label>

                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={newPassword}
                                    onChange={(e) =>
                                        setNewPassword(e.target.value)
                                    }
                                    minLength={8}
                                    required
                                />
                            </div>

                            <div>
                                <label>Confirm New Password</label>

                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={confirmPassword}
                                    onChange={(e) =>
                                        setConfirmPassword(e.target.value)
                                    }
                                    required
                                />
                            </div>

                        </div>

                        <button
                            type="button"
                            className="admin-show-password"
                            onClick={() =>
                                setShowPassword(!showPassword)
                            }
                        >
                            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                            {showPassword ? "Hide Passwords" : "Show Passwords"}
                        </button>

                        <button
                            type="submit"
                            className="admin-save-button"
                        >
                            <Lock size={17} />
                            Update Password
                        </button>

                    </form>

                </div>

            </div>

        </div>
    );
}

export default AdminProfile;
