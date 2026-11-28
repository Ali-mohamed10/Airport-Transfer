import { useState } from "react";
import { Link } from "react-router-dom";
import { VscMail, VscArrowRight, VscArrowLeft } from "react-icons/vsc";
import { useAuth } from "../../context/AuthContext";
import SEO from "../../components/seo/SEO";

const ForgotPassword = () => {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return setError("Please enter your email.");
    
    try {
      setMessage("");
      setError("");
      setLoading(true);
      await resetPassword(email);
      setMessage("Password reset link has been sent to your email. Please check your inbox and spam folder.");
    } catch (err) {
      console.error(err);
      if (err.code === "auth/user-not-found") {
        setError("Email not found. Please make sure you entered the correct email.");
      } else if (err.code === "auth/invalid-email") {
        setError("Invalid email format.");
      } else if (err.code === "auth/too-many-requests") {
        setError("Too many requests. Please try again later.");
      } else {
        setError("Failed to send reset email. Please try again later.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO 
        title="Forgot Password | Airport Transfer Egypt"
        description="Reset your account password."
        robots="noindex, nofollow"
      />
      <div className="min-h-screen bg-background2 py-12 px-4 flex justify-center items-center">
      <div 
        className="w-full max-w-md bg-background1 border border-border1 rounded-[2.5rem] p-8 md:p-10 shadow-2xl animate-in fade-in zoom-in-95 duration-700"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black text-foreground1 mb-2">Reset Password</h1>
          <p className="text-foreground2 text-sm">Enter your email to receive a reset link.</p>
        </div>

        {message && (
          <div className="animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="mb-6 bg-green-500/10 border border-green-500/20 text-green-600 p-4 rounded-2xl text-sm font-bold leading-relaxed">
              {message}
            </div>
          </div>
        )}
        {error && (
          <div className="animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="mb-6 bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-2xl text-sm font-bold">
              {error}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-1">
            <label className="text-xs font-bold text-foreground2 px-1 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <VscMail className="absolute left-4 top-1/2 -translate-y-1/2 text-main text-lg z-10" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-background2 border border-border1 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-main focus:ring-2 focus:ring-main/20 transition-all text-sm"
                placeholder="example@mail.com"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !!message}
            className="w-full bg-main hover:bg-main/90 text-white font-bold py-4 rounded-2xl shadow-lg shadow-main/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50 hover:scale-[1.01] active:scale-[0.99]"
          >
            {loading ? (
              <span className="animate-spin border-2 border-white border-t-transparent rounded-full w-5 h-5"></span>
            ) : (
              <>
                Send Reset Link <VscArrowRight />
              </>
            )}
          </button>
        </form>

        <div className="text-center mt-8">
          <Link to="/signin" className="inline-flex items-center gap-2 text-sm text-foreground2 hover:text-main font-bold transition-colors">
            <VscArrowLeft /> Back to Sign In
          </Link>
        </div>
      </div>
    </div>
    </>
  );
};

export default ForgotPassword;
