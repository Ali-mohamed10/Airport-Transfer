import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import SEO from "../components/seo/SEO";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db } from "../config/firebase";
import { useAuth } from "../context/AuthContext";
import * as offersService from "../services/offersService";
import * as meetAndGreetService from "../services/meetAndGreetService";
import { HiTag, HiOutlineUserGroup } from "react-icons/hi";
import OfferCard from "../components/OfferCard";
import OffersHeader from "../components/OffersHeader";
import MeetAndGreetHeader from "../components/MeetAndGreetHeader";
import OfferModal from "../components/admin/OfferModal";
import OffersSectionEditModal from "../components/admin/OffersSectionEditModal";
import MeetAndGreetSectionEditModal from "../components/admin/MeetAndGreetSectionEditModal";
import Loader from "../components/Loader";

const OffersPage = () => {
  const { pathname } = useLocation();
  const isMeetAndGreet = pathname.startsWith("/meet-&-greet");
  const activeService = isMeetAndGreet ? meetAndGreetService : offersService;
  const collectionName = "offers";
  const { isAdmin, isEditor } = useAuth();
  const canEdit = isAdmin || isEditor;
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(6);

  // Admin Editing State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState(null);
  const [modalMode, setModalMode] = useState("view");
  const [sectionData, setSectionData] = useState(null);
  const [isSectionEditModalOpen, setIsSectionEditModalOpen] = useState(false);

  const fetchSectionData = async () => {
    try {
      const data = await activeService.getOffersSectionData();
      if (data) setSectionData(data);
    } catch (err) {
      console.error("Error loading offers section data:", err);
    }
  };

  useEffect(() => {
    const q = query(collection(db, collectionName), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const offersData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        const filtered = isMeetAndGreet
          ? offersData.filter((o) => o.type === "meet-&-greet")
          : offersData.filter((o) => o.type !== "meet-&-greet");
        setOffers(filtered);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching offers:", error);
        setLoading(false);
      },
    );

    const timer = setTimeout(() => {
      fetchSectionData();
    }, 0);
    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, [collectionName, isMeetAndGreet, fetchSectionData]);

  const handleEditClick = (offer) => {
    setEditingOffer(offer);
    setModalMode("edit");
    setIsModalOpen(true);
  };

  const handleDeleteClick = async (id) => {
    if (window.confirm("Are you sure you want to delete this offer?")) {
      try {
        await activeService.deleteOffer(id);
      } catch {
        alert("Failed to delete offer");
      }
    }
  };

  const handleDeleteSection = async () => {
    if (window.confirm("Are you sure you want to hide the Offers Section?")) {
      try {
        await activeService.deleteOffersSection();
        fetchSectionData();
      } catch {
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
    <>
      <SEO 
        title={isMeetAndGreet ? "Meet & Greet Service | Airport Transfer Egypt" : "All Special Offers | Airport Transfer Egypt"}
        description={isMeetAndGreet ? "Book our premium airport Meet & Greet services. Fast-track through arrivals and departures." : "Discover exclusive airport transfer offers, city rides, and luxury transportation packages."}
      />
      <div className="min-h-screen bg-background2 py-10 pb-15">
      <div className="container mx-auto px-4 md:px-8 max-w-7xl">
        {isMeetAndGreet ? (
          <MeetAndGreetHeader
            title={sectionData?.heading ?? "Meet & Greet"}
            badgeText={sectionData?.badgeText ?? "VIP Airport Service"}
            description={
              sectionData?.description ??
              "Fast-track your airport experience with our professional meet and assist services at Cairo and other airports."
            }
            showBackButton={true}
            isAdmin={canEdit}
            onAddClick={handleAddClick}
            onEditSection={() => setIsSectionEditModalOpen(true)}
            onDeleteSection={handleDeleteSection}
            className="mb-12"
          />
        ) : (
          <OffersHeader
            title={sectionData?.heading ?? "Special Offers"}
            badgeText={sectionData?.badgeText ?? "Exclusive Deals"}
            description={
              sectionData?.description ??
              "Discover our exclusive deals and seasonal discounts for airport transfers across all Egyptian governorates."
            }
            showBackButton={true}
            isAdmin={canEdit}
            onAddClick={handleAddClick}
            onEditSection={() => setIsSectionEditModalOpen(true)}
            onDeleteSection={handleDeleteSection}
            className="mb-12"
          />
        )}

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
            {offers.slice(0, visibleCount).map((offer, idx) => (
              <div
                key={offer.id}
                className="animate-in fade-in slide-in-from-bottom-5 duration-500"
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <OfferCard
                  {...offer}
                  isAdmin={canEdit}
                  linkPrefix={isMeetAndGreet ? "meet-&-greet" : "offer"}
                  onEdit={() => handleEditClick(offer)}
                  onDelete={() => handleDeleteClick(offer.id)}
                />
              </div>
            ))}
          </div>
        )}

        {/* Load More Button */}
        {offers.length > visibleCount && (
          <div className="flex justify-center mt-12">
            <button
              onClick={() => setVisibleCount((prev) => prev + 6)}
              className="bg-main text-white px-8 py-3 rounded-xl font-semibold hover:bg-main/90 transition-colors cursor-pointer"
            >
              Load More
            </button>
          </div>
        )}
      </div>

      {/* Admin Offer Modal */}
      <OfferModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={editingOffer}
        mode={modalMode}
        collectionType={isMeetAndGreet ? "meet-&-greet" : "offers"}
        onUpdate={() => {}} // Local state update handled by Firestore onSnapshot
      />

      {/* Section Edit Modal */}
      {isMeetAndGreet ? (
        <MeetAndGreetSectionEditModal
          isOpen={isSectionEditModalOpen}
          onClose={() => setIsSectionEditModalOpen(false)}
          initialData={sectionData}
          onUpdate={fetchSectionData}
        />
      ) : (
        <OffersSectionEditModal
          isOpen={isSectionEditModalOpen}
          onClose={() => setIsSectionEditModalOpen(false)}
          initialData={sectionData}
          onUpdate={fetchSectionData}
        />
      )}
    </div>
    </>
  );
};

export default OffersPage;
