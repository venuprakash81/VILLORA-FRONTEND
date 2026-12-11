
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";

import {
  Users,
  Search,
  Mail,
  Phone,
  PhoneCall,
  MapPin,
  Store,
  Trash2,
  RefreshCw,
  UserRound,
  AlertCircle
} from "lucide-react";

import "./ManageOwners.css";

const API = "https://villora-backend.onrender.com/api/owners";
const SERVER = "https://villora-backend.onrender.com";

function ManageOwners() {

  const [owners, setOwners] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  // ==========================================
  // FETCH ALL OWNERS
  // ==========================================

  const fetchOwners = async () => {

    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API}/all`);

      setOwners(
        Array.isArray(response.data)
          ? response.data
          : []
      );

    } catch (err) {

      console.error("Error fetching owners:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load owners. Please check your backend."
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOwners();
  }, []);

  // ==========================================
  // SEARCH OWNERS
  // ==========================================

  const filteredOwners = useMemo(() => {

    const value = search.trim().toLowerCase();

    if (!value) {
      return owners;
    }

    return owners.filter((owner) => {

      return [
        owner.ownerName,
        owner.shopName,
        owner.email,
        owner.mobile,
        owner.shopAddress
      ].some((field) =>
        String(field || "")
          .toLowerCase()
          .includes(value)
      );

    });

  }, [owners, search]);

  // ==========================================
  // CONTACT THROUGH EMAIL
  // ==========================================

  const handleContactMail = (email) => {

    if (!email) {
      alert("Owner email address is not available.");
      return;
    }

    window.location.href = `mailto:${email}`;
  };

  // ==========================================
  // CONTACT THROUGH PHONE
  // ==========================================

  const handleContactPhone = (mobile) => {

    if (!mobile) {
      alert("Owner mobile number is not available.");
      return;
    }

    window.location.href = `tel:${mobile}`;
  };

  // ==========================================
  // DELETE OWNER
  // ==========================================

  const handleDelete = async (owner) => {

    const confirmed = window.confirm(
      `Are you sure you want to delete ${owner.ownerName || "this owner"}?`
    );

    if (!confirmed) {
      return;
    }

    try {

      setDeletingId(owner.id);

      await axios.delete(`${API}/${owner.id}`);

      setOwners((previous) =>
        previous.filter((item) => item.id !== owner.id)
      );

      alert("Owner deleted successfully.");

    } catch (err) {

      console.error("Error deleting owner:", err);

      alert(
        err.response?.data?.message ||
        "Unable to delete owner."
      );

    } finally {
      setDeletingId(null);
    }
  };

  // ==========================================
  // PROFILE IMAGE URL
  // ==========================================

  const getImageUrl = (image) => {

    if (!image) {
      return null;
    }

    if (
      image.startsWith("http://") ||
      image.startsWith("https://")
    ) {
      return image;
    }

    return `${SERVER}${image.startsWith("/") ? "" : "/"}${image}`;
  };

  // ==========================================
  // UI
  // ==========================================

  return (

    <div className="mo-page">

      {/* HEADER */}

      <div className="mo-header">

        <div>
          <span className="mo-eyebrow">
            VILORA ADMIN PANEL
          </span>

          <h1>Manage Owners</h1>

          <p>
            View, contact and manage all registered shop owners.
          </p>
        </div>

        <button
          className="mo-refresh"
          onClick={fetchOwners}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>

      </div>

      {/* STATISTICS */}

      <div className="mo-stats">

        <div className="mo-stat-card">

          <div className="mo-stat-icon">
            <Users size={23} />
          </div>

          <div>
            <span>Total Owners</span>
            <h2>{owners.length}</h2>
          </div>

        </div>

        <div className="mo-stat-card">

          <div className="mo-stat-icon">
            <Store size={23} />
          </div>

          <div>
            <span>Registered Shops</span>
            <h2>{owners.length}</h2>
          </div>

        </div>

      </div>

      {/* OWNER TABLE */}

      <div className="mo-table-card">

        <div className="mo-table-heading">

          <div>
            <h2>All Shop Owners</h2>

            <p>
              Owner details and contact information
            </p>
          </div>

          <div className="mo-search">

            <Search size={18} />

            <input
              type="text"
              placeholder="Search name, shop, email, mobile..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

          </div>

        </div>

        {/* ERROR */}

        {error && (

          <div className="mo-error">

            <AlertCircle size={18} />

            <span>{error}</span>

            <button onClick={fetchOwners}>
              Try again
            </button>

          </div>

        )}

        {/* LOADING */}

        {loading ? (

          <div className="mo-message">
            Loading owners...
          </div>

        ) : (

          <div className="mo-table-wrapper">

            <table className="mo-table">

              <thead>

                <tr>
                  <th>OWNER</th>
                  <th>SHOP NAME</th>
                  <th>EMAIL</th>
                  <th>MOBILE</th>
                  <th>SHOP ADDRESS</th>
                  <th>CONTACT MAIL</th>
                  <th>CONTACT PHONE</th>
                  <th>DELETE</th>
                </tr>

              </thead>

              <tbody>

                {filteredOwners.length > 0 ? (

                  filteredOwners.map((owner) => (

                    <tr key={owner.id}>

                      {/* OWNER */}

                      <td>

                        <div className="mo-owner">

                          {getImageUrl(owner.profileImage) ? (

                            <img
                              src={getImageUrl(owner.profileImage)}
                              alt={owner.ownerName || "Owner"}
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />

                          ) : (

                            <div className="mo-avatar">
                              <UserRound size={20} />
                            </div>

                          )}

                          <strong>
                            {owner.ownerName || "N/A"}
                          </strong>

                        </div>

                      </td>

                      {/* SHOP NAME */}

                      <td>

                        <span className="mo-shop">
                          <Store size={15} />
                          {owner.shopName || "N/A"}
                        </span>

                      </td>

                      {/* EMAIL */}

                      <td>
                        {owner.email || "N/A"}
                      </td>

                      {/* MOBILE */}

                      <td>

                        <span className="mo-mobile">
                          <Phone size={14} />
                          {owner.mobile || "N/A"}
                        </span>

                      </td>

                      {/* ADDRESS */}

                      <td>

                        <span className="mo-address">
                          <MapPin size={14} />
                          {owner.shopAddress || "N/A"}
                        </span>

                      </td>

                      {/* CONTACT MAIL */}

                      <td>

                        <button
                          className="mo-contact-btn"
                          onClick={() =>
                            handleContactMail(owner.email)
                          }
                          disabled={!owner.email}
                        >
                          <Mail size={16} />
                          Contact Mail
                        </button>

                      </td>

                      {/* CONTACT PHONE */}

                      <td>

                        <button
                          className="mo-phone-btn"
                          onClick={() =>
                            handleContactPhone(owner.mobile)
                          }
                          disabled={!owner.mobile}
                        >
                          <PhoneCall size={16} />
                          Contact Phone
                        </button>

                      </td>

                      {/* DELETE */}

                      <td>

                        <button
                          className="mo-delete-btn"
                          onClick={() => handleDelete(owner)}
                          disabled={deletingId === owner.id}
                        >
                          <Trash2 size={16} />

                          {deletingId === owner.id
                            ? "Deleting..."
                            : "Delete"}

                        </button>

                      </td>

                    </tr>

                  ))

                ) : (

                  <tr>
                    <td colSpan="8" className="mo-empty">
                      No owners found.
                    </td>
                  </tr>

                )}

              </tbody>

            </table>

          </div>

        )}

        {/* FOOTER */}

        <div className="mo-footer">

          Showing {filteredOwners.length} of {owners.length} owners

        </div>

      </div>

    </div>

  );

}

export default ManageOwners;
