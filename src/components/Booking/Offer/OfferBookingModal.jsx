import { HiX } from "react-icons/hi";
import BookingFormContent from "./BookingFormContent";

const OfferBookingModal = ({ isOpen, onClose, offer }) => {
  if (!isOpen || !offer) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-background1/80 backdrop-blur-sm"
        onClick={onClose}
      />
      
      <div className="relative bg-background1 w-full max-w-lg rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border1 bg-background2">
          <div>
            <h2 className="text-lg md:text-xl font-bold text-foreground1 line-clamp-1">
              {offer.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-foreground2 hover:text-foreground1 hover:bg-background1 rounded-full transition-colors shrink-0"
          >
            <HiX className="text-xl" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          <BookingFormContent offer={offer} isInline={true} />
        </div>
      </div>
    </div>
  );
};

export default OfferBookingModal;

