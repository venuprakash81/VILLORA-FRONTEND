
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

// Safely read JSON from storage
const readObject = (key) => {
  try {
    if (typeof window === "undefined") return {};
    return JSON.parse(localStorage.getItem(key) || "{}");
  } catch {
    return {};
  }
};

// ADMIN API KEY
export const getAdminKey = () => {
  if (typeof window === "undefined") return "";

  // Prefer the key saved most recently by AdminPayments.
  return (
    localStorage.getItem("adminKey") ||
    localStorage.getItem("adminApiKey") ||
    ""
  ).trim();
};

// ADMIN HEADERS
const adminHeaders = (key = getAdminKey()) => {
  const value = (key || "").trim();

  if (!value) {
    throw new Error("Admin API key is missing. Open Payment Settings and enter your key.");
  }

  return {
    "X-Admin-Key": value,
  };
};

// CUSTOMER EMAIL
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

// OWNER EMAIL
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

// PAYMENT SETTINGS
export const getSettings = () =>
  api.get("/payment-settings");

export const saveSettings = (data, key = getAdminKey()) =>
  api.put("/admin/payment-settings", data, {
    headers: adminHeaders(key),
  });

// OWNER PROFILE
export const getOwnerProfile = (email) =>
  api.get(
    `/owners/profile/email/${encodeURIComponent(email)}`
  );

// CREATE PAYMENT
export const createPayment = (data) =>
  api.post("/payments/create-order", data);

// CUSTOMER PAYMENTS
export const getCustomerPayments = (
  email = getCustomerEmail()
) =>
  api.get("/customer/payments", {
    params: { email },
  });

// ADMIN PAYMENTS
export const getAdminPayments = (key = getAdminKey()) =>
  api.get("/admin/payments", {
    headers: adminHeaders(key),
  });

// VERIFY CUSTOMER PAYMENT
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

// OWNER MARKS DELIVERED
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

// CUSTOMER CONFIRMS RECEIPT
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

// ADMIN RECORDS OWNER PAYOUT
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

// OWNER CONFIRMS MONEY RECEIVED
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

// OWNER PAYMENTS
export const getOwnerPayments = (
  ownerEmail = getOwnerEmail()
) =>
  api.get("/owner/payments", {
    params: { ownerEmail },
  });

// ERROR MESSAGE
export const errorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.response?.data?.detail ||
    (typeof error?.response?.data === "string"
      ? error.response.data
      : null) ||
    error?.message ||
    "Something went wrong. Please try again."
  );
};

export default api;
