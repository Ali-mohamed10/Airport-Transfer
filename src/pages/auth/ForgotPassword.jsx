import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { VscMail, VscArrowRight, VscArrowLeft } from "react-icons/vsc";
import { useAuth } from "../../context/AuthContext";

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
    <div className="min-h-screen bg-background2 py-12 px-4 flex justify-center items-center">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-background1 border border-border1 rounded-[2.5rem] p-8 md:p-10 shadow-2xl"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black text-foreground1 mb-2">Reset Password</h1>
          <p className="text-foreground2 text-sm">Enter your email to receive a reset link.</p>
        </div>

        <AnimatePresence>
          {message && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
              <div className="mb-6 bg-green-500/10 border border-green-500/20 text-green-600 p-4 rounded-2xl text-sm font-bold leading-relaxed">
                {message}
              </div>
            </motion.div>
          )}
          {error && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
              <div className="mb-6 bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-2xl text-sm font-bold">
                {error}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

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

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            type="submit"
            disabled={loading || !!message}
            className="w-full bg-main hover:bg-main/90 text-white font-bold py-4 rounded-2xl shadow-lg shadow-main/20 flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            {loading ? (
              <span className="animate-spin border-2 border-white border-t-transparent rounded-full w-5 h-5"></span>
            ) : (
              <>
                Send Reset Link <VscArrowRight />
              </>
            )}
          </motion.button>
        </form>

        <div className="text-center mt-8">
          <Link to="/signin" className="inline-flex items-center gap-2 text-sm text-foreground2 hover:text-main font-bold transition-colors">
            <VscArrowLeft /> Back to Sign In
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default ForgotPassword;
