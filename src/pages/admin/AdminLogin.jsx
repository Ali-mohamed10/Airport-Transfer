import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  HiOutlineMail,
  HiOutlineLockClosed,
  HiOutlineEye,
  HiOutlineEyeOff,
} from "react-icons/hi";
import { BiLogInCircle } from "react-icons/bi";
import SEO from "../../components/seo/SEO";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || "/admin/dashboard";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      console.error("Login Error:", err);
      if (
        err.code === "auth/user-not-found" ||
        err.code === "auth/wrong-password"
      ) {
        setError("Invalid email or password");
      } else if (err.code === "auth/invalid-credential") {
        setError("Invalid credentials provided");
      } else {
        setError("Failed to sign in. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <SEO 
        title="Admin Login | Airport Transfer Egypt"
        description="Admin portal login for Airport Transfer Egypt."
        robots="noindex, nofollow"
      />
      <div className="min-h-screen flex items-center justify-center bg-background1 p-4">
        <div
        className="w-full max-w-md animate-in fade-in slide-in-from-bottom-5 duration-500"
      >
        <div className="bg-whites shadow-xl rounded-2xl overflow-hidden border border-border1 dark:bg-card">
          <div className="p-8">
            <div className="text-center mb-10">
              <div
                className="inline-flex items-center justify-center w-16 h-16 bg-main/10 rounded-full mb-4 animate-in fade-in zoom-in-75 duration-700"
              >
                <BiLogInCircle className="text-main text-3xl" />
              </div>
              <h1 className="text-2xl font-bold text-foreground1 mb-2">
                Admin Portal
              </h1>
              <p className="text-foreground2 text-sm italic">
                Please sign in to manage your transfer service
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div
                  className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 p-3 rounded-lg text-sm text-center animate-in fade-in slide-in-from-top-2 duration-300"
                >
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground1 block px-1">
                  Email Address
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-foreground2 group-focus-within:text-main transition-colors">
                    <HiOutlineMail className="text-lg" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 bg-background1 border border-border1 rounded-xl text-foreground1 placeholder-foreground2 focus:outline-none focus:ring-2 focus:ring-main/20 focus:border-main transition-all duration-200 sm:text-sm"
                    placeholder="admin@example.com"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground1 block px-1">
                  Password
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-foreground2 group-focus-within:text-main transition-colors">
                    <HiOutlineLockClosed className="text-lg" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-10 pr-10 py-3 bg-background1 border border-border1 rounded-xl text-foreground1 placeholder-foreground2 focus:outline-none focus:ring-2 focus:ring-main/20 focus:border-main transition-all duration-200 sm:text-sm"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-foreground2 hover:text-main transition-colors"
                  >
                    {showPassword ? <HiOutlineEyeOff /> : <HiOutlineEye />}
                  </button>
                </div>
              </div>

              <button
                disabled={isLoading}
                type="submit"
                className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-sm text-sm font-semibold text-white bg-main hover:bg-main/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-main disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 mt-2 cursor-pointer hover:scale-[1.01] active:scale-[0.98]"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  "Login to Dashboard"
                )}
              </button>
            </form>
          </div>

          <div className="px-8 py-4 bg-background2 text-center border-t border-border1">
            <p className="text-xs text-foreground2">
              Secure Admin Access Only — IP Logged
            </p>
          </div>
        </div>
        </div>
      </div>
    </>
  );
};

export default AdminLogin;
