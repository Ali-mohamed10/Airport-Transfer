import { useState, useEffect } from "react";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db } from "../Firebase/firebase.config";
import { useAuth } from "../context/AuthContext";
import {
  deleteOffer,
  getOffersSectionData,
  deleteOffersSection,
} from "../services/offersService";
import OfferModal from "../components/admin/OfferModal";
import OffersSectionEditModal from "../components/admin/OffersSectionEditModal";
import OfferCard from "../components/OfferCard";
import OffersHeader from "../components/OffersHeader";
import { HiTag } from "react-icons/hi";

const CACHE_KEY = "offersSectionDataCache";

const Offers = () => {
  const { isAdmin } = useAuth();
  const [offers, setOffers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState(null);
  const [modalMode, setModalMode] = useState("view");
  const [loading, setLoading] = useState(true);
  const [isSectionEditModalOpen, setIsSectionEditModalOpen] = useState(false);

  // Section Meta Data (Heading, Badge, etc.)
  const [sectionData, setSectionData] = useState(() => {
    const cached = localStorage.getItem(CACHE_KEY);
    return cached ? JSON.parse(cached) : null;
  });
  const [sectionLoading, setSectionLoading] = useState(!sectionData);

  const fetchSectionData = async () => {
    try {
      const data = await getOffersSectionData();
      if (data) {
        setSectionData(data);
        localStorage.setItem(CACHE_KEY, JSON.stringify(data));
      }
    } catch (err) {
      console.error("Error loading offers section data:", err);
    } finally {
      setSectionLoading(false);
    }
  };

  useEffect(() => {
    fetchSectionData();
  }, [isAdmin]);

  const handleDeleteSection = async () => {
    if (window.confirm("Are you sure you want to hide the Offers Section?")) {
      try {
        await deleteOffersSection();
        fetchSectionData();
      } catch (err) {
        alert("Failed to hide section");
      }
    }
  };

  useEffect(() => {
    const q = query(collection(db, "offers"), orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const offersData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setOffers(offersData);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching offers:", error);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  const handleAddClick = () => {
    setEditingOffer(null);
    setModalMode("add");
    setIsModalOpen(true);
  };

  const handleEditClick = (offer) => {
    setEditingOffer(offer);
    setModalMode("edit");
    setIsModalOpen(true);
  };

  const handleDeleteClick = async (id) => {
    if (window.confirm("Are you sure you want to delete this offer?")) {
      try {
        await deleteOffer(id);
      } catch (err) {
        alert("Failed to delete offer");
      }
    }
  };

  // Show section if it's active OR if there are offers.
  // If it's inactive AND the user is not an admin, hide it.
  if (!sectionLoading && sectionData?.isActive === false && !isAdmin) {
    return null;
  }

  // If there are no offers and it's not loading, we still want to show the header
  // and the "No offers" message to everyone, unless the whole section is disabled.
  // So we remove the old guard: if (!loading && offers.length === 0 && !isAdmin) return null;

  return (
    <section
      className="relative bg-background2 overflow-hidden pt-10 md:pt-0"
      id="offers"
    >
      <div className="container mx-auto px-4 max-w-7xl">
        <OffersHeader
          title={sectionData?.heading || "Special Offers"}
          badgeText={sectionData?.badgeText || "Exclusive Deals"}
          description={sectionData?.description || ""}
          showViewAll={true}
          isAdmin={isAdmin}
          onAddClick={handleAddClick}
          onEditSection={() => setIsSectionEditModalOpen(true)}
          onDeleteSection={handleDeleteSection}
          className="mb-12 px-4"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-main border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : offers.length === 0 ? (
        <div className="text-center py-20 px-4">
          <div className="bg-background1 border border-border1 rounded-3xl p-10 max-w-md mx-auto shadow-xl">
            <HiTag className="text-5xl text-foreground2/30 mx-auto mb-4" />
            <p className="text-foreground2 font-medium">
              No offers available at the moment. Check back later!
            </p>
          </div>
        </div>
      ) : (
        <div className="relative group">
          {/* Infinite Scroll Container */}
          <div className="flex w-full overflow-hidden mask-fade">
            <div className="flex animate-infinite-scroll group-hover:[animation-play-state:paused] py-4">
              {/* Grid with gap, duplicated for loop illusion */}
              {[...offers, ...offers].map((offer, idx) => (
                <OfferCard
                  key={`${offer.id}-${idx}`}
                  {...offer}
                  isAdmin={isAdmin}
                  onEdit={() => handleEditClick(offer)}
                  onDelete={() => handleDeleteClick(offer.id)}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Offer Modal */}
      <OfferModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={editingOffer}
        mode={modalMode}
        onUpdate={() => {}} // Snapshot takes care of it
      />

      {/* Section Edit Modal */}
      <OffersSectionEditModal
        isOpen={isSectionEditModalOpen}
        onClose={() => setIsSectionEditModalOpen(false)}
        initialData={sectionData}
        onUpdate={fetchSectionData}
      />
    </section>
  );
};

export default Offers;
