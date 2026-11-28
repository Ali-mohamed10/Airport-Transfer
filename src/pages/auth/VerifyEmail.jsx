import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { VscMail, VscRefresh, VscCheck } from "react-icons/vsc";
import { useAuth } from "../../context/AuthContext";
import SEO from "../../components/seo/SEO";

const VerifyEmail = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const autoResent = location.state?.autoResent;
  const message = autoResent
    ? "A new verification link has been sent to your email."
    : "";
  const [error, setError] = useState("");

  const email = location.state?.email || currentUser?.email || "your email";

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
    <>
      <SEO 
        title="Verify Email | Airport Transfer Egypt"
        description="Verify your email address to activate your account."
        robots="noindex, nofollow"
      />
      <div className="min-h-screen bg-background2 py-12 px-4 flex justify-center items-center">
      <div 
        className="w-full max-w-md bg-background1 border border-border1 rounded-[2.5rem] p-8 md:p-10 shadow-2xl text-center animate-in fade-in zoom-in-95 duration-700"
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

        {message && (
          <div className="animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="mb-6 bg-green-500/10 border border-green-500/20 text-green-600 p-4 rounded-2xl text-sm font-bold">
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

        <div className="space-y-4">
          <button
            onClick={handleVerifiedClick}
            className="w-full bg-main hover:bg-main/90 text-white font-bold py-4 rounded-2xl shadow-lg shadow-main/20 flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <VscCheck className="text-xl" /> I've verified my email
          </button>
          
          <button
            onClick={handleResend}
            disabled={isResending || cooldown > 0}
            className="w-full bg-background2 border border-border1 text-foreground1 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 hover:scale-[1.01] active:scale-[0.99]"
          >
            {isResending ? (
              <span className="animate-spin border-2 border-foreground1 border-t-transparent rounded-full w-4 h-4"></span>
            ) : (
              <><VscRefresh /> {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend Email"}</>
            )}
          </button>
        </div>

        <p className="mt-8 text-xs text-foreground2 font-medium">
          Wrong email? <button onClick={() => navigate("/signup")} className="text-main font-bold hover:underline">Go back to Sign Up</button>
        </p>
      </div>
    </div>
    </>
  );
};

export default VerifyEmail;
