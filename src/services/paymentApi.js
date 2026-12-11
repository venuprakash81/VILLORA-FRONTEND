
import axios from "axios";

// Backend API URL
const API_BASE =
  (typeof process !== "undefined" &&
    process.env &&
    process.env.REACT_APP_API_BASE) ||
  "https://villora-backend.onrender.com/api";

// Axios instance
const api = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json",
  },
});

// Safely read JSON from localStorage
const readObject = (key) => {
  try {
    if (typeof window === "undefined") return {};
    return JSON.parse(localStorage.getItem(key) || "{}");
  } catch {
    return {};
  }
};

// Admin key must be configured by the admin.
// Do not hardcode your backend secret in frontend source code.
export const getAdminKey = () => {
  if (typeof window === "undefined") return "";
  return localStorage.getItem("adminApiKey") || "";
};

// Customer email
export const getCustomerEmail = () => {
  if (typeof window === "undefined") return "";

  return (
    localStorage.getItem("customerEmail") ||
    readObject("customer").email ||
    readObject("user").email ||
    ""
  );
};

// Owner email
export const getOwnerEmail = () => {
  if (typeof window === "undefined") return "";

  const readSession = (key) => {
    try {
      return JSON.parse(sessionStorage.getItem(key) || "{}");
    } catch {
      return {};
    }
  };

  return (
    localStorage.getItem("ownerEmail") ||
    readObject("ownerInfo").email ||
    readObject("ownerInfo").ownerEmail ||
    readSession("ownerInfo").email ||
    readSession("ownerInfo").ownerEmail ||
    readObject("owner").email ||
    readObject("owner").ownerEmail ||
    readObject("user").email ||
    ""
  );
};

// Payment settings
export const getSettings = () =>
  api.get("/payment-settings");

export const saveSettings = (data, key = getAdminKey()) =>
  api.put("/admin/payment-settings", data, {
    headers: {
      "X-Admin-Key": key,
    },
  });

// Owner profile
export const getOwnerProfile = (email) =>
  api.get(
    `/owners/profile/email/${encodeURIComponent(email)}`
  );

// Create customer payment
export const createPayment = (data) =>
  api.post("/payments/create-order", data);

// Customer payment records
export const getCustomerPayments = (email = getCustomerEmail()) =>
  api.get("/customer/payments", {
    params: { email },
  });

// Admin payment records
export const getAdminPayments = (key = getAdminKey()) =>
  api.get("/admin/payments", {
    headers: {
      "X-Admin-Key": key,
    },
  });

// Admin verifies customer payment
export const verifyPayment = (id, key = getAdminKey()) =>
  api.post(
    `/admin/payments/${id}/verify`,
    {},
    {
      headers: {
        "X-Admin-Key": key,
      },
    }
  );

// Owner marks order delivered
export const markDelivered = (
  id,
  ownerEmail = getOwnerEmail()
) =>
  api.post(
    `/owner/payments/${id}/delivered`,
    null,
    {
      params: { ownerEmail },
    }
  );

// Customer confirms order received
export const confirmReceived = (
  id,
  email = getCustomerEmail()
) =>
  api.post(
    `/customer/payments/${id}/received`,
    null,
    {
      params: { email },
    }
  );

// Admin records owner payout after actual UPI/bank transfer
export const markOwnerPaid = (
  id,
  transactionId,
  key = getAdminKey()
) =>
  api.post(
    `/admin/payments/${id}/payout`,
    { transactionId },
    {
      headers: {
        "X-Admin-Key": key,
      },
    }
  );

// Owner confirms receiving the payout
export const confirmOwnerMoneyReceived = (
  id,
  ownerEmail = getOwnerEmail()
) =>
  api.post(
    `/owner/payments/${id}/money-received`,
    null,
    {
      params: { ownerEmail },
    }
  );

// Owner payment records
export const getOwnerPayments = (
  ownerEmail = getOwnerEmail()
) =>
  api.get("/owner/payments", {
    params: { ownerEmail },
  });

// Common error handler
export const errorMessage = (error) => {
  const data = error?.response?.data;

  if (Array.isArray(data)) {
    return data.join(" | ");
  }

  if (typeof data === "string" && data.trim()) {
    return data;
  }

  return (
    data?.message ||
    data?.error ||
    error?.message ||
    "Request failed. Please try again."
  );
};

export default api;
