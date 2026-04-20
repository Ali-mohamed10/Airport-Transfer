import { Routes, Route, useLocation } from "react-router-dom";
import Layout from "./layouts/Layout";
import { lazy, Suspense, useEffect } from "react";
import Loader from "./components/Loader";

const Home = lazy(() => import("./pages/Home"));
const SearchResults = lazy(() => import("./pages/SearchResults"));
const Checkout = lazy(() => import("./pages/Checkout"));
const PaymentSuccess = lazy(() => import("./pages/PaymentSuccess"));
const PaymentFailed = lazy(() => import("./pages/PaymentFailed"));
const LegalPage = lazy(() => import("./pages/LegalPage"));
const OfferDetails = lazy(() => import("./pages/OfferDetails"));
const OffersPage = lazy(() => import("./pages/OffersPage"));

// Auth Pages
const SignUp = lazy(() => import("./pages/auth/SignUp"));
const SignIn = lazy(() => import("./pages/auth/SignIn"));
const VerifyEmail = lazy(() => import("./pages/auth/VerifyEmail"));
const ForgotPassword = lazy(() => import("./pages/auth/ForgotPassword"));
const Profile = lazy(() => import("./pages/auth/Profile"));
const ProtectedUserRoute = lazy(
  () => import("./components/auth/ProtectedUserRoute"),
);

// Admin Pages
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const ProtectedRoute = lazy(() => import("./components/admin/ProtectedRoute"));
const NotFound = lazy(() => import("./pages/NotFound"));

function ScrollToTopOnRouteChange() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    // If there's a hash (like #about), let the hash link handle the scrolling
    if (hash) return;
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname, hash]);

  return null;
}

import { useSEO } from "./hooks/useSEO";

const App = () => {
  useSEO(); // Apply Dynamic SEO Settings

  return (
    <>
      <ScrollToTopOnRouteChange />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route
            index
            element={
              <Suspense fallback={<Loader />}>
                <Home />
              </Suspense>
            }
          />
          <Route
            path="search-results"
            element={
              <Suspense fallback={<Loader />}>
                <SearchResults />
              </Suspense>
            }
          />
          <Route
            path="checkout"
            element={
              <Suspense fallback={<Loader />}>
                <Checkout />
              </Suspense>
            }
          />
          <Route
            path="payment-success"
            element={
              <Suspense fallback={<Loader />}>
                <PaymentSuccess />
              </Suspense>
            }
          />
          <Route
            path="payment-failed"
            element={
              <Suspense fallback={<Loader />}>
                <PaymentFailed />
              </Suspense>
            }
          />

          <Route
            path="offer/:id"
            element={
              <Suspense fallback={<Loader />}>
                <OfferDetails />
              </Suspense>
            }
          />
          <Route
            path="offers"
            element={
              <Suspense fallback={<Loader />}>
                <OffersPage />
              </Suspense>
            }
          />

          {/* Auth Routes */}
          <Route
            path="signup"
            element={
              <Suspense fallback={<Loader />}>
                <SignUp />
              </Suspense>
            }
          />
          <Route
            path="signin"
            element={
              <Suspense fallback={<Loader />}>
                <SignIn />
              </Suspense>
            }
          />
          <Route
            path="verify-email"
            element={
              <Suspense fallback={<Loader />}>
                <VerifyEmail />
              </Suspense>
            }
          />
          <Route
            path="forgot-password"
            element={
              <Suspense fallback={<Loader />}>
                <ForgotPassword />
              </Suspense>
            }
          />
          <Route
            path="profile"
            element={
              <Suspense fallback={<Loader />}>
                <ProtectedUserRoute>
                  <Profile />
                </ProtectedUserRoute>
              </Suspense>
            }
          />

          {/* Admin Routes moved inside Layout */}
          <Route
            path="admin/login"
            element={
              <Suspense fallback={<Loader />}>
                <AdminLogin />
              </Suspense>
            }
          />
          <Route
            path="admin/dashboard"
            element={
              <Suspense fallback={<Loader />}>
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              </Suspense>
            }
          />
          <Route
            path=":slug"
            element={
              <Suspense fallback={<Loader />}>
                <LegalPage />
              </Suspense>
            }
          />
          <Route
            path="*"
            element={
              <Suspense fallback={<Loader />}>
                <NotFound />
              </Suspense>
            }
          />
        </Route>
      </Routes>
    </>
  );
};

export default App;
