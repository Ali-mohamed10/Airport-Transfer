import { motion, AnimatePresence } from "framer-motion";
import {
  HiOutlineX,
  HiOutlineUser,
  HiOutlineMail,
  HiOutlinePhone,
  HiOutlineLocationMarker,
  HiOutlineCalendar,
  HiOutlineClock,
  HiOutlineTruck,
  HiOutlineCurrencyDollar,
  HiOutlineBadgeCheck,
  HiOutlineBriefcase,
  HiOutlineArrowsExpand,
  HiOutlineTrash,
  HiOutlinePrinter,
} from "react-icons/hi";

const BookingDetailsModal = ({ isOpen, onClose, booking, onDelete }) => {
  if (!booking) return null;

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "paid":
        return "bg-green-500/10 text-green-500 border-green-500/20";
      case "pending":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "failed":
        return "bg-red-500/10 text-red-500 border-red-500/20";
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20";
    }
  };

  const DetailItem = ({ icon: Icon, label, value, subValue = null }) => (
    <div className="flex gap-4 items-start p-4 bg-background2/50 rounded-2xl border border-border1/50">
      <div className="p-2.5 bg-background1 border border-border1 rounded-xl text-main shadow-sm h-fit">
        <Icon className="text-xl" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] uppercase font-black tracking-widest text-foreground2 mb-1">
          {label}
        </p>
        <p
          className="text-sm font-bold text-foreground1 wrap-break-word whitespace-pre-wrap"
          title={value}
        >
          {value || "---"}
        </p>
        {subValue && (
          <p className="text-[11px] text-foreground2 italic mt-0.5">
            {subValue}
          </p>
        )}
      </div>
    </div>
  );

  const formatLocation = (loc, fall1, fall2) => {
    const getString = (val) => {
      if (!val) return null;
      if (typeof val === "string") return val;
      if (typeof val === "object") {
        return val.label || val.address || val.name || null;
      }
      return null;
    };

    return getString(loc) || getString(fall1) || getString(fall2) || "---";
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-md"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative bg-background1 border border-border1 w-full max-w-3xl rounded-[32px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            {/* Header */}
            <div className="p-6 border-b border-border1 flex items-center justify-between bg-background2/30">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-main/10 rounded-2xl flex items-center justify-center text-main">
                  <HiOutlineInformationCircle className="text-2xl" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-foreground1 leading-none mb-1">
                    Booking Details
                  </h2>
                  <p className="text-xs font-mono font-bold text-main uppercase">
                    #{booking.bookingId || booking.id?.slice(0, 8)}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-background2 rounded-full text-foreground2 transition-colors cursor-pointer"
              >
                <HiOutlineX className="text-xl" />
              </button>
            </div>

            {/* Content Body */}
            <div className="p-6 overflow-y-auto space-y-8">
              {/* Status Ribbon Fast Info */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div
                  className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-1 ${getStatusStyle(booking.paymentStatus)}`}
                >
                  <HiOutlineBadgeCheck className="text-xl" />
                  <span className="text-[10px] font-black uppercase tracking-widest">
                    {booking.paymentStatus || "Pending"}
                  </span>
                </div>
                <div className="p-4 rounded-2xl border border-border1 bg-background2/50 flex flex-col items-center justify-center gap-1 text-foreground1">
                  <HiOutlineCurrencyDollar className="text-xl text-main" />
                  <span className="text-sm font-black whitespace-nowrap tracking-tight">
                    ${Number(booking.priceTotal || 0).toFixed(2)} Total
                  </span>
                </div>
                <div className="p-4 rounded-2xl border border-border1 bg-background2/50 flex flex-col items-center justify-center gap-1 text-foreground1">
                  <HiOutlineTruck className="text-xl text-blue-500" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-foreground2">
                    Vehicle:{" "}
                    <span className="text-foreground1">
                      {booking.vehicleType}
                    </span>
                  </span>
                </div>
              </div>

              {/* Grid 1: Customer & Logistics */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <DetailItem
                  icon={HiOutlineUser}
                  label="Customer Name"
                  value={booking.customerName}
                />
                <DetailItem
                  icon={HiOutlineMail}
                  label="Customer Email"
                  value={booking.customerEmail}
                />
                <DetailItem
                  icon={HiOutlinePhone}
                  label="Phone Number"
                  value={booking.customerPhone}
                />
                <DetailItem
                  icon={HiOutlineArrowsExpand}
                  label="Trip Details"
                  value={`${booking.people} Pax • ${booking.distanceKm} KM`}
                  subValue={
                    booking.durationText ||
                    (booking.durationMinutes
                      ? booking.durationMinutes + " mins"
                      : "")
                  }
                />
              </div>

              {/* Grid 2: Route */}
              <div className="space-y-4">
                <DetailItem
                  icon={HiOutlineLocationMarker}
                  label="Pickup Location (From)"
                  value={formatLocation(
                    booking.from,
                    booking.origin,
                    booking.fromAddress,
                  )}
                />
                <DetailItem
                  icon={HiOutlineLocationMarker}
                  label="Destination (To)"
                  value={formatLocation(
                    booking.to,
                    booking.destination,
                    booking.toAddress,
                  )}
                />
              </div>

              {/* Grid 3: Schedule */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <DetailItem
                  icon={HiOutlineCalendar}
                  label="Pickup date"
                  value={booking.pickupDate}
                  subValue={booking.pickupTime}
                />
                {booking.isReturn ? (
                  <DetailItem
                    icon={HiOutlineCalendar}
                    label="Return date"
                    value={booking.returnDate}
                    subValue={booking.returnTime}
                  />
                ) : (
                  <div className="flex items-center justify-center p-4 border-2 border-dashed border-border1 rounded-2xl opacity-50 italic text-xs text-foreground2">
                    One Way trip - No return
                  </div>
                )}
              </div>

              {/* Grid 4: Fleet Config */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <DetailItem
                  icon={HiOutlineBriefcase}
                  label="Luggage Capacity"
                  value={
                    typeof booking.maxLuggage === "object"
                      ? `${booking.maxLuggage.small || 0}S / ${booking.maxLuggage.medium || 0}M / ${booking.maxLuggage.large || 0}L`
                      : booking.maxLuggage || "—"
                  }
                  subValue={
                    typeof booking.luggage === "object"
                      ? `Small: ${booking.luggage.small}, Medium: ${booking.luggage.medium}, Large: ${booking.luggage.large}`
                      : booking.maxLuggage !== undefined
                        ? `Vehicle Capacity: ${booking.maxLuggage} Large Bags`
                        : "Standard Luggage Limit"
                  }
                />
                <DetailItem
                  icon={HiOutlineClock}
                  label="Waiting Policy"
                  value={
                    booking.maxWaitMinutes !== undefined
                      ? `Included: ${booking.maxWaitMinutes} Minutes`
                      : "Standard Wait Time"
                  }
                  subValue={
                    booking.extraWaitingHours > 0
                      ? `Extra: ${booking.extraWaitingHours}h (+$${booking.extraWaitingCost?.toFixed(2)})`
                      : "No extra waiting selected"
                  }
                />
              </div>

              {/* Grid 5: Equipment & Extras */}
              {booking.extrasSummary?.length > 0 && (
                <div className="p-6 bg-main/5 border border-main/10 rounded-[24px]">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-main text-white rounded-lg">
                      <HiOutlineBadgeCheck className="text-xl" />
                    </div>
                    <h3 className="text-sm font-black text-foreground1 uppercase tracking-tight">
                      Equipment & Extras Selected
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {booking.extrasSummary.map((extra, idx) => (
                      <span
                        key={idx}
                        className="px-4 py-1.5 bg-background1 border border-border1 text-main text-xs font-bold rounded-xl shadow-sm"
                      >
                        {extra}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Grid 5: Technical */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 border-t border-border1 pt-8">
                <div className="text-center md:text-left">
                  <p className="text-[10px] uppercase font-black text-foreground2 mb-1">
                    Payment via
                  </p>
                  <p className="text-xs font-bold text-foreground1 uppercase">
                    {booking.paymentGateway || "n/a"}
                  </p>
                </div>
                <div className="text-center md:text-left">
                  <p className="text-[10px] uppercase font-black text-foreground2 mb-1">
                    Booked on
                  </p>
                  <p className="text-xs font-bold text-foreground1">
                    {booking.createdAt?.toDate
                      ? new Date(booking.createdAt.toDate()).toLocaleString()
                      : "---"}
                  </p>
                </div>
                <div className="text-center md:text-left">
                  <p className="text-[10px] uppercase font-black text-foreground2 mb-1">
                    Last Update
                  </p>
                  <p className="text-xs font-bold text-foreground1">
                    {booking.updatedAt || "No updates"}
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-border1 bg-background2/30 flex items-center justify-between gap-4">
              <div className="flex gap-3">
                <button
                  onClick={() => onDelete && onDelete(booking.id)}
                  className="px-6 py-3 bg-red-500/10 text-red-500 rounded-xl font-bold hover:bg-red-500 hover:text-white transition-all cursor-pointer flex items-center gap-2 border border-red-500/20"
                >
                  <HiOutlineTrash className="text-xl" />
                  Delete
                </button>
                <button
                  onClick={handlePrint}
                  className="px-6 py-3 bg-main/10 text-main rounded-xl font-bold hover:bg-main hover:text-white transition-all cursor-pointer flex items-center gap-2 border border-main/20"
                >
                  <HiOutlinePrinter className="text-xl" />
                  Print
                </button>
              </div>

              <button
                onClick={onClose}
                className="px-8 py-3 bg-foreground1 text-background1 rounded-xl font-bold hover:bg-main hover:text-white transition-all cursor-pointer"
              >
                Close Detail
              </button>
            </div>

            {/* Hidden Print Content */}
            <div id="printable-booking-detail" className="hidden">
              <div style={{ padding: "40px", fontFamily: "sans-serif" }}>
                <h1
                  style={{
                    borderBottom: "2px solid #000",
                    paddingBottom: "10px",
                    fontSize: "24px",
                    fontWeight: "bold",
                    marginBottom: "20px",
                  }}
                >
                  Booking Receipt
                </h1>
                <p>
                  <strong>Booking ID:</strong> #
                  {booking.bookingId || booking.id}
                </p>
                <hr />
                <h3>Customer Information</h3>
                <p>
                  <strong>Name:</strong> {booking.customerName}
                </p>
                <p>
                  <strong>Email:</strong> {booking.customerEmail}
                </p>
                <p>
                  <strong>Phone:</strong> {booking.customerPhone}
                </p>
                <hr />
                <h3>Trip Information</h3>
                <p>
                  <strong>From:</strong>{" "}
                  {formatLocation(
                    booking.from,
                    booking.origin,
                    booking.fromAddress,
                  )}
                </p>
                <p>
                  <strong>To:</strong>{" "}
                  {formatLocation(
                    booking.to,
                    booking.destination,
                    booking.toAddress,
                  )}
                </p>
                <p>
                  <strong>Pickup Date:</strong> {booking.pickupDate} at{" "}
                  {booking.pickupTime}
                </p>
                {booking.isReturn && (
                  <p>
                    <strong>Return:</strong> {booking.returnDate} at{" "}
                    {booking.returnTime}
                  </p>
                )}
                <p>
                  <strong>Passengers:</strong> {booking.people}
                </p>
                <p>
                  <strong>Distance:</strong> {booking.distanceKm} KM
                </p>
                <hr />
                <h3>Vehicle & Price</h3>
                <p>
                  <strong>Vehicle:</strong> {booking.vehicleType}
                </p>
                <p>
                  <strong>Total Price:</strong> $
                  {Number(booking.priceTotal || 0).toFixed(2)}
                </p>
                <p>
                  <strong>Status:</strong> {booking.paymentStatus}
                </p>
              </div>

              <style>{`
                @media print {
                  /* Aggressively hide everything including the dashboard table */
                  body * { visibility: hidden !important; }
                  
                  /* Only show the specific modal detail content */
                  #printable-booking-detail, 
                  #printable-booking-detail * { 
                    visibility: visible !important; 
                  }
                  #printable-booking-detail h3 {
                    font-size: 20px;
                    font-weight: bold;
                    margin-bottom: 7px;
                  }
                  
                  #printable-booking-detail { 
                    position: absolute !important; 
                    left: 0 !important; 
                    top: 0 !important; 
                    width: 100% !important;
                    display: block !important;
                    background: white !important;
                  }

                  /* Hide scrollbars and other UI artifacts */
                  .fixed, .absolute, .relative { background: transparent !important; border: none !important; shadow: none !important; }
                }
              `}</style>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

// Internal icon import for header
const HiOutlineInformationCircle = ({ className }) => (
  <svg
    className={className}
    stroke="currentColor"
    fill="none"
    strokeWidth="2"
    viewBox="0 0 24 24"
    aria-hidden="true"
    height="1em"
    width="1em"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
    ></path>
  </svg>
);

export default BookingDetailsModal;
