import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db } from "../Firebase/firebase.config";
import { useAuth } from "../context/AuthContext";
import { deleteOffer, getOffersSectionData, deleteOffersSection } from "../services/offersService";
import { motion } from "framer-motion";
import OfferCard from "../components/OfferCard";
import OffersHeader from "../components/OffersHeader";
import OfferModal from "../components/admin/OfferModal";
import OffersSectionEditModal from "../components/admin/OffersSectionEditModal";
import Loader from "../components/Loader";

const OffersPage = () => {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Admin Editing State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState(null);
  const [modalMode, setModalMode] = useState("view");
  const [sectionData, setSectionData] = useState(null);
  const [isSectionEditModalOpen, setIsSectionEditModalOpen] = useState(false);

  const fetchSectionData = async () => {
    try {
      const data = await getOffersSectionData();
      if (data) setSectionData(data);
    } catch (err) {
      console.error("Error loading offers section data:", err);
    }
  };

  useEffect(() => {
    document.title = "All Special Offers | Airport Transfer Egypt";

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

    fetchSectionData();
    return () => unsubscribe();
  }, []);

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

  const handleAddClick = () => {
    setEditingOffer(null);
    setModalMode("add");
    setIsModalOpen(true);
  };

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen bg-background2 py-10 pb-15">
      <div className="container mx-auto px-4 md:px-8 max-w-7xl">
        <OffersHeader
          title={sectionData?.heading || "Special Offers"}
          badgeText={sectionData?.badgeText || "Exclusive Deals"}
          description={
            sectionData?.description ||
            "Discover our exclusive deals and seasonal discounts for airport transfers across all Egyptian governorates."
          }
          showBackButton={true}
          isAdmin={isAdmin}
          onAddClick={handleAddClick}
          onEditSection={() => setIsSectionEditModalOpen(true)}
          onDeleteSection={handleDeleteSection}
          className="mb-12"
        />

        {/* Offers Grid */}
        {offers.length === 0 ? (
          <div className="text-center py-20 bg-background1 rounded-4xl border border-border1 shadow-sm">
            <HiTag className="text-6xl text-foreground2/20 mx-auto mb-4" />
            <p className="text-foreground2 text-xl font-medium">
              No offers available at the moment.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-10 gap-x-6 place-items-center md:place-items-stretch">
            {offers.map((offer, idx) => (
              <motion.div
                key={offer.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <OfferCard
                  {...offer}
                  isAdmin={isAdmin}
                  onEdit={() => handleEditClick(offer)}
                  onDelete={() => handleDeleteClick(offer.id)}
                />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Admin Offer Modal */}
      <OfferModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={editingOffer}
        mode={modalMode}
        onUpdate={() => {}} // Local state update handled by Firestore onSnapshot
      />

      {/* Section Edit Modal */}
      <OffersSectionEditModal
        isOpen={isSectionEditModalOpen}
        onClose={() => setIsSectionEditModalOpen(false)}
        initialData={sectionData}
        onUpdate={fetchSectionData}
      />
    </div>
  );
};

export default OffersPage;
