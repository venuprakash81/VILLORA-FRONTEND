
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Home Pages
import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Help from "./pages/Help";

// Authentication
import CustomerRegister from "./pages/CustomerRegister";
import OwnerRegister from "./pages/OwnerRegister";
import AdminRegister from "./pages/AdminRegister";
import CustomerLogin from "./pages/CustomerLogin";
import OwnerLogin from "./pages/OwnerLogin";
import AdminLogin from "./pages/AdminLogin";

// Dashboards
import CustomerDashboard from "./pages/CustomerDashboard";
import OwnerDashboard from "./pages/OwnerDashboard";
import AdminDashboard from "./pages/AdminDashboard";

// Owner Management
import AddProduct from "./pages/AddProduct";
import OwnerProducts from "./pages/OwnerProducts";
import OwnerInventory from "./pages/OwnerInventory";
import OwnerCategories from "./pages/OwnerCategories";
import AllCustomers from "./pages/AllCustomers";
import OwnerSettings from "./pages/OwnerSettings";
import OwnerOrders from "./pages/OwnerOrders";
import OwnerDelivery from "./pages/OwnerDelivery";

// Customer Shopping
import MyCart from "./pages/MyCart";
import Checkout from "./pages/Checkout";
import CustomerProducts from "./pages/CustomerProducts";
import CustomerProductDetails from "./pages/CustomerProductDetails";
import MyOrders from "./pages/MyOrders";
import CustomerOrders from "./pages/CustomerOrders";
import CustomerSettings from "./pages/CustomerSettings";

// Admin Management
import AdminCustomers from "./pages/AdminCustomers";
import ManageOwners from "./pages/ManageOwners";
import AllProducts from "./pages/AllProducts";
import AdminProfile from "./pages/AdminProfile";
import AdminOrders from "./pages/AdminOrders";

// Delivery and Notifications
import CustomerTracking from "./pages/CustomerTracking";
import Notifications from "./pages/Notifications";

// Payment Management
import CustomerPayment from "./pages/CustomerPayment";
import AdminPayments from "./pages/AdminPayments";
import OwnerPayments from "./pages/OwnerPayments";


function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* HOME */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/help" element={<Help />} />

        {/* REGISTRATION */}
        <Route
          path="/customer/register"
          element={<CustomerRegister />}
        />

        <Route
          path="/shop/register"
          element={<OwnerRegister />}
        />

        <Route
          path="/admin-register123321"
          element={<AdminRegister />}
        />

        {/* LOGIN */}
        <Route
          path="/customer/login"
          element={<CustomerLogin />}
        />

        <Route
          path="/login"
          element={<CustomerLogin />}
        />

        <Route
          path="/owner-login"
          element={<OwnerLogin />}
        />

        <Route
          path="/owner/login"
          element={<OwnerLogin />}
        />

        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />

        {/* DASHBOARDS */}
        <Route
          path="/customer/dashboard"
          element={<CustomerDashboard />}
        />

        <Route
          path="/owner/dashboard"
          element={<OwnerDashboard />}
        />

        <Route
          path="/admin-dashboard"
          element={<AdminDashboard />}
        />

        {/* OWNER PRODUCT MANAGEMENT */}
        <Route
          path="/owner/add-product"
          element={<AddProduct />}
        />

        <Route
          path="/owner/products"
          element={<OwnerProducts />}
        />

        <Route
          path="/owner/inventory"
          element={<OwnerInventory />}
        />

        <Route
          path="/owner/categories"
          element={<OwnerCategories />}
        />

        <Route
          path="/owner/customers"
          element={<AllCustomers />}
        />

        <Route
          path="/owner/profile"
          element={<OwnerSettings />}
        />

        {/* CUSTOMER SHOPPING */}
        <Route
          path="/customer/cart"
          element={<MyCart />}
        />

        <Route
          path="/customer/checkout"
          element={<Checkout />}
        />

        <Route
          path="/customer/products"
          element={<CustomerProducts />}
        />

        <Route
          path="/products"
          element={<CustomerProducts />}
        />

        <Route
          path="/shops"
          element={<CustomerProducts />}
        />

        <Route
          path="/all-shops"
          element={<CustomerProducts />}
        />

        <Route
          path="/categories"
          element={<CustomerProducts />}
        />

        <Route
          path="/location"
          element={<CustomerProducts />}
        />

        <Route
          path="/customer/product-details"
          element={<CustomerProductDetails />}
        />

        {/* EXISTING CUSTOMER ORDER PAGE */}
        <Route
          path="/customer/orders"
          element={<MyOrders />}
        />

        {/* ADDITIONAL PAYMENT ORDER PAGE */}
        <Route
          path="/customer/payment-orders"
          element={<CustomerOrders />}
        />

        <Route
          path="/customer/profile"
          element={<CustomerSettings />}
        />

        {/* OWNER ORDERS */}
        <Route
          path="/owner/manage-orders"
          element={<OwnerOrders />}
        />

        <Route
          path="/owner/orders"
          element={<OwnerOrders />}
        />

        {/* OWNER DELIVERY */}
        <Route
          path="/owner/deliveries"
          element={<OwnerDelivery />}
        />

        {/* CUSTOMER TRACKING */}
        <Route
          path="/customer/track-order"
          element={<CustomerTracking />}
        />

        <Route
          path="/customer/track-order/:id"
          element={<CustomerTracking />}
        />

        <Route
          path="/customer/tracking/:id"
          element={<CustomerTracking />}
        />

        {/* CUSTOMER NOTIFICATIONS */}
        <Route
          path="/customer/notifications"
          element={<Notifications />}
        />

        {/* ADMIN MANAGEMENT */}
        <Route
          path="/admin/customers"
          element={<AdminCustomers />}
        />

        <Route
          path="/admin/shop-owners"
          element={<ManageOwners />}
        />

        <Route
          path="/admin/products"
          element={<AllProducts />}
        />

        <Route
          path="/admin/settings"
          element={<AdminProfile />}
        />

        <Route
          path="/admin/orders"
          element={<AdminOrders />}
        />

        {/* PAYMENT PAGES */}
        <Route
          path="/customer/payment"
          element={<CustomerPayment />}
        />

        <Route
          path="/admin/payments"
          element={<AdminPayments />}
        />

        <Route
          path="/owner/earnings"
          element={<OwnerPayments />}
        />
        

      </Routes>
    </BrowserRouter>
  );
}

export default App;
