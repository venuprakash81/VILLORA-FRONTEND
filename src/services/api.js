
import axios from "axios";

const API_BASE =
  (
    typeof process !== "undefined" &&
    process.env &&
    process.env.REACT_APP_API_BASE
  ) ||
  "https://villora-backend.onrender.com/api";

const api = axios.create({
  baseURL: API_BASE.replace(/\/+$/, ""),
  headers: {
    "Content-Type": "application/json"
  }
});

const readObject = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key) || "{}");
  } catch {
    return {};
  }
};

const readSession = (key) => {
  try {
    return JSON.parse(sessionStorage.getItem(key) || "{}");
  } catch {
    return {};
  }
};

export const getOwnerEmail = () => {
  return (
    localStorage.getItem("ownerEmail") ||
    readObject("ownerInfo").email ||
    readObject("ownerInfo").ownerEmail ||
    readSession("ownerInfo").email ||
    readSession("ownerInfo").ownerEmail ||
    readObject("owner").email ||
    readObject("user").email ||
    ""
  ).trim();
};

export const getCustomerEmail = () => {
  return (
    localStorage.getItem("customerEmail") ||
    readObject("customer").email ||
    readObject("user").email ||
    ""
  ).trim();
};

const resolveOwnerEmail = (email) => {
  return (email || getOwnerEmail()).trim();
};

// OWNER ORDERS
export const ownerOrders = (email) =>
  api.get("/owner/orders", {
    params: {
      email: resolveOwnerEmail(email)
    }
  });

// CUSTOMER ORDERS
export const customerOrders = (email) =>
  api.get("/customer/orders", {
    params: { email }
  });

// ACCEPT ORDER
export const acceptOrder = (id, email) =>
  api.post(`/owner/orders/${id}/accept`, null, {
    params: {
      email: resolveOwnerEmail(email)
    }
  });

// REJECT ORDER
export const rejectOrder = (id, email) =>
  api.post(`/owner/orders/${id}/reject`, null, {
    params: {
      email: resolveOwnerEmail(email)
    }
  });

// START DELIVERY
export const startDelivery = (id, email) =>
  api.post(`/owner/orders/${id}/start-delivery`, null, {
    params: {
      email: resolveOwnerEmail(email)
    }
  });

// UPDATE DELIVERY LOCATION
// Supports:
// updateLocation(id, { latitude, longitude })
// updateLocation(id, email, latitude, longitude)

export const updateLocation = (
  id,
  emailOrCoordinates,
  latitude,
  longitude
) => {
  let email;
  let location;

  if (
    emailOrCoordinates &&
    typeof emailOrCoordinates === "object"
  ) {
    email = getOwnerEmail();
    location = emailOrCoordinates;
  } else {
    email = resolveOwnerEmail(emailOrCoordinates);
    location = {
      latitude,
      longitude
    };
  }

  return api.post(
    `/owner/orders/${id}/location`,
    {
      latitude: location.latitude,
      longitude: location.longitude
    },
    {
      params: { email }
    }
  );
};

// MARK ORDER DELIVERED
export const markDelivered = (id, email) =>
  api.post(`/owner/orders/${id}/delivered`, null, {
    params: {
      email: resolveOwnerEmail(email)
    }
  });

// TRACK ORDER
export const trackOrder = (id, email) =>
  api.get(`/orders/${id}/tracking`, {
    params: {
      customerEmail: email
    }
  });

// CUSTOMER NOTIFICATIONS
export const customerNotifications = (email) =>
  api.get("/customer/notifications", {
    params: { email }
  });

export default api;
