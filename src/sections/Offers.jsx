import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { deleteOffer, deleteOffersSection } from "../services/offersService";
import { lazy, Suspense } from "react";
const OfferModal = lazy(() => import("../components/admin/OfferModal"));
const OffersSectionEditModal = lazy(() => import("../components/admin/OffersSectionEditModal"));
import OfferCard from "../components/OfferCard";
import OffersHeader from "../components/OffersHeader";
import { HiTag } from "react-icons/hi";
import { useFirestore } from "../context/FirestoreContext";
import useInView from "../hooks/useInView";

// Import Fallback Images
import imgGEM from "../assets/imgs/offers/Grand Egyptian Museum.webp";
import imgPrivateLunch from "../assets/imgs/offers/Private Lunch.webp";
import imgGizaPyramids from "../assets/imgs/offers/Giza Pyramids and sphinx.webp";
const FALLBACK_OFFERS = [
  {
    "id": "4VmNjc04Mnnqdb7ZBMaq",
    "title": "Grand Egyptian Museum And Pyramids",
    "description": "Your journey begins exactly how you want it to. With V Egypt, we provide private transportation in your private car—at any place, at any time. Whether you are starting your morning at a hotel or home, your driver will be there to greet you for a day of total privacy and comfort. During your adventure, you will visit the majestic Giza Pyramids to stand beside the Great Pyramid. You will also explore the spectacular Grand Egyptian Museum (GEM), the largest archaeological museum in the world. Inside this modern masterpiece, you can marvel at the complete treasure collection of King Tutankhamun and walk up the Grand Staircase lined with colossal statues of ancient kings. We handle all the planning and organization so you can experience these world-class wonders for a great price while staying completely relaxed.",
    "price": 85,
    "oldPrice": "100",
    "rating": 5,
    "hoverTitle": "Giza",
    "hoverDescription": "",
    "activitiesCount": "23",
    "reviewsCount": "3212",
    "travelersCount": "2543",
    "numericRating": "12",
    "showOnHome": true,
    "image": imgGEM
  },
  {
    "id": "6RL0gNf64JPrJvYP7VW5",
    "title": "Private Lunch / Dinner Cruise",
    "description": "Escape the ordinary and enjoy an exclusive dining experience on the water. Whether you choose a relaxing afternoon lunch or a magical evening under the stars, our private cruise offers the perfect blend of luxury, comfort, and unforgettable views. Ideal for couples, families, and special celebrations. \n Private Lunch Cruise at 14:00 PM – 17:00 PM\n Private Dinner Cruise at 18:00 PM – 22:00 PM",
    "price": 95,
    "oldPrice": "100",
    "rating": 4.7,
    "hoverTitle": "",
    "hoverDescription": "",
    "activitiesCount": "34",
    "reviewsCount": "1856",
    "travelersCount": "2611",
    "numericRating": "8.6",
    "showOnHome": true,
    "image": imgPrivateLunch
  },
  {
    "id": "JYDezJ5xnMNhiLSnt9Rt",
    "title": "Giza Pyramids and sphinx Half-Day Tour Cairo",
    "description": "Your Perfect Day at the Pyramids with V Egypt\nYour journey begins exactly how you want it to. With V Egypt, we provide private transportation in your private car—at any place. Whether you are at in Cairo or Giza, your driver will be there to pick you up in Complete comfort  Once we arrive at the Giza plateau, you will step back in time. You will stand beside the Great Pyramid of Khufu, look up at the legendary Sphinx, and walk through the ancient Valley Temple. We handle all the planning and safety details so you can simply relax and enjoy every moment of this incredible adventure for a great price.",
    "price": 59,
    "oldPrice": "90",
    "rating": 5,
    "hoverTitle": "Giza",
    "hoverDescription": "",
    "activitiesCount": "19",
    "reviewsCount": "2819",
    "travelersCount": "3098",
    "numericRating": "10",
    "showOnHome": true,
    "image": imgGizaPyramids
  }
];

const Offers = () => {
  const { isAdmin, isEditor } = useAuth();
  const canEdit = isAdmin || isEditor;
  const { offers, siteSettings, globalLoading } = useFirestore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState(null);
  const [modalMode, setModalMode] = useState("view");
  const [isSectionEditModalOpen, setIsSectionEditModalOpen] = useState(false);
  const [sectionRef, isInView] = useInView({ threshold: 0.1 });
  // Section Meta Data
  const sectionData = siteSettings?.["offers-section"];
  const handleDeleteSection = async () => {
    if (window.confirm("Are you sure you want to hide the Offers Section?")) {
      try {
        await deleteOffersSection();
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
  const handleEditClick = (offer) => {
    setEditingOffer(offer);
    setModalMode("edit");
    setIsModalOpen(true);
  };
  const handleDeleteClick = async (id) => {
    if (window.confirm("Are you sure you want to delete this offer?")) {
      try {
        await deleteOffer(id);
      } catch {
        alert("Failed to delete offer");
      }
    }
  };
  // Show section if it's active OR if there are offers.
  // If it's inactive AND the user is not an admin, hide it.
  if (sectionData?.isActive === false && !canEdit) {
    return null;
  }
  
  const actualOffers = (offers.length === 0 && globalLoading) ? FALLBACK_OFFERS : offers;
  const featuredOffers = actualOffers.filter((o) => o.showOnHome);
  const displayOffers = featuredOffers.length > 0 ? featuredOffers.slice(0, 6) : actualOffers.slice(0, 6);

  return (
    <section
      className="relative bg-background2 overflow-hidden pt-10 md:pt-0"
      id="offers"
      ref={sectionRef}
    >
      <div className="container mx-auto px-4 max-w-7xl">
        <OffersHeader
          title={sectionData?.heading ?? "Special Offers"}
          badgeText={sectionData?.badgeText ?? "Exclusive Deals"}
          description={sectionData?.description ?? "Discover our exclusive deals and seasonal discounts for airport transfers across all Egyptian governorates."}
          showViewAll={true}
          isAdmin={canEdit}
          onAddClick={handleAddClick}
          onEditSection={() => setIsSectionEditModalOpen(true)}
          onDeleteSection={handleDeleteSection}
          className="mb-12 px-4"
          isInView={isInView}
        />
      </div>
      {displayOffers.length === 0 ? (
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
          {/* Desktop: Infinite Scroll | Mobile: Native Touch Scroll */}
          <div className="flex w-full overflow-x-auto md:overflow-hidden mask-fade scrollbar-hide snap-x snap-mandatory pb-4">
            <div
              className={`flex gap-0 ${isInView ? "md:animate-infinite-scroll" : ""} md:group-hover:[animation-play-state:paused] py-4 w-max`}
            >
              {/* Original Cards */}
              {displayOffers.map(
                (offer, idx) => (
                  <div key={`${offer.id}-${idx}`} className="snap-center shrink-0">
                    <OfferCard
                      {...offer}
                      isAdmin={canEdit}
                      onEdit={() => handleEditClick(offer)}
                      onDelete={() => handleDeleteClick(offer.id)}
                    />
                  </div>
                ),
              )}
              {/* Duplicated Cards for Infinite Loop (Hidden on Mobile) */}
              {displayOffers.map(
                (offer, idx) => (
                  <div key={`dup-${offer.id}-${idx}`} className="hidden md:block snap-center shrink-0">
                    <OfferCard
                      {...offer}
                      isAdmin={canEdit}
                      onEdit={() => handleEditClick(offer)}
                      onDelete={() => handleDeleteClick(offer.id)}
                    />
                  </div>
                ),
              )}
            </div>
          </div>
        </div>
      )}
      {/* Admin/Editor Modals */}
      {canEdit && (
        <Suspense fallback={null}>
          <OfferModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            initialData={editingOffer}
            mode={modalMode}
            onUpdate={() => {}} // Snapshot takes care of it
          />
          <OffersSectionEditModal
            isOpen={isSectionEditModalOpen}
            onClose={() => setIsSectionEditModalOpen(false)}
            initialData={sectionData}
            onUpdate={() => {}} // Snapshot takes care of it
          />
        </Suspense>
      )}
    </section>
  );
};
export default Offers;
