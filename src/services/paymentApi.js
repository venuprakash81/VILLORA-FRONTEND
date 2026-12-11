
import axios from "axios";

const API_BASE =
  (typeof process !== "undefined" &&
    process.env &&
    process.env.REACT_APP_API_BASE) ||
  "https://villora-backend.onrender.com/api";

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json",
  },
});

// Read stored JSON safely
const readObject = (key) => {
  try {
    if (typeof window === "undefined") return {};

    return JSON.parse(localStorage.getItem(key) || "{}");
  } catch {
    return {};
  }
};

// Admin API key
export const getAdminKey = () => {
  if (typeof window === "undefined") return "";

  return (
    localStorage.getItem("adminApiKey") ||
    localStorage.getItem("adminKey") ||
    ""
  ).trim();
};

// Customer email
export const getCustomerEmail = () => {
  if (typeof window === "undefined") return "";

  const customer = readObject("customer");

  return (
    localStorage.getItem("customerEmail") ||
    customer.email ||
    customer.customerEmail ||
    ""
  );
};

// Owner email
export const getOwnerEmail = () => {
  if (typeof window === "undefined") return "";

  const owner = readObject("ownerInfo");
  const ownerUser = readObject("owner");

  return (
    localStorage.getItem("ownerEmail") ||
    sessionStorage.getItem("ownerEmail") ||
    owner.email ||
    owner.ownerEmail ||
    ownerUser.email ||
    ownerUser.ownerEmail ||
    ""
  );
};

// Admin request headers
const adminHeaders = (key = getAdminKey()) => ({
  "X-Admin-Key": (key || "").trim(),
});

// Payment settings
export const getSettings = () =>
  api.get("/payment-settings");

export const saveSettings = (data, key = getAdminKey()) =>
  api.put("/admin/payment-settings", data, {
    headers: adminHeaders(key),
  });

// Owner profile
export const getOwnerProfile = (email) =>
  api.get(
    `/owners/profile/email/${encodeURIComponent(email)}`
  );

// Create payment
export const createPayment = (data) =>
  api.post("/payments/create-order", data);

// Customer payments
export const getCustomerPayments = (
  email = getCustomerEmail()
) =>
  api.get("/customer/payments", {
    params: { email },
  });

// Admin payments
export const getAdminPayments = (key = getAdminKey()) =>
  api.get("/admin/payments", {
    headers: adminHeaders(key),
  });

// Verify payment
export const verifyPayment = (
  id,
  key = getAdminKey()
) =>
  api.post(
    `/admin/payments/${id}/verify`,
    {},
    {
      headers: adminHeaders(key),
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

// Customer confirms payment received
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

// Admin marks owner payout completed
export const markOwnerPaid = (
  id,
  transactionId,
  key = getAdminKey()
) =>
  api.post(
    `/admin/payments/${id}/payout`,
    { transactionId },
    {
      headers: adminHeaders(key),
    }
  );

// Owner confirms money received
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

// Owner payments
export const getOwnerPayments = (
  ownerEmail = getOwnerEmail()
) =>
  api.get("/owner/payments", {
    params: { ownerEmail },
  });

// Error handling
export const errorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.response?.data?.detail ||
    error?.message ||
    "Something went wrong. Please try again."
  );
};

export default api;
