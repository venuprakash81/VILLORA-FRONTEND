import axios from "axios";

const API_BASE =
  (typeof process !== "undefined" && process.env && process.env.REACT_APP_API_BASE) ||
  "https://villora-backend.onrender.com/api";

const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" }
});

const readObject = (key) => {
  try { return JSON.parse(localStorage.getItem(key) || "{}"); }
  catch { return {}; }
};

export const getOwnerEmail = () => {
  const readSession = (key) => {
    try { return JSON.parse(sessionStorage.getItem(key) || "{}"); }
    catch { return {}; }
  };
  return localStorage.getItem("ownerEmail") ||
    readObject("ownerInfo").email || readObject("ownerInfo").ownerEmail ||
    readSession("ownerInfo").email || readSession("ownerInfo").ownerEmail ||
    readObject("owner").email || readObject("user").email || "";
};

export const getCustomerEmail = () =>
  localStorage.getItem("customerEmail") ||
  readObject("customer").email ||
  readObject("user").email ||
  "";

export const ownerOrders = (email) => api.get("/owner/orders", { params: { email } });
export const customerOrders = (email) => api.get("/customer/orders", { params: { email } });
export const acceptOrder = (id, email) => api.post(`/owner/orders/${id}/accept`, null, { params: { email } });
export const rejectOrder = (id, email) => api.post(`/owner/orders/${id}/reject`, null, { params: { email } });
export const startDelivery = (id, email) => api.post(`/owner/orders/${id}/start-delivery`, null, { params: { email } });
export const updateLocation = (id, email, latitude, longitude) =>
  api.post(`/owner/orders/${id}/location`, { latitude, longitude }, { params: { email } });
export const markDelivered = (id, email) => api.post(`/owner/orders/${id}/delivered`, null, { params: { email } });
export const trackOrder = (id, email) => api.get(`/orders/${id}/tracking`, { params: { customerEmail: email } });
export const customerNotifications = (email) => api.get("/customer/notifications", { params: { email } });

export default api;
