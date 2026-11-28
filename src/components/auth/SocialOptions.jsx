import { useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import { FaApple } from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";

const SocialOptions = ({ onError }) => {
  const navigate = useNavigate();
  const { signInWithGoogle, signInWithApple } = useAuth();

  const handleGoogleSignIn = async () => {
    try {
      if (onError) onError("");
      await signInWithGoogle();
      navigate("/");
    } catch (error) {
      console.error("Google sign in error:", error);
      if (onError) onError(error.message || "Google sign in failed.");
    }
  };

  const handleAppleSignIn = async () => {
    try {
      if (onError) onError("");
      await signInWithApple();
      navigate("/");
    } catch (error) {
      console.error("Apple sign in error:", error);
      if (error.code === 'auth/popup-closed-by-user') {
        if (onError) onError("Sign in cancelled.");
      } else {
        if (onError) onError(error.message || "Apple sign in failed.");
      }
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
      <button 
        onClick={handleGoogleSignIn}
        type="button"
        className="flex items-center justify-center gap-2 bg-background2 hover:bg-main/5 border border-border1 hover:border-main/50 text-foreground1 font-bold py-3 px-4 rounded-2xl transition-all"
      >
        <FcGoogle size={24} className="w-6 h-6 shrink-0" />
        <span className="text-xs md:text-sm whitespace-nowrap">Continue with Google</span>
      </button>

      <button 
        onClick={handleAppleSignIn}
        type="button"
        className="flex items-center justify-center gap-2 bg-black hover:bg-black/90 text-white font-bold py-3 px-4 rounded-2xl transition-all"
      >
        <FaApple size={24} className="w-6 h-6 shrink-0 text-white fill-current" />
        <span className="text-xs md:text-sm whitespace-nowrap">Continue with Apple</span>
      </button>
    </div>
  );
};

export default SocialOptions;
