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
  UserRound
} from "lucide-react";

import "./AllCustomers.css";

const API = "https://villora-backend.onrender.com/api/customers/all";
const SERVER = "https://villora-backend.onrender.com";

function AllCustomers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const response = await axios.get(API);
      setCustomers(response.data);
    } catch (error) {
      console.error("Error loading customers:", error);
      alert("Unable to load customers. Check backend connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const filteredCustomers = customers.filter(customer =>
    [
      customer.id,
      customer.fullName,
      customer.email,
      customer.phone,
      customer.address
    ].some(value =>
      String(value || "").toLowerCase().includes(search.toLowerCase())
    )
  );

  const getPhoto = (url) => {
    if (!url) return null;
    return url.startsWith("http")
      ? url
      : `${SERVER}${url.startsWith("/") ? "" : "/"}${url}`;
  };

  return (
    <div className="all-customers">

      <div className="ac-header">
        <div>
          <span>VILORA OWNER</span>
          <h1>All Customers</h1>
          <p>View and contact all registered customers.</p>
        </div>

        <button className="ac-refresh" onClick={loadCustomers}>
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="ac-stats">
        <div className="ac-stat-icon">
          <Users size={28} />
        </div>
        <div>
          <p>Total Customers</p>
          <h2>{customers.length}</h2>
        </div>
      </div>

      <div className="ac-search">
        <Search size={20} />
        <input
          type="text"
          placeholder="Search customers by name, email, phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {search && (
          <button onClick={() => setSearch("")}>
            <X size={18} />
          </button>
        )}
      </div>

      <div className="ac-table-card">

        <div className="ac-table-heading">
          <div>
            <h2>Customer Directory</h2>
            <p>All registered VILORA customers</p>
          </div>
          <span>{filteredCustomers.length} Customers</span>
        </div>

        {loading ? (
          <div className="ac-message">Loading customers...</div>
        ) : filteredCustomers.length === 0 ? (
          <div className="ac-message">
            <Users size={35} />
            <h3>No customers found</h3>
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
                  <th>Address</th>
                  <th>Contact</th>
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.map(customer => (
                  <tr key={customer.id}>
                    <td>#{customer.id}</td>

                    <td>
                      <div className="ac-person">
                        {customer.photoUrl ? (
                          <img
                            src={getPhoto(customer.photoUrl)}
                            alt={customer.fullName}
                          />
                        ) : (
                          <div className="ac-avatar">
                            <UserRound size={20} />
                          </div>
                        )}
                        <strong>{customer.fullName}</strong>
                      </div>
                    </td>

                    <td>{customer.email}</td>
                    <td>{customer.phone}</td>
                    <td className="ac-address">
                      {customer.address || "Not provided"}
                    </td>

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

                    <td>
                      <button
                        className="ac-view"
                        onClick={() => setSelected(customer)}
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <div className="ac-overlay" onClick={() => setSelected(null)}>
          <div className="ac-modal" onClick={e => e.stopPropagation()}>

            <div className="ac-modal-header">
              <div>
                <span>CUSTOMER INFORMATION</span>
                <h2>Customer Details</h2>
              </div>

              <button onClick={() => setSelected(null)}>
                <X size={22} />
              </button>
            </div>

            <div className="ac-profile">
              {selected.photoUrl ? (
                <img src={getPhoto(selected.photoUrl)} alt={selected.fullName} />
              ) : (
                <div className="ac-modal-avatar">
                  <UserRound size={35} />
                </div>
              )}

              <h3>{selected.fullName}</h3>
              <p>Customer ID: #{selected.id}</p>
            </div>

            <div className="ac-details">
              <div>
                <Mail size={18} />
                <section>
                  <small>Email</small>
                  <strong>{selected.email || "Not provided"}</strong>
                </section>
              </div>

              <div>
                <Phone size={18} />
                <section>
                  <small>Phone</small>
                  <strong>{selected.phone || "Not provided"}</strong>
                </section>
              </div>

              <div>
                <MapPin size={18} />
                <section>
                  <small>Address</small>
                  <strong>{selected.address || "Not provided"}</strong>
                </section>
              </div>

              <div>
                <MapPin size={18} />
                <section>
                  <small>Coordinates</small>
                  <strong>
                    {selected.latitude ?? "—"}, {selected.longitude ?? "—"}
                  </strong>
                </section>
              </div>
            </div>

            <div className="ac-modal-actions">
              {selected.phone && (
                <a href={`tel:${selected.phone}`}>
                  <Phone size={17} /> Call Customer
                </a>
              )}

              {selected.email && (
                <a href={`mailto:${selected.email}`}>
                  <Mail size={17} /> Send Email
                </a>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default AllCustomers;
