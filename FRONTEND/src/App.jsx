import { lazy, Suspense, useEffect } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";

import Navbar from "./components/layout/Navbar/Navbar.jsx";
import Footer from "./components/layout/Footer/Footer.jsx";
import ProtectedRoute from "./components/common/ProtectedRoute/ProtectedRoute.jsx";
import CustomerChatWidget from "./components/chat/CustomerChatWidget.jsx";
import PageLoader from "./components/common/PageLoader/PageLoader.jsx";

// Eagerly loaded critical customer pages
import Home from "./pages/Home/Home.jsx";
import ProductsPage from "./pages/Products/ProductsPage.jsx";
import ProductDetailsPage from "./pages/ProductDetails/ProductDetailsPage.jsx";
import CartPage from "./pages/Cart/CartPage.jsx";
import WishlistPage from "./pages/Cart/WishlistPage.jsx";
import LoginPage from "./pages/Auth/LoginPage.jsx";
import SignupPage from "./pages/Auth/SignupPage.jsx";
import ForgotPasswordPage from "./pages/Auth/ForgotPasswordPage.jsx";
import ResetPasswordPage from "./pages/Auth/ResetPasswordPage.jsx";
import InfoPage from "./pages/Info/InfoPage.jsx";
import NotFoundPage from "./pages/NotFoundPage/NotFoundPage.jsx";

// Lazy-loaded secondary & account pages
const CheckoutPage = lazy(() => import("./pages/CheckoutPage/CheckoutPage.jsx"));
const OrderConfirmationPage = lazy(() => import("./pages/OrderConfirmationPage/OrderConfirmationPage.jsx"));
const OrdersPage = lazy(() => import("./pages/OrdersPage/OrdersPage.jsx"));
const OrderDetailsPage = lazy(() => import("./pages/OrderDetailsPage/OrderDetailsPage.jsx"));
const ProfilePage = lazy(() => import("./pages/ProfilePage/ProfilePage.jsx"));
const CustomerDashboard = lazy(() => import("./pages/CustomerDashboard/CustomerDashboard.jsx"));

// Lazy-loaded Admin Portal Chunks
const AdminLayout = lazy(() => import("./layouts/AdminLayout/AdminLayout.jsx"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard/AdminDashboard.jsx"));
const AdminProducts = lazy(() => import("./pages/AdminProducts/AdminProducts.jsx"));
const AdminOrders = lazy(() => import("./pages/AdminOrders/AdminOrders.jsx"));
const AdminChat = lazy(() => import("./pages/AdminChat/AdminChat.jsx"));
const AdminUsers = lazy(() => import("./pages/AdminUsers/AdminUsers.jsx"));
const AdminInventory = lazy(() => import("./pages/AdminInventory/AdminInventory.jsx"));
const AdminCoupons = lazy(() => import("./pages/AdminCoupons/AdminCoupons.jsx"));
const AdminReports = lazy(() => import("./pages/AdminReports/AdminReports.jsx"));
const AdminBanners = lazy(() => import("./pages/AdminBanners/AdminBanners.jsx"));
const AdminAuditLogs = lazy(() => import("./pages/AdminAuditLogs/AdminAuditLogs.jsx"));
const AdminStudioManager = lazy(() => import("./pages/AdminStudio/AdminStudioManager.jsx"));
const ServicesPage = lazy(() => import("./pages/Services/ServicesPage.jsx"));
const ArtistsPage = lazy(() => import("./pages/Artists/ArtistsPage.jsx"));
const BookAppointmentPage = lazy(() => import("./pages/Booking/BookAppointmentPage.jsx"));
const AppointmentsPage = lazy(() => import("./pages/Booking/AppointmentsPage.jsx"));
const JournalPage = lazy(() => import("./pages/Journal/JournalPage.jsx"));
const ArtistDashboard = lazy(() => import("./pages/ArtistPortal/ArtistDashboard.jsx"));

function App() {
  const location = useLocation();
  const isAdminPath = location.pathname.startsWith("/admin");

  useEffect(() => {
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [location.pathname, location.hash]);

  return (
    <>
      {!isAdminPath && <Navbar />}

      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public customer routes */}
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/google" element={<Navigate to="/login" replace />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/terms" element={<InfoPage topic="terms" />} />
          <Route path="/privacy" element={<InfoPage topic="privacy" />} />
          <Route path="/shipping" element={<InfoPage topic="shipping" />} />
          <Route path="/returns" element={<InfoPage topic="returns" />} />
          <Route path="/contact" element={<InfoPage topic="contact" />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/artists" element={<ArtistsPage />} />
          <Route path="/book" element={<BookAppointmentPage />} />
          <Route path="/journal" element={<JournalPage />} />

          {/* Customer Dashboard */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute userOnly>
                <CustomerDashboard />
              </ProtectedRoute>
            }
          />

          {/* Cart & Checkout */}
          <Route path="/cart" element={<CartPage />} />
          <Route path="/bag" element={<CartPage />} />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute userOnly>
                <CheckoutPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/order-confirmation"
            element={
              <ProtectedRoute userOnly>
                <OrderConfirmationPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute userOnly>
                <OrdersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders/:id"
            element={
              <ProtectedRoute userOnly>
                <OrderDetailsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/appointments"
            element={
              <ProtectedRoute userOnly>
                <AppointmentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/artist"
            element={
              <ProtectedRoute artistOnly>
                <ArtistDashboard />
              </ProtectedRoute>
            }
          />

          {/* Dedicated Production Admin Portal with Layout */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="inventory" element={<AdminInventory />} />
            <Route path="coupons" element={<AdminCoupons />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="banners" element={<AdminBanners />} />
            <Route path="studio" element={<AdminStudioManager />} />
            <Route path="chat" element={<AdminChat />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="audit-logs" element={<AdminAuditLogs />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>

      {!isAdminPath && <CustomerChatWidget />}
      {!isAdminPath && <Footer />}
    </>
  );
}

export default App;
