import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import Layout from "../layouts/Layout";
import Loader from "../components/Loader";
import { airportsData } from "../data/airportsData";

// Public Pages
const Home = lazy(() => import("../pages/Home"));
const SearchResults = lazy(() => import("../pages/SearchResults"));
const Checkout = lazy(() => import("../pages/Checkout"));
const OfferCheckout = lazy(() => import("../pages/OfferCheckout"));
const PaymentSuccess = lazy(() => import("../pages/PaymentSuccess"));
const PaymentFailed = lazy(() => import("../pages/PaymentFailed"));
const LegalPage = lazy(() => import("../pages/LegalPage"));
const OfferDetails = lazy(() => import("../pages/OfferDetails"));
const VehicleDetails = lazy(() => import("../pages/VehicleDetails"));
const OffersPage = lazy(() => import("../pages/OffersPage"));
const AirportTransferPage = lazy(() => import("../pages/AirportTransferPage"));
const PopularTransfers = lazy(() => import("../pages/PopularTransfers"));
const AboutPage = lazy(() => import("../pages/AboutPage"));
const ContactPage = lazy(() => import("../pages/ContactPage"));
const NotFound = lazy(() => import("../pages/NotFound"));

// Auth Pages
const SignUp = lazy(() => import("../pages/auth/SignUp"));
const SignIn = lazy(() => import("../pages/auth/SignIn"));
const VerifyEmail = lazy(() => import("../pages/auth/VerifyEmail"));
const ForgotPassword = lazy(() => import("../pages/auth/ForgotPassword"));
const Profile = lazy(() => import("../pages/auth/Profile"));
const ProtectedUserRoute = lazy(() => import("../components/auth/ProtectedUserRoute"));

// Admin Pages
const AdminLogin = lazy(() => import("../pages/admin/AdminLogin"));
const AdminDashboard = lazy(() => import("../pages/admin/AdminDashboard"));
const ProtectedRoute = lazy(() => import("../components/admin/ProtectedRoute"));

const withSuspense = (element) => <Suspense fallback={<Loader />}>{element}</Suspense>;

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={withSuspense(<Home />)} />
        <Route path="search-results" element={withSuspense(<SearchResults />)} />
        <Route path="checkout" element={withSuspense(<Checkout />)} />
        <Route path="offer-checkout" element={withSuspense(<OfferCheckout />)} />
        <Route path="meet-&-greet-checkout" element={withSuspense(<OfferCheckout />)} />
        <Route path="payment-success" element={withSuspense(<PaymentSuccess />)} />
        <Route path="payment-failed" element={withSuspense(<PaymentFailed />)} />
        <Route path="offer/:id" element={withSuspense(<OfferDetails />)} />
        <Route path="meet-&-greet/:id" element={withSuspense(<OfferDetails />)} />
        <Route path="vehicle/:slug" element={withSuspense(<VehicleDetails />)} />
        <Route path="offers" element={withSuspense(<OffersPage />)} />
        <Route path="meet-&-greet" element={withSuspense(<OffersPage />)} />

        {/* Data-driven SEO Airport Transfer Pages */}
        {Object.keys(airportsData).map((slug) => (
          <Route
            key={slug}
            path={slug}
            element={withSuspense(<AirportTransferPage slug={slug} />)}
          />
        ))}

        <Route path="popular-transfers" element={withSuspense(<PopularTransfers />)} />
        <Route path="about" element={withSuspense(<AboutPage />)} />
        <Route path="contact" element={withSuspense(<ContactPage />)} />

        {/* Auth Routes */}
        <Route path="signup" element={withSuspense(<SignUp />)} />
        <Route path="signin" element={withSuspense(<SignIn />)} />
        <Route path="verify-email" element={withSuspense(<VerifyEmail />)} />
        <Route path="forgot-password" element={withSuspense(<ForgotPassword />)} />
        <Route
          path="profile"
          element={withSuspense(
            <ProtectedUserRoute>
              <Profile />
            </ProtectedUserRoute>
          )}
        />

        {/* Admin Routes */}
        <Route path="admin/login" element={withSuspense(<AdminLogin />)} />
        <Route
          path="admin/dashboard"
          element={withSuspense(
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          )}
        />

        <Route path=":slug" element={withSuspense(<LegalPage />)} />
        <Route path="*" element={withSuspense(<NotFound />)} />
      </Route>
    </Routes>
  );
}
