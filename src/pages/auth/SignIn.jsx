import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { VscMail, VscArrowRight } from "react-icons/vsc";
import PasswordInput from "../../components/common/PasswordInput";
import { sendEmailVerification } from "firebase/auth";
import { useAuth } from "../../context/AuthContext";
import SocialOptions from "../../components/auth/SocialOptions";

const SignIn = () => {
  const navigate = useNavigate();
  const { login, currentUser, logout, createProfileAfterVerification } = useAuth();
  
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.email.trim()) newErrors.email = "Email is required";
    if (!formData.password.trim()) newErrors.password = "Password is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError("");
    if (!validate()) return;
    
    setIsSubmitting(true);
    try {
      const userCredential = await login(formData.email, formData.password);
      const user = userCredential.user;
      
      // Check email verification status
      if (!user.emailVerified) {
        try {
          await sendEmailVerification(user);
        } catch (resendError) {
          console.warn("Could not auto-resend verification", resendError);
        }
        await logout();
        navigate("/verify-email", { state: { email: formData.email, autoResent: true } });
      } else {
        // Success: Handle pending profile creation if it exists
        const pendingDataString = localStorage.getItem("pendingRegistration");
        if (pendingDataString) {
          const pendingData = JSON.parse(pendingDataString);
          if (pendingData.email === user.email) {
            await createProfileAfterVerification(user, pendingData);
            localStorage.removeItem("pendingRegistration");
          }
        }
        navigate("/");
      }
    } catch (error) {
      console.error(error);
      if (error.code === "auth/user-not-found") {
        setGeneralError("No account found with this email.");
      } else if (error.code === "auth/wrong-password") {
        setGeneralError("Incorrect password. Please try again.");
      } else if (error.code === "auth/invalid-credential") {
        setGeneralError("Invalid email or password.");
      } else if (error.code === "auth/too-many-requests") {
        setGeneralError("Too many failed attempts. Please try again later.");
      } else {
        setGeneralError("Failed to sign in. Please check your credentials.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="signin-page min-h-screen bg-background2 py-12 px-4 flex justify-center items-center">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-xl bg-background1 border border-border1 rounded-[2.5rem] p-8 md:p-10 shadow-2xl"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black text-foreground1 mb-2">Welcome Back</h1>
          <p className="text-foreground2 text-sm">Sign in to manage your bookings.</p>
        </div>

        <SocialOptions onError={setGeneralError} />

        <div className="flex items-center gap-4 mb-8">
          <div className="flex-1 h-px bg-border1"></div>
          <span className="text-xs text-foreground2 uppercase tracking-widest font-bold">Or</span>
          <div className="flex-1 h-px bg-border1"></div>
        </div>

        <AnimatePresence>
          {generalError && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
              <div className="mb-6 bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-2xl text-sm font-bold">
                {generalError}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1">
            <label className="text-xs font-bold text-foreground2 px-1 uppercase tracking-wider">Email</label>
            <div className="relative">
              <VscMail className="absolute left-4 top-1/2 -translate-y-1/2 text-main text-lg z-10" />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className={`w-full bg-background2 border ${errors.email ? "border-red-500" : "border-border1"} rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-main focus:ring-2 focus:ring-main/20 transition-all text-sm`}
                placeholder="example@mail.com"
              />
            </div>
            {errors.email && <p className="text-xs text-red-500 mt-1 mb-0 pl-1">{errors.email}</p>}
          </div>

          <div>
            <PasswordInput
              value={formData.password}
              onChange={handleInputChange}
              error={errors.password}
            />
            <div className="text-right px-1 mt-1">
              <Link to="/forgot-password" size="sm" className="text-xs font-bold text-main hover:underline">
                Forgot Password?
              </Link>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-main hover:bg-main/90 text-white font-bold py-4 rounded-2xl shadow-lg shadow-main/20 flex items-center justify-center gap-2 transition-colors mt-4 disabled:opacity-50"
          >
            {isSubmitting ? (
              <span className="animate-spin border-2 border-white border-t-transparent rounded-full w-5 h-5"></span>
            ) : (
              <>
                Sign In <VscArrowRight />
              </>
            )}
          </motion.button>
        </form>

        <p className="text-center text-sm text-foreground2 mt-8">
          Don't have an account? <Link to="/signup" className="text-main font-bold hover:underline">Sign Up</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default SignIn;
