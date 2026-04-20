import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { VscMail, VscRefresh, VscCheck } from "react-icons/vsc";
import { sendEmailVerification, signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../../Firebase/firebase.config";
import { useAuth } from "../../context/AuthContext";

const VerifyEmail = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isResending, setIsResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const email = location.state?.email || currentUser?.email || "your email";
  const autoResent = location.state?.autoResent;

  useEffect(() => {
    if (autoResent) {
      setMessage("A new verification link has been sent to your email.");
    }
  }, [autoResent]);

  useEffect(() => {
    let timer;
    if (cooldown > 0) {
      timer = setInterval(() => {
        setCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleResend = async () => {
    if (cooldown > 0) return;
    
    // Fallback if currentUser is null because we signed them out
    // Usually we'd need them to sign in again to send verification, 
    // but we want to avoid that if possible. 
    // Actually Firebase requires a logged in user to send verification.
    setError("Please sign in again to resend verification email if you didn't receive it.");
    navigate("/signin");
  };

  const handleVerifiedClick = () => {
    navigate("/signin");
  };

  return (
    <div className="min-h-screen bg-background2 py-12 px-4 flex justify-center items-center">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-background1 border border-border1 rounded-[2.5rem] p-8 md:p-10 shadow-2xl text-center"
      >
        <div className="w-20 h-20 bg-main/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <VscMail className="text-4xl text-main" />
        </div>
        
        <h1 className="text-2xl font-black text-foreground1 mb-4">Check Your Inbox</h1>
        
        <p className="text-foreground2 text-sm mb-6 leading-relaxed">
          We've sent a verification link to <br/>
          <strong className="text-foreground1">{email}</strong>. <br/>
          Please click the link in the email to activate your account. 
          Don't forget to check your <b>spam folder</b>.
        </p>

        <AnimatePresence>
          {message && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
              <div className="mb-6 bg-green-500/10 border border-green-500/20 text-green-600 p-4 rounded-2xl text-sm font-bold">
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

        <div className="space-y-4">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleVerifiedClick}
            className="w-full bg-main hover:bg-main/90 text-white font-bold py-4 rounded-2xl shadow-lg shadow-main/20 flex items-center justify-center gap-2 transition-colors"
          >
            <VscCheck className="text-xl" /> I've verified my email
          </motion.button>
          
          <motion.button
            whileHover={cooldown === 0 ? { scale: 1.02 } : {}}
            whileTap={cooldown === 0 ? { scale: 0.98 } : {}}
            onClick={handleResend}
            disabled={isResending || cooldown > 0}
            className="w-full bg-background2 border border-border1 text-foreground1 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            {isResending ? (
              <span className="animate-spin border-2 border-foreground1 border-t-transparent rounded-full w-4 h-4"></span>
            ) : (
              <><VscRefresh /> {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend Email"}</>
            )}
          </motion.button>
        </div>

        <p className="mt-8 text-xs text-foreground2 font-medium">
          Wrong email? <button onClick={() => navigate("/signup")} className="text-main font-bold hover:underline">Go back to Sign Up</button>
        </p>
      </motion.div>
    </div>
  );
};

export default VerifyEmail;
