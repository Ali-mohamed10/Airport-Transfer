import { createContext, useContext, useState, useEffect } from "react";
import { collection, doc, getDoc, onSnapshot, query, where, orderBy, limit } from "firebase/firestore";
import { db } from "../config/firebase";
import { getCached, setCached } from "../utils/firestoreCache";

const FirestoreContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useFirestore = () => useContext(FirestoreContext);

// Default booking labels (used as fallback)
const DEFAULT_BOOKING_LABELS = {
  pickupLocation: "Pick-up location", dropoffLocation: "Drop-off location",
  pickupDate: "Pickup Date", pickupTime: "Pickup Time", addReturn: "Add Return Trip?",
  returnDate: "Return Date", returnTime: "Return Time", flightNumber: "Flight Number",
  people: "People", luggage: "Luggage (Bags)", extraWaiting: "Extra Waiting Time",
  submitButton: "Search Available Vehicles", clearButton: "Clear Form"
};

export const FirestoreProvider = ({ children }) => {
  // Initialize state from cache for instant first-paint
  const [vehicles, setVehicles] = useState(() => getCached('vehicles') || []);
  const [extrasConfig, setExtrasConfig] = useState(() => getCached('extrasConfig') || null);
  const [returnDiscount, setReturnDiscount] = useState(() => getCached('returnDiscount') || null);
  const [bookingLabels, setBookingLabels] = useState(() => getCached('bookingLabels') || DEFAULT_BOOKING_LABELS);
  const [siteSettings, setSiteSettings] = useState(() => getCached('siteSettings') || {});
  const [siteContent, setSiteContent] = useState(() => getCached('siteContent') || {});
  const [sectionsMeta, setSectionsMeta] = useState(() => getCached('sectionsMeta') || {});
  const [heroData, setHeroData] = useState(() => getCached('heroData') || null);
  const [logoData, setLogoData] = useState(() => getCached('logoData') || { text: "V E G Y P T", image: null, imageDark: null });
  const [offers, setOffers] = useState(() => getCached('offers') || []);
  const [reviews, setReviews] = useState(() => getCached('reviews') || []);

  // Two-tier loading: criticalLoading for above-the-fold content
  const hasCriticalCache = !!(getCached('heroData') && getCached('logoData') && getCached('vehicles'));
  const [criticalLoading, setCriticalLoading] = useState(!hasCriticalCache);
  const [globalLoading, setGlobalLoading] = useState(true);

  useEffect(() => {
    let activeVehiclesUnsub = () => {};
    let extrasUnsub = () => {};
    let returnDiscountUnsub = () => {};
    let bookingLabelsUnsub = () => {};
    let siteSettingsUnsub = () => {};
    let siteContentUnsub = () => {};
    let sectionsMetaUnsub = () => {};
    let heroUnsub = () => {};
    let logoUnsub = () => {};
    let offersUnsub = () => {};
    let reviewsUnsub = () => {};
    const userPhotoUnsubs = new Map();

    // --- Critical data flags (above-the-fold) ---
    let hLoaded = false;
    let lLoaded = false;
    let vLoaded = false;
    let bLoaded = false;

    // --- Non-critical data flags ---
    let eLoaded = false;
    let rLoaded = false;
    let sLoaded = false;
    let scLoaded = false;
    let smLoaded = false;
    let oLoaded = false;
    let revLoaded = false;

    const checkCriticalLoading = () => {
      if (hLoaded && lLoaded && vLoaded && bLoaded) {
        setCriticalLoading(false);
      }
    };

    const checkGlobalLoading = () => {
      if (hLoaded && lLoaded && vLoaded && bLoaded &&
          eLoaded && rLoaded && sLoaded && scLoaded && smLoaded && oLoaded && revLoaded) {
        setGlobalLoading(false);
      }
    };

    try {
      // ==========================================
      // CRITICAL DATA (above-the-fold, load first)
      // ==========================================

      // 1. Hero Data
      heroUnsub = onSnapshot(doc(db, "heroSection", "main-hero"), (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setHeroData(data);
          setCached('heroData', data);
        }
        hLoaded = true; checkCriticalLoading(); checkGlobalLoading();
      }, () => { hLoaded = true; checkCriticalLoading(); checkGlobalLoading(); });

      // 2. Logo Data
      logoUnsub = onSnapshot(doc(db, "settings", "logo_settings"), (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setLogoData(data);
          setCached('logoData', data);
        }
        lLoaded = true; checkCriticalLoading(); checkGlobalLoading();
      }, () => { lLoaded = true; checkCriticalLoading(); checkGlobalLoading(); });

      // 3. Vehicles
      const qV = query(collection(db, "vehicleTypes"), where("active", "==", true));
      activeVehiclesUnsub = onSnapshot(qV, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setVehicles(data);
        setCached('vehicles', data);
        vLoaded = true; checkCriticalLoading(); checkGlobalLoading();
      }, () => { vLoaded = true; checkCriticalLoading(); checkGlobalLoading(); });

      // 4. Booking Labels
      bookingLabelsUnsub = onSnapshot(doc(db, "adminSettings", "bookingFormLabels"), (docSnap) => {
        const labels = docSnap.exists() ? { ...DEFAULT_BOOKING_LABELS, ...docSnap.data() } : DEFAULT_BOOKING_LABELS;
        setBookingLabels(labels);
        setCached('bookingLabels', labels);
        bLoaded = true; checkCriticalLoading(); checkGlobalLoading();
      }, () => { bLoaded = true; checkCriticalLoading(); checkGlobalLoading(); });

      // ==========================================
      // NON-CRITICAL DATA (below-the-fold)
      // Deferred to prioritize critical rendering path
      // ==========================================
      const loadNonCritical = () => {
        // 5. Equipment Extras
        extrasUnsub = onSnapshot(doc(db, "adminSettings", "equipmentExtras"), (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            setExtrasConfig(data);
            setCached('extrasConfig', data);
          }
          eLoaded = true; checkGlobalLoading();
        }, () => { eLoaded = true; checkGlobalLoading(); });

      // 6. Return Discount
      returnDiscountUnsub = onSnapshot(doc(db, "settings", "returnDiscount"), (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setReturnDiscount(data);
          setCached('returnDiscount', data);
        }
        rLoaded = true; checkGlobalLoading();
      }, () => { rLoaded = true; checkGlobalLoading(); });

      // 7. Site Settings (Sections Meta Data)
      siteSettingsUnsub = onSnapshot(collection(db, "siteSettings"), (snapshot) => {
        const settings = {};
        snapshot.docs.forEach(doc => { settings[doc.id] = doc.data(); });
        setSiteSettings(settings);
        setCached('siteSettings', settings);
        sLoaded = true; checkGlobalLoading();
      }, () => { sLoaded = true; checkGlobalLoading(); });

      // 8. Site Content (About, Hero, Why Choose Us, etc.)
      siteContentUnsub = onSnapshot(collection(db, "siteContent"), (snapshot) => {
        const content = {};
        snapshot.docs.forEach(doc => { content[doc.id] = doc.data(); });
        setSiteContent(content);
        setCached('siteContent', content);
        scLoaded = true; checkGlobalLoading();
      }, () => { scLoaded = true; checkGlobalLoading(); });

      // 9. Offers
      const qO = query(collection(db, "offers"), orderBy("createdAt", "desc"));
      offersUnsub = onSnapshot(qO, (snapshot) => {
        const data = snapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          .filter(o => o.type !== "meet-&-greet");
        setOffers(data);
        setCached('offers', data);
        oLoaded = true; checkGlobalLoading();
      }, () => { oLoaded = true; checkGlobalLoading(); });

      // 10. Approved Reviews (with real-time user photo updates)
      const qR = query(
        collection(db, "reviews"),
        where("status", "==", "approved"),
        orderBy("createdAt", "desc"),
        limit(20)
      );

      // Track user photo unsubs for cleanup is declared at top of useEffect

      const fetchAndSetReviews = async (snapshot) => {
        const reviewsData = snapshot.docs.map((reviewDoc) => {
          const data = reviewDoc.data();
          return { id: reviewDoc.id, ...data };
        });

        // Collect unique userIds from reviews
        const userIds = [...new Set(
          reviewsData.filter((r) => r.userId).map((r) => r.userId)
        )];

        // Fetch current photos for all users
        const userPhotos = {};
        await Promise.all(
          userIds.map(async (uid) => {
            try {
              const userSnap = await getDoc(doc(db, "users", uid));
              if (userSnap.exists() && userSnap.data().profileImageBase64) {
                userPhotos[uid] = userSnap.data().profileImageBase64;
              }
            } catch (err) {
              console.error("Error fetching user photo:", err);
            }
          })
        );

        // Apply photos to reviews
        const enrichedReviews = reviewsData.map((r) => ({
          ...r,
          userPhoto: (r.userId && userPhotos[r.userId]) || r.userPhoto,
        }));

        setReviews(enrichedReviews);
        revLoaded = true; checkGlobalLoading();

        // Set up real-time listeners on each user doc for photo changes
        userIds.forEach((uid) => {
          if (userPhotoUnsubs.has(uid)) return; // already listening
          const unsub = onSnapshot(doc(db, "users", uid), (userSnap) => {
            const newPhoto = userSnap.exists()
              ? userSnap.data().profileImageBase64 || null
              : null;
            setReviews((prev) =>
              prev.map((r) =>
                r.userId === uid ? { ...r, userPhoto: newPhoto } : r
              )
            );
          });
          userPhotoUnsubs.set(uid, unsub);
        });
      };

      reviewsUnsub = onSnapshot(qR, fetchAndSetReviews, () => {
        revLoaded = true; checkGlobalLoading();
      });

      // 11. Sections Meta (Vehicles Section)
      sectionsMetaUnsub = onSnapshot(collection(db, "sectionsMeta"), (snapshot) => {
        const meta = {};
        snapshot.docs.forEach(doc => { meta[doc.id] = doc.data(); });
        setSectionsMeta(meta);
        setCached('sectionsMeta', meta);
        smLoaded = true; checkGlobalLoading();
      }, () => { smLoaded = true; checkGlobalLoading(); });
      
      }; // end loadNonCritical

      // Defer non-critical load by 1.5s or until requestIdleCallback to speed up initial paint
      if ('requestIdleCallback' in window) {
        window.requestIdleCallback(() => setTimeout(loadNonCritical, 500));
      } else {
        setTimeout(loadNonCritical, 1500);
      }

    } catch (error) {
      console.error("Firestore Context Error:", error);
      queueMicrotask(() => {
        setCriticalLoading(false);
        setGlobalLoading(false);
      });
    }

    return () => {
      activeVehiclesUnsub(); extrasUnsub(); returnDiscountUnsub();
      bookingLabelsUnsub(); siteSettingsUnsub(); siteContentUnsub();
      sectionsMetaUnsub(); heroUnsub(); logoUnsub(); offersUnsub(); reviewsUnsub();
      userPhotoUnsubs.forEach((unsub) => unsub());
      userPhotoUnsubs.clear();
    };
  }, []);

  const value = {
    vehicles,
    extrasConfig,
    returnDiscount,
    bookingLabels,
    siteSettings,
    siteContent,
    sectionsMeta,
    heroData,
    logoData,
    offers,
    reviews,
    criticalLoading,
    globalLoading,
  };

  return (
    <FirestoreContext.Provider value={value}>
      {children}
    </FirestoreContext.Provider>
  );
};
