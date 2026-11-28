import { useState, useCallback, useMemo, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  VscMail, 
  VscPerson, 
  VscAccount, 
  VscArrowRight 
} from "react-icons/vsc";
import PasswordInput from "../../components/common/PasswordInput";
import axios from "axios";
import CustomPhoneInput from "../../components/common/CustomPhoneInput";
import { useAuth } from "../../context/AuthContext";
import { compressAndConvertToBase64 } from "../../utils/compressImage";
import SocialOptions from "../../components/auth/SocialOptions";
import SEO from "../../components/seo/SEO";
import { validatePhoneLength } from "../../utils/phoneValidation";

const SignUp = () => {
  const navigate = useNavigate();
  const { signup } = useAuth();
  
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
  });
  const [profileImage, setProfileImage] = useState(null);
  const [countryData, setCountryData] = useState(null);
  const [countryCode, setCountryCode] = useState("eg");
  
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [phoneCountry, setPhoneCountry] = useState(null);

  useEffect(() => {
    const detectCountry = async () => {
      try {
        const { data } = await axios.get("https://ipapi.co/json");
        if (data?.country_code) {
          setCountryCode(data.country_code.toLowerCase());
        }
      } catch {
        // Silently fall back to EG
      }
    };
    detectCountry();
  }, []);

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  }, [errors]);

  const handlePhoneChange = useCallback((value, countryDataFromInput) => {
    const formattedPhone = value.startsWith("+") ? value : `+${value}`;
    setFormData((prev) => ({ ...prev, phone: formattedPhone }));
    setCountryData(countryDataFromInput?.name || null);
    setPhoneCountry(countryDataFromInput || null);
    if (errors.phone) setErrors((prev) => ({ ...prev, phone: "" }));
  }, [errors.phone]);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        setErrors((prev) => ({ ...prev, image: "" }));
        const base64 = await compressAndConvertToBase64(file);
        setProfileImage(base64);
      } catch (error) {
        setErrors((prev) => ({ ...prev, image: error.message }));
      }
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.firstName.trim()) newErrors.firstName = "First name required";
    if (!formData.lastName.trim()) newErrors.lastName = "Last name required";
    if (!formData.email.match(/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/)) newErrors.email = "Invalid email";
    if (!formData.phone || !validatePhoneLength(formData.phone, phoneCountry)) {
      newErrors.phone = "Valid phone required";
    }
    if (formData.password.length < 6) newErrors.password = "Password must be at least 6 characters";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError("");
    if (!validate()) return;
    
    setIsSubmitting(true);
    try {
      await signup(formData.email, formData.password, {
        firstName: formData.firstName,
        lastName: formData.lastName,
        phoneNumber: formData.phone,
        country: countryData,
        profileImageBase64: profileImage,
      });
      
      // Store pending profile data in localStorage
      const pendingData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        phoneNumber: formData.phone,
        country: countryData,
        profileImageBase64: profileImage,
        email: formData.email, // To verify during login
      };
      localStorage.setItem("pendingRegistration", JSON.stringify(pendingData));

      // Redirect to verification screen
      navigate("/verify-email", { state: { email: formData.email } });
    } catch (error) {
      console.error(error);
      if (error.code === "auth/email-already-in-use") {
        setGeneralError("This email is already registered.");
      } else {
        setGeneralError(error.message || "Failed to create an account.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const phoneInputStyles = useMemo(() => ({
    container: "phone-input-container",
    input: `!w-full !bg-background2 !border ${errors.phone ? "!border-red-500" : "!border-border1"} !rounded-2xl !py-4 !pl-16 !pr-4 !outline-none focus-within:!border-main !transition-all !text-foreground1 !text-sm`,
    button: "!bg-transparent !border-none !left-2 !top-1/2 !-translate-y-1/2",
    dropdown: "!bg-background1 !border-border1 !text-foreground1 !rounded-xl !shadow-2xl !mt-2 !scrollbar-hide !z-50",
    search: "!bg-background2 !border-border1 !text-foreground1 !mx-2 !my-1 !rounded-lg",
  }), [errors.phone]);

  return (
    <>
      <SEO 
        title="Sign Up | Airport Transfer Egypt"
        description="Create an account to book your next airport transfer."
        robots="noindex, nofollow"
      />
      <div className="signup-page min-h-screen bg-background2 py-12 px-4 flex justify-center items-center">
        {/* Phone Input Reset Styles inline logic (can share in CSS later) */}
      <style>{`
        .phone-input-container .react-tel-input .country-list { scrollbar-width: none; -ms-overflow-style: none; }
        .phone-input-container .react-tel-input .country-list::-webkit-scrollbar { display: none; }
        .phone-input-container .react-tel-input .selected-flag { background: transparent !important; border-radius: 12px !important; }
        .phone-input-container .react-tel-input .selected-flag:hover { background: rgba(21, 114, 211, 0.05) !important; }
        .phone-input-container .react-tel-input .country-list .country:hover { background: rgba(21, 114, 211, 0.1) !important; }
        .phone-input-container .react-tel-input .country-list .country.highlight { background: rgba(21, 114, 211, 0.2) !important; }
      `}</style>

      <div 
        className="w-full max-w-xl bg-background1 border border-border1 rounded-[2.5rem] p-8 md:p-10 shadow-2xl animate-in fade-in zoom-in-95 duration-700"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black text-foreground1 mb-2">Create Account</h1>
          <p className="text-foreground2 text-sm">Join us for seamless airport transfers.</p>
        </div>

        <SocialOptions onError={setGeneralError} />

        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1 h-px bg-border1"></div>
          <span className="text-xs text-foreground2 uppercase tracking-widest font-bold">Or sign up with email</span>
          <div className="flex-1 h-px bg-border1"></div>
        </div>

        {generalError && (
          <div className="animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="mb-6 bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-2xl text-sm font-bold">
              {generalError}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Profile Image */}
          <div className="flex flex-col items-center justify-center space-y-3">
             <div className="relative w-24 h-24 rounded-full border-2 border-dashed border-border1 flex items-center justify-center overflow-hidden group cursor-pointer hover:border-main transition-colors">
               {profileImage ? (
                 <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
               ) : (
                 <VscAccount className="text-4xl text-foreground2 group-hover:text-main transition-colors" />
               )}
               <input 
                 type="file" 
                 accept="image/*" 
                 onChange={handleImageUpload}
                 className="absolute inset-0 opacity-0 cursor-pointer"
               />
             </div>
             <p className="text-xs text-foreground2 font-medium">Profile Image (Optional)</p>
             {errors.image && <p className="text-xs text-red-500 font-bold">{errors.image}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-foreground2 px-1 uppercase tracking-wider">First Name</label>
              <div className="relative">
                <VscPerson className="absolute left-4 top-1/2 -translate-y-1/2 text-main text-lg z-10" />
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  className={`w-full bg-background2 border ${errors.firstName ? "border-red-500" : "border-border1"} rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-main focus:ring-2 focus:ring-main/20 transition-all text-sm`}
                  placeholder="John"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-foreground2 px-1 uppercase tracking-wider">Last Name</label>
              <div className="relative">
                <VscPerson className="absolute left-4 top-1/2 -translate-y-1/2 text-main text-lg z-10" />
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  className={`w-full bg-background2 border ${errors.lastName ? "border-red-500" : "border-border1"} rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-main focus:ring-2 focus:ring-main/20 transition-all text-sm`}
                  placeholder="Doe"
                />
              </div>
            </div>
          </div>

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

          <CustomPhoneInput
            label="Phone"
            countryCode={countryCode}
            value={formData.phone}
            onChange={handlePhoneChange}
            error={errors.phone}
            inputStyles={phoneInputStyles}
          />

          <PasswordInput
            value={formData.password}
            onChange={handleInputChange}
            error={errors.password}
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-main hover:bg-main/90 text-white font-bold py-4 rounded-2xl shadow-lg shadow-main/20 flex items-center justify-center gap-2 transition-all mt-2 disabled:opacity-50 hover:scale-[1.01] active:scale-[0.99]"
          >
            {isSubmitting ? (
              <span className="animate-spin border-2 border-white border-t-transparent rounded-full w-5 h-5"></span>
            ) : (
              <>
                Create Account <VscArrowRight />
              </>
            )}
          </button>
        </form>

        <p className="text-center text-sm text-foreground2 mt-8">
          Already have an account? <Link to="/signin" className="text-main font-bold hover:underline">Sign In</Link>
        </p>
      </div>
    </div>
    </>
  );
};

export default SignUp;
