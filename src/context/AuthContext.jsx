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
import { doc, getDoc, setDoc, updateDoc, onSnapshot, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../config/firebase";
import { clearBookingSession } from "../utils/sessionUtils";

const AuthContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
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

const ADMIN_EMAILS = import.meta.env.VITE_ADMIN_EMAIL?.split(",").map(e => e.trim().toLowerCase()) || [];
const EDITOR_EMAILS = import.meta.env.VITE_EDITOR_EMAILS?.split(",").map(e => e.trim().toLowerCase()) || [];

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
    
    // Defer the redirect check so it doesn't block the initial React render
    setTimeout(checkRedirect, 1000);
    
    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      const userEmail = user?.email?.trim().toLowerCase();
      setIsAdmin(!!(userEmail && ADMIN_EMAILS.includes(userEmail)));
      setIsEditor(!!(userEmail && EDITOR_EMAILS.includes(userEmail)));
      
      if (user) {
        const docRef = doc(db, "users", user.uid);

        try {
          // Ensure Firestore profile exists for every authenticated user
          const docSnap = await getDoc(docRef);
          if (!docSnap.exists()) {
            const providerData = user.providerData?.[0];
            const providerName = providerData?.providerId?.includes("google")
              ? "google"
              : providerData?.providerId?.includes("apple.com")
              ? "apple"
              : "email";
            await syncUserProfile(user, providerName);
          }

          unsubscribeSnapshot = onSnapshot(docRef, async (docSnap) => {
             if (docSnap.exists()) {
               const data = docSnap.data();
               setUserProfile(data);
               const dbRole = data.role?.toLowerCase();
               const envAdmin = !!(userEmail && ADMIN_EMAILS.includes(userEmail));
               const envEditor = !!(userEmail && EDITOR_EMAILS.includes(userEmail));
               const firestoreAdmin = dbRole === "admin" || data.isAdmin === true;
               const firestoreEditor = dbRole === "editor" || data.isEditor === true;

               setIsAdmin(!!(envAdmin || firestoreAdmin));
               setIsEditor(!!(envEditor || firestoreEditor));

               // Sync env-based admin/editor status to Firestore if not already set
               // This ensures Firestore rules and other clients see the correct role
               if (envAdmin && !firestoreAdmin) {
                 try {
                   await updateDoc(docRef, { role: "admin", isAdmin: true, isEditor: false });
                 } catch (e) {
                   console.error("Failed to sync admin status to Firestore:", e);
                 }
               } else if (envEditor && !firestoreEditor && !envAdmin && !firestoreAdmin) {
                 try {
                   await updateDoc(docRef, { role: "editor", isEditor: true, isAdmin: false });
                 } catch (e) {
                   console.error("Failed to sync editor status to Firestore:", e);
                 }
               }
             } else {
               setUserProfile(null);
               setIsAdmin(!!(userEmail && ADMIN_EMAILS.includes(userEmail)));
               setIsEditor(!!(userEmail && EDITOR_EMAILS.includes(userEmail)));
             }
             setLoading(false);
          }, (error) => {
             console.error("Error fetching user profile stream:", error);
             setUserProfile(null);
             setIsAdmin(!!(userEmail && ADMIN_EMAILS.includes(userEmail)));
             setIsEditor(!!(userEmail && EDITOR_EMAILS.includes(userEmail)));
             setLoading(false);
          });
        } catch (error) {
          console.error("Error syncing or loading user profile:", error);
          setUserProfile(null);
          setIsAdmin(!!(userEmail && ADMIN_EMAILS.includes(userEmail)));
          setIsEditor(!!(userEmail && EDITOR_EMAILS.includes(userEmail)));
          setLoading(false);
        }
      } else {
        setUserProfile(null);
        setIsAdmin(false);
        setIsEditor(false);
        if (unsubscribeSnapshot) unsubscribeSnapshot();
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeSnapshot) unsubscribeSnapshot();
    };
  }, []);

  const login = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const signup = async (email, password, additionalData) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Create profile in Firestore immediately using the provided signup details
    try {
      const docRef = doc(db, "users", user.uid);
      const firstName = additionalData?.firstName || "User";
      const lastName = additionalData?.lastName || "";
      const profileData = {
        profileImageBase64: additionalData?.profileImageBase64 || null,
        firstName,
        lastName,
        fullName: `${firstName} ${lastName}`.trim(),
        email: user.email,
        phoneNumber: additionalData?.phoneNumber || null,
        country: additionalData?.country || null,
        provider: "email",
        createdAt: serverTimestamp(),
      };
      await setDoc(docRef, profileData);
    } catch (dbError) {
      console.error("Error creating profile in signup:", dbError);
    }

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
      createdAt: docSnap.exists() ? (docSnap.data()?.createdAt || serverTimestamp()) : serverTimestamp(),
    };
    await setDoc(docRef, profileData, { merge: true });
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
      {children}
    </AuthContext.Provider>
  );
};
