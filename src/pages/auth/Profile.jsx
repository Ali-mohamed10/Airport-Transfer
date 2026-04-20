import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  VscPerson,
  VscMail,
  VscAccount,
  VscSave,
  VscClose,
  VscTrash,
} from "react-icons/vsc";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../../Firebase/firebase.config";
import { useAuth } from "../../context/AuthContext";
import CustomPhoneInput from "../../components/common/CustomPhoneInput";
import Loader from "../../components/Loader";
import { compressAndConvertToBase64 } from "../../utils/compressImage";

const Profile = () => {
  const { currentUser, userProfile, isAdmin, isEditor, loading } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
  });

  const [profileImage, setProfileImage] = useState(null);
  const [countryData, setCountryData] = useState(null);
  const [countryCode, setCountryCode] = useState("eg");

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [generalError, setGeneralError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setFormData({
        firstName: userProfile.firstName || "",
        lastName: userProfile.lastName || "",
        phone: userProfile.phoneNumber || "",
      });
      setProfileImage(userProfile.profileImageBase64);
      setCountryData(userProfile.country);
      if (userProfile.country) {
        // Attempt to find country code logic (or default to current detect logic)
      }
    }
  }, [userProfile]);

  if (loading) return <Loader />;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handlePhoneChange = (value, countryDataFromInput) => {
    const formattedPhone = value.startsWith("+") ? value : `+${value}`;
    setFormData((prev) => ({ ...prev, phone: formattedPhone }));
    setCountryData(countryDataFromInput?.name || null);
    if (errors.phone) setErrors((prev) => ({ ...prev, phone: "" }));
  };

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
    if (formData.phone && formData.phone.length < 8)
      newErrors.phone = "Valid phone required if provided";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage("");
    setGeneralError("");
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const docRef = doc(db, "users", currentUser.uid);
      await updateDoc(docRef, {
        firstName: formData.firstName,
        lastName: formData.lastName,
        fullName: `${formData.firstName} ${formData.lastName}`,
        phoneNumber: formData.phone,
        country: countryData,
        profileImageBase64: profileImage,
      });

      setMessage("Profile updated successfully!");
      setIsEditing(false);
      // userProfile in AuthContext might not refresh automatically unless we fetch again or mutate.
      // But typically onAuthStateChanged only fires on auth state, not Firestore updates.
      // To strictly follow rules, we update UI with local states.
    } catch (error) {
      console.error("Error updating profile", error);
      setGeneralError("Failed to update profile. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const cancelEdit = () => {
    if (userProfile) {
      setFormData({
        firstName: userProfile.firstName || "",
        lastName: userProfile.lastName || "",
        phone: userProfile.phoneNumber || "",
      });
      setProfileImage(userProfile.profileImageBase64);
      setCountryData(userProfile.country);
    }
    setErrors({});
    setIsEditing(false);
  };

  const phoneInputStyles = useMemo(
    () => ({
      container: "phone-input-container",
      input: `!w-full !bg-background2 !border ${errors.phone ? "!border-red-500" : "!border-border1"} !rounded-2xl !py-4 !pl-16 !pr-4 !outline-none focus-within:!border-main !transition-all !text-foreground1 !text-sm`,
      button: "!bg-transparent !border-none !left-2 !top-1/2 !-translate-y-1/2",
      dropdown:
        "!bg-background1 !border-border1 !text-foreground1 !rounded-xl !shadow-2xl !mt-2 !scrollbar-hide",
      search:
        "!bg-background2 !border-border1 !text-foreground1 !mx-2 !my-1 !rounded-lg",
    }),
    [errors.phone],
  );

  return (
    <div className="min-h-screen bg-background2 py-12 px-4 flex justify-center items-start pt-24">
      <style>{`
        .phone-input-container .react-tel-input .country-list { scrollbar-width: none; -ms-overflow-style: none; }
        .phone-input-container .react-tel-input .country-list::-webkit-scrollbar { display: none; }
        .phone-input-container .react-tel-input .selected-flag { background: transparent !important; border-radius: 12px !important; }
        .phone-input-container .react-tel-input .selected-flag:hover { background: rgba(21, 114, 211, 0.05) !important; }
        .phone-input-container .react-tel-input .country-list .country:hover { background: rgba(21, 114, 211, 0.1) !important; }
        .phone-input-container .react-tel-input .country-list .country.highlight { background: rgba(21, 114, 211, 0.2) !important; }
      `}</style>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-2xl bg-background1 border border-border1 rounded-[2.5rem] p-8 md:p-10 shadow-2xl"
      >
        <div className="flex flex-wrap gap-4 justify-between items-center mb-8 pb-6 border-b border-border1">
          <div>
            <h1 className="text-3xl font-black text-foreground1">
              Your Profile
            </h1>
            <p className="text-foreground2 text-sm mt-1">
              Manage your account information
            </p>
          </div>
          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="px-4 py-2 bg-main/10 text-main hover:bg-main/20 font-bold rounded-xl transition-colors"
            >
              Edit Profile
            </button>
          )}
        </div>

        <AnimatePresence>
          {message && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <div className="mb-6 bg-green-500/10 border border-green-500/20 text-green-600 p-4 rounded-2xl text-sm font-bold">
                {message}
              </div>
            </motion.div>
          )}
          {generalError && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <div className="mb-6 bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-2xl text-sm font-bold">
                {generalError}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSave} className="space-y-6">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="relative shrink-0">
              <div className="relative w-28 h-28 rounded-full border-2 border-dashed border-border1 flex items-center justify-center overflow-hidden group">
                {profileImage ? (
                  <img
                    src={profileImage}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <VscAccount className="text-5xl text-foreground2" />
                )}
                {isEditing && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                    <span className="text-white text-xs font-bold uppercase tracking-tighter">
                      Update
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                  </div>
                )}
              </div>
              {isEditing && profileImage && (
                <button
                  type="button"
                  onClick={() => setProfileImage(null)}
                  className="absolute -top-3 -right-1 cursor-pointer bg-red-500 text-white p-1.5 rounded-full shadow-lg hover:bg-red-600 transition-all hover:scale-110 z-20"
                  title="Remove Image"
                >
                  <VscTrash className="text-xl" />
                </button>
              )}

              {/* Role Badge */}
              {(isAdmin || isEditor) && (
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap">
                  <span className={`px-3 py-1 rounded-full text-sm font-black uppercase tracking-widest shadow-sm border ${
                    isEditor 
                      ? "bg-purple-500/10 border-purple-500/20 text-purple-500" 
                      : "bg-main/10 border-main/20 text-main"
                  }`}>
                    {isEditor ? "Editor" : "Admin"}
                  </span>
                </div>
              )}
            </div>

            <div className="flex-1 space-y-4 w-full">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-foreground2 px-1 uppercase tracking-wider">
                    First Name
                  </label>
                  <div className="relative">
                    <VscPerson className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground2 text-lg z-10" />
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className={`w-full bg-background2 border ${errors.firstName ? "border-red-500" : "border-border1"} rounded-2xl py-3 pl-12 pr-4 outline-none ${isEditing ? "focus:border-main focus:ring-2 focus:ring-main/20 text-foreground1" : "opacity-70 text-foreground2 cursor-not-allowed"} transition-all text-sm`}
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-foreground2 px-1 uppercase tracking-wider">
                    Last Name
                  </label>
                  <div className="relative">
                    <VscPerson className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground2 text-lg z-10" />
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className={`w-full bg-background2 border ${errors.lastName ? "border-red-500" : "border-border1"} rounded-2xl py-3 pl-12 pr-4 outline-none ${isEditing ? "focus:border-main focus:ring-2 focus:ring-main/20 text-foreground1" : "opacity-70 text-foreground2 cursor-not-allowed"} transition-all text-sm`}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-border1">
            <div className="space-y-1">
              <label className="text-xs font-bold text-foreground2 px-1 uppercase tracking-wider">
                Email (Read Only)
              </label>
              <div className="relative">
                <VscMail className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground2 text-lg z-10" />
                <input
                  type="email"
                  value={userProfile?.email || ""}
                  disabled
                  className="w-full bg-background2 border border-border1 rounded-2xl py-3 pl-12 pr-4 outline-none opacity-50 text-foreground2 cursor-not-allowed text-sm"
                />
              </div>
            </div>

            <div className={isEditing ? "" : "opacity-70 pointer-events-none"}>
              <CustomPhoneInput
                label="Phone Number"
                countryCode={countryCode}
                value={formData.phone}
                onChange={handlePhoneChange}
                error={errors.phone}
                inputStyles={phoneInputStyles}
              />
            </div>
          </div>
          <div className="pt-4 border-t border-border1">
            <label className="text-xs font-bold text-foreground2 px-1 uppercase tracking-wider">
              Account Created
            </label>
            <div className="font-semibold text-foreground1 px-1">
              {userProfile?.createdAt?.seconds
                ? new Date(
                    userProfile.createdAt.seconds * 1000,
                  ).toLocaleDateString("en-GB")
                : "Recently"}
            </div>
          </div>

          {isEditing && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-4 pt-6 border-t border-border1 mt-8"
            >
              <button
                type="button"
                onClick={cancelEdit}
                disabled={isSubmitting}
                className="flex-1 px-6 py-4 rounded-2xl font-bold bg-background2 border border-border1 text-foreground1 hover:bg-background1 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 px-6 py-4 rounded-2xl font-bold bg-main text-white hover:bg-main/90 shadow-lg shadow-main/20 flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span className="animate-spin border-2 border-white border-t-transparent rounded-full w-5 h-5"></span>
                ) : (
                  <>
                    <VscSave className="text-lg" /> Save Changes
                  </>
                )}
              </button>
            </motion.div>
          )}
        </form>
      </motion.div>
    </div>
  );
};

export default Profile;
