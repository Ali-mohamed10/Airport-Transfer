import { createContext, useContext, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup,
  OAuthProvider,
  signInWithRedirect,
  getRedirectResult,
} from "firebase/auth";
import { doc, getDoc, setDoc, onSnapshot, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../Firebase/firebase.config";
import { clearBookingSession } from "../utils/sessionUtils";

const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

const syncUserProfile = async (user, provider) => {
  if (!user) return;
  const docRef = doc(db, "users", user.uid);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    const nameParts = user.displayName ? user.displayName.split(" ") : ["", ""];
    const firstName = nameParts[0] || "User";
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(" ") : "";
    
    const profileData = {
      profileImageBase64: user.photoURL || null,
      firstName: firstName,
      lastName: lastName,
      fullName: user.displayName || `${firstName} ${lastName}`,
      email: user.email,
      phoneNumber: user.phoneNumber || null,
      country: null,
      provider: provider || "social",
      createdAt: serverTimestamp(),
    };
    await setDoc(docRef, profileData);
  }
};

const ADMIN_EMAILS = import.meta.env.VITE_ADMIN_EMAIL?.split(",") || [];
const EDITOR_EMAILS = import.meta.env.VITE_EDITOR_EMAILS?.split(",") || [];

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isEditor, setIsEditor] = useState(false);

  useEffect(() => {
    let unsubscribeSnapshot = null;

    const checkRedirect = async () => {
      try {
        const result = await getRedirectResult(auth);
        if (result && result.user) {
          const providerId = result.providerId || (result.credential ? result.credential.providerId : "");
          const providerName = providerId.includes('google') ? 'google' : providerId.includes('apple') ? 'apple' : 'social';
          await syncUserProfile(result.user, providerName);
        }
      } catch (error) {
        console.error("Redirect sign in error:", error);
      }
    };
    checkRedirect();
    
    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      setIsAdmin(user?.email && ADMIN_EMAILS.includes(user.email));
      setIsEditor(user?.email && EDITOR_EMAILS.includes(user.email));
      
      if (user) {
        const docRef = doc(db, "users", user.uid);
        unsubscribeSnapshot = onSnapshot(docRef, (docSnap) => {
           if (docSnap.exists()) {
             setUserProfile(docSnap.data());
           } else {
             setUserProfile(null);
           }
        }, (error) => {
           console.error("Error fetching user profile stream:", error);
           setUserProfile(null);
        });
      } else {
        setUserProfile(null);
        if (unsubscribeSnapshot) unsubscribeSnapshot();
      }
      
      setLoading(false);
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeSnapshot) unsubscribeSnapshot();
    };
  }, []);

  const login = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const signup = async (email, password) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Send email verification
    await sendEmailVerification(user);

    // Sign out immediately
    await signOut(auth);
    
    return userCredential;
  };

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const userCredential = await signInWithPopup(auth, provider);
      await syncUserProfile(userCredential.user, "google");
      return userCredential;
    } catch (error) {
      if (error.code === 'auth/popup-blocked' || error.code === 'auth/cancelled-popup-request') {
        return signInWithRedirect(auth, provider);
      }
      console.error("Google sign in error:", error);
      throw error;
    }
  };

  const signInWithApple = async () => {
    const provider = new OAuthProvider('apple.com');
    provider.addScope('email');
    provider.addScope('name');
    
    try {
      const userCredential = await signInWithPopup(auth, provider);
      await syncUserProfile(userCredential.user, "apple");
      return userCredential;
    } catch (error) {
      if (error.code === 'auth/popup-blocked' || error.code === 'auth/cancelled-popup-request') {
        return signInWithRedirect(auth, provider);
      }
      console.error("Apple sign in error:", error);
      throw error;
    }
  };

  const logout = () => {
    clearBookingSession();
    return signOut(auth);
  };

  const resendVerification = async () => {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
    }
  };

  const createProfileAfterVerification = async (user, additionalData) => {
    const docRef = doc(db, "users", user.uid);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      const firstName = additionalData?.firstName || user.displayName?.split(" ")[0] || "User";
      const lastName = additionalData?.lastName || user.displayName?.split(" ").slice(1).join(" ") || "";
      
      const profileData = {
        profileImageBase64: additionalData?.profileImageBase64 || null,
        firstName,
        lastName,
        fullName: `${firstName} ${lastName}`.trim(),
        email: user.email,
        phoneNumber: additionalData?.phoneNumber || user.phoneNumber || null,
        country: additionalData?.country || null,
        provider: "email",
        createdAt: serverTimestamp(),
      };
      await setDoc(docRef, profileData);
    }
  };

  const resetPassword = (email) => {
    return sendPasswordResetEmail(auth, email);
  };

  const value = {
    currentUser,
    userProfile,
    isAdmin,
    isEditor,
    login,
    signup,
    createProfileAfterVerification,
    resendVerification,
    resetPassword,
    signInWithGoogle,
    signInWithApple,
    logout,
    loading,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
