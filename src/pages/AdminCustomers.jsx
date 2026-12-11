
import React, { useEffect, useState } from "react";
import axios from "axios";

import {
  Users,
  Search,
  Phone,
  Mail,
  MapPin,
  Eye,
  RefreshCw,
  X,
  UserRound,
  Trash2,
  CheckCircle
} from "lucide-react";

import "./AllCustomers.css";

const API = "https://villora-backend.onrender.com/api/customers";
const SERVER = "https://villora-backend.onrender.com";

function AllCustomers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [selected, setSelected] = useState(null);

  // LOAD CUSTOMERS
  const loadCustomers = async () => {
    try {
      setLoading(true);

      const response = await axios.get(`${API}/all`);

      setCustomers(
        Array.isArray(response.data) ? response.data : []
      );

    } catch (error) {
      console.error("Customer loading error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to load customers. Check backend connection."
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  // CUSTOMER IMAGE
  const getPhoto = (url) => {
    if (!url) return null;

    return url.startsWith("http")
      ? url
      : `${SERVER}${url.startsWith("/") ? "" : "/"}${url}`;
  };

  // SEARCH CUSTOMERS
  const filteredCustomers = customers.filter((customer) =>
    [
      customer.id,
      customer.fullName,
      customer.email,
      customer.phone,
      customer.address
    ].some((value) =>
      String(value || "")
        .toLowerCase()
        .includes(search.trim().toLowerCase())
    )
  );

  // VIEW CUSTOMER
  const viewCustomer = (customer) => {
    setSelected(customer);
  };

  // CLOSE MODAL
  const closeModal = () => {
    setSelected(null);
  };

  // DELETE CUSTOMER
  const deleteCustomer = async (customer) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to remove ${customer.fullName || "this customer"}?`
    );

    if (!confirmDelete) return;

    try {
      setDeletingId(customer.id);

      await axios.delete(`${API}/${customer.id}`);

      setCustomers((prev) =>
        prev.filter((item) => item.id !== customer.id)
      );

      if (selected?.id === customer.id) {
        closeModal();
      }

      alert("Customer removed successfully!");

    } catch (error) {
      console.error("Customer delete error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to remove customer."
      );

    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="all-customers">

      {/* HEADER */}
      <div className="ac-header">

        <div>
          <span className="ac-eyebrow">
            VILORA ADMIN PORTAL
          </span>

          <h1>Customer Management</h1>

          <p>
            View, monitor and manage all registered customers.
          </p>
        </div>

        <button
          className="ac-refresh"
          onClick={loadCustomers}
          disabled={loading}
        >
          <RefreshCw
            size={17}
            className={loading ? "ac-spin" : ""}
          />
          Refresh
        </button>

      </div>

      {/* STATISTICS */}
      <div className="ac-stats">

        <div className="ac-stat-card">

          <div className="ac-stat-icon">
            <Users size={25} />
          </div>

          <div>
            <p>Total Customers</p>
            <h2>{customers.length}</h2>
          </div>

        </div>

        <div className="ac-stat-card">

          <div className="ac-stat-icon active-icon">
            <CheckCircle size={25} />
          </div>

          <div>
            <p>Search Results</p>
            <h2>{filteredCustomers.length}</h2>
          </div>

        </div>

      </div>

      {/* SEARCH */}
      <div className="ac-search">

        <Search size={20} />

        <input
          type="text"
          placeholder="Search by name, email, phone or address..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            title="Clear search"
          >
            <X size={18} />
          </button>
        )}

      </div>

      {/* CUSTOMER TABLE */}
      <div className="ac-table-card">

        <div className="ac-table-heading">

          <div>
            <h2>All Customers</h2>
            <p>Registered VILORA customer directory</p>
          </div>

          <span>
            {filteredCustomers.length} Customers
          </span>

        </div>

        {loading ? (

          <div className="ac-message">
            <RefreshCw size={27} className="ac-spin" />
            <p>Loading customers...</p>
          </div>

        ) : filteredCustomers.length === 0 ? (

          <div className="ac-message">
            <Users size={38} />
            <h3>No customers found</h3>
            <p>
              {search
                ? "Try searching with another keyword."
                : "No customers have registered yet."}
            </p>
          </div>

        ) : (

          <div className="ac-table-scroll">

            <table className="ac-table">

              <thead>
                <tr>
                  <th>ID</th>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Contact</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {filteredCustomers.map((customer) => (

                  <tr key={customer.id}>

                    <td>
                      #{customer.id}
                    </td>

                    {/* CUSTOMER */}
                    <td>
                      <div className="ac-person">

                        {customer.photoUrl ? (

                          <img
                            src={getPhoto(customer.photoUrl)}
                            alt={customer.fullName || "Customer"}
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />

                        ) : (

                          <div className="ac-avatar">
                            <UserRound size={20} />
                          </div>

                        )}

                        <strong>
                          {customer.fullName || "Unnamed Customer"}
                        </strong>

                      </div>
                    </td>

                    {/* EMAIL */}
                    <td>
                      {customer.email || "—"}
                    </td>

                    {/* PHONE */}
                    <td>
                      {customer.phone || "—"}
                    </td>

                    {/* CONTACT */}
                    <td>
                      <div className="ac-contact">

                        {customer.phone && (
                          <a
                            href={`tel:${customer.phone}`}
                            className="ac-call"
                            title="Call customer"
                          >
                            <Phone size={17} />
                          </a>
                        )}

                        {customer.email && (
                          <a
                            href={`mailto:${customer.email}`}
                            className="ac-email"
                            title="Email customer"
                          >
                            <Mail size={17} />
                          </a>
                        )}

                      </div>
                    </td>

                    {/* ACTIONS */}
                    <td>
                      <div className="ac-actions">

                        <button
                          className="ac-view"
                          title="View Customer"
                          onClick={() => viewCustomer(customer)}
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          className="ac-delete"
                          title="Delete Customer"
                          onClick={() => deleteCustomer(customer)}
                          disabled={deletingId === customer.id}
                        >
                          {deletingId === customer.id ? (
                            <RefreshCw size={16} className="ac-spin" />
                          ) : (
                            <Trash2 size={16} />
                          )}
                        </button>

                      </div>
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

      {/* VIEW CUSTOMER MODAL */}
      {selected && (

        <div
          className="ac-overlay"
          onClick={closeModal}
        >

          <div
            className="ac-modal"
            onClick={(e) => e.stopPropagation()}
          >

            {/* MODAL HEADER */}
            <div className="ac-modal-header">

              <div>
                <span>CUSTOMER INFORMATION</span>
                <h2>Customer Details</h2>
              </div>

              <button
                type="button"
                onClick={closeModal}
                title="Close"
              >
                <X size={22} />
              </button>

            </div>

            {/* PROFILE */}
            <div className="ac-profile">

              {selected.photoUrl ? (

                <img
                  src={getPhoto(selected.photoUrl)}
                  alt={selected.fullName || "Customer"}
                />

              ) : (

                <div className="ac-modal-avatar">
                  <UserRound size={35} />
                </div>

              )}

              <h3>
                {selected.fullName || "Customer"}
              </h3>

              <p>
                Customer ID: #{selected.id}
              </p>

              <span className="ac-customer-badge">
                <CheckCircle size={14} />
                Registered Customer
              </span>

            </div>

            {/* DETAILS */}
            <div className="ac-details">

              <div>
                <Mail size={18} />

                <section>
                  <small>Email Address</small>
                  <strong>
                    {selected.email || "Not provided"}
                  </strong>
                </section>
              </div>

              <div>
                <Phone size={18} />

                <section>
                  <small>Phone Number</small>
                  <strong>
                    {selected.phone || "Not provided"}
                  </strong>
                </section>
              </div>

              <div>
                <MapPin size={18} />

                <section>
                  <small>Address</small>
                  <strong>
                    {selected.address || "Not provided"}
                  </strong>
                </section>
              </div>

              <div>
                <MapPin size={18} />

                <section>
                  <small>Coordinates</small>
                  <strong>
                    {selected.latitude ?? "—"},{" "}
                    {selected.longitude ?? "—"}
                  </strong>
                </section>
              </div>

              <div>
                <Users size={18} />

                <section>
                  <small>Registered On</small>
                  <strong>
                    {selected.createdAt
                      ? new Date(selected.createdAt).toLocaleDateString()
                      : "Not available"}
                  </strong>
                </section>
              </div>

            </div>

            {/* MODAL ACTIONS */}
            <div className="ac-modal-actions">

              {selected.phone && (
                <a
                  href={`tel:${selected.phone}`}
                  className="ac-modal-call"
                >
                  <Phone size={17} />
                  Call Customer
                </a>
              )}

              {selected.email && (
                <a
                  href={`mailto:${selected.email}`}
                  className="ac-modal-email"
                >
                  <Mail size={17} />
                  Email Customer
                </a>
              )}

              <button
                className="ac-modal-delete"
                onClick={() => deleteCustomer(selected)}
                disabled={deletingId === selected.id}
              >
                {deletingId === selected.id ? (
                  <RefreshCw size={17} className="ac-spin" />
                ) : (
                  <Trash2 size={17} />
                )}

                Remove Customer
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default AllCustomers;
