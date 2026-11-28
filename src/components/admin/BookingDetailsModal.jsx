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
  HiOutlinePlus,
  HiOutlinePaperAirplane,
  HiOutlineChatAlt2,
} from "react-icons/hi";
import { createPortal } from "react-dom";
import { formatDateTime } from "../../utils/dateUtils";

const DetailItem = (props) => {
  const { icon: IconComponent, label, value, subValue = null } = props;
  return (
  <div className="flex gap-4 items-start p-4 bg-background2/50 rounded-2xl border border-border1/50">
    <div className="p-2.5 bg-background1 border border-border1 rounded-xl text-main shadow-sm h-fit">
      <IconComponent className="text-xl" />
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
};

const BookingDetailsModal = ({ isOpen, onClose, booking, onDelete }) => {
  if (!isOpen || !booking) return null;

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

  // Calculate dynamic total - prioritize priceTotal if available (source of truth from checkout)
  const displayTotal = booking?.priceTotal !== undefined 
    ? Number(booking.priceTotal)
    : (booking?.bookingType === 'offer'
      ? (booking.tickets?.reduce((sum, t) => sum + (Number(t.price || 0) * (t.quantity || 1)), 0) || 0) +
        (booking.extras?.reduce((sum, e) => sum + (Number(e.price || 0) * (e.quantity || 1)), 0) || 0)
      : (booking?.basePrice !== undefined
        ? Number(booking.basePrice) + Number(booking.extraWaitingCost || 0) + Number(booking.extrasCost || 0)
        : 0));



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
    const printContent = document.getElementById("printable-booking-detail").innerHTML;
    const iframe = document.createElement("iframe");
    iframe.style.display = "none";
    document.body.appendChild(iframe);

    iframe.contentWindow.document.open();
    iframe.contentWindow.document.write(`
      <html>
        <head>
          <title>Booking Receipt #${booking.bookingId || booking.id?.slice(0, 8)}</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: black; background: white; margin: 0; }
            @page { margin: 20mm; }
            h1 { border-bottom: 2px solid #000; padding-bottom: 10px; font-size: 24px; font-weight: bold; margin-bottom: 20px; }
            h3 { font-size: 18px; font-weight: bold; margin-bottom: 10px; margin-top: 25px; color: #333; }
            hr { border: 0; border-top: 1px solid #eaeaea; margin: 20px 0; }
            p { margin: 8px 0; font-size: 14px; line-height: 1.5; }
            strong { font-weight: 600; color: #111; display: inline-block; width: 130px; }
            .notes-box { background: #f9f9f9; padding: 10px; border-left: 3px solid #1572d3; margin-top: 15px; font-style: italic; font-size: 13px; }
            ul { margin-top: 5px; padding-left: 20px; }
            li { margin-bottom: 5px; font-size: 14px; }
          </style>
        </head>
        <body>
          ${printContent}
        </body>
      </html>
    `);
    iframe.contentWindow.document.close();

    iframe.contentWindow.focus();
    setTimeout(() => {
      iframe.contentWindow.print();
      setTimeout(() => {
        document.body.removeChild(iframe);
      }, 1000);
    }, 250);
  };

  return createPortal(
    <div className="fixed inset-0 z-999 flex items-start justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300 overflow-y-auto modal-overlay">
      <div
        className="bg-background1 border border-border1 w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 slide-in-from-bottom-10 duration-500 my-8 md:my-16 flex flex-col h-fit modal-content-wrapper"
      >
        {/* Header */}
        <div className="p-6 border-b border-border1 flex items-center justify-between bg-background2/30 print:hidden">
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
            <div className="p-6 overflow-y-auto space-y-8 print:hidden">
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
                    ${Number(displayTotal).toFixed(2)} Total
                  </span>
                </div>
                <div className="p-4 rounded-2xl border border-border1 bg-background2/50 flex flex-col items-center justify-center gap-1 text-foreground1">
                  {booking.bookingType === "offer" ? (
                    <>
                      <HiOutlineBadgeCheck className="text-xl text-blue-500" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-foreground2">
                        Type:{" "}
                        <span className="text-foreground1">
                          Offer / Tour
                        </span>
                      </span>
                    </>
                  ) : (
                    <>
                      <HiOutlineTruck className="text-xl text-blue-500" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-foreground2">
                        Vehicle:{" "}
                        <span className="text-foreground1">
                          {booking.vehicleType}
                        </span>
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Grid 1: Customer */}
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
                
                {booking.bookingType === "offer" ? (
                  <DetailItem
                    icon={HiOutlineBriefcase}
                    label="Offer / Tour"
                    value={booking.offerTitle}
                  />
                ) : (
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
                )}
                {booking.bookingType !== "offer" && booking.flightNumber && (
                  <DetailItem
                    icon={HiOutlinePaperAirplane}
                    label="Flight Number"
                    value={booking.flightNumber}
                  />
                )}
                {booking.notes && (
                  <div className="md:col-span-2">
                    <DetailItem
                      icon={HiOutlineChatAlt2}
                      label="Customer Notes"
                      value={booking.notes}
                    />
                  </div>
                )}
              </div>

              {/* Conditional Content based on Type */}
              {booking.bookingType === "offer" ? (
                <>
                  {/* Offer Specific Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <DetailItem
                      icon={HiOutlineCalendar}
                      label="Selected Date"
                      value={booking.selectedDate}
                    />
                    <DetailItem
                      icon={HiOutlineUser}
                      label="Total Persons"
                      value={`${booking.people} Persons`}
                    />
                    <DetailItem
                      icon={HiOutlineLocationMarker}
                      label="Pickup"
                      value={booking.pickupLocation?.label || booking.pickupLocation || "---"}
                      subValue={booking.pickupTime}
                    />
                    {booking.dropoffLocation && (
                      <DetailItem
                        icon={HiOutlineLocationMarker}
                        label="Drop-off"
                        value={booking.dropoffLocation?.label || booking.dropoffLocation}
                      />
                    )}
                    {booking.waitHours > 0 && (
                      <DetailItem
                        icon={HiOutlineClock}
                        label="Wait Time"
                        value={`${booking.waitHours} Hours`}
                        subValue={`+$${(booking.waitHours * (booking.pricePerHour || 0)).toFixed(2)}`}
                      />
                    )}
                  </div>

                  {booking.tickets?.length > 0 && (
                    <div className="p-6 bg-main/5 border border-main/10 rounded-[24px]">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-main text-white rounded-lg">
                          <HiOutlineBadgeCheck className="text-xl" />
                        </div>
                        <h3 className="text-sm font-black text-foreground1 uppercase tracking-tight">
                          Tickets Summary
                        </h3>
                      </div>
                      <div className="flex flex-col gap-2">
                        {booking.tickets.map((t, idx) => (
                          <div key={idx} className="flex justify-between items-center text-sm font-bold text-foreground1 bg-background1 p-3 rounded-xl border border-border1">
                            <span>{t.quantity}x {t.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {booking.extras?.length > 0 && (
                    <div className="p-6 bg-blue-500/5 border border-blue-500/10 rounded-[24px]">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-blue-500 text-white rounded-lg">
                          <HiOutlinePlus className="text-xl" />
                        </div>
                        <h3 className="text-sm font-black text-foreground1 uppercase tracking-tight">
                          Enhancements & Extras
                        </h3>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {booking.extras.map((extra, idx) => (
                          <div key={idx} className="px-4 py-2 bg-background1 border border-border1 rounded-xl flex items-center gap-2">
                            <span className="text-xs font-bold text-foreground1">
                              {extra.quantity > 1 ? `${extra.quantity}x ` : ""}{extra.label}
                            </span>
                            {Number(extra.price) > 0 && (
                              <span className="text-[10px] font-black text-main bg-main/5 px-2 py-0.5 rounded-lg">
                                +${(Number(extra.price) * (extra.quantity || 1)).toFixed(2)}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <>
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
              </>
              )}

              {/* Grid 5: Technical */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 border-t border-border1 pt-8">
                <div className="text-center md:text-left">
                  <p className="text-[10px] uppercase font-black text-foreground2 mb-1">
                    Payment via
                  </p>
                  <p className="text-xs font-bold text-foreground1 uppercase">
                    {booking.paymentGateway?.toLowerCase() === "paytabs" ? "Fawaterk" : (booking.paymentGateway || "n/a")}
                  </p>
                </div>
                <div className="text-center md:text-left">
                  <p className="text-[10px] uppercase font-black text-foreground2 mb-1">
                    Booked on
                  </p>
                  <p className="text-xs font-bold text-foreground1">
                    {formatDateTime(booking.createdAt)}
                  </p>
                </div>
                <div className="text-center md:text-left">
                  <p className="text-[10px] uppercase font-black text-foreground2 mb-1">
                    Last Update
                  </p>
                  <p className="text-xs font-bold text-foreground1">
                    {formatDateTime(booking.updatedAt, "No updates")}
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-border1 bg-background2/30 flex items-center justify-between gap-4 print:hidden">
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
              <div style={{ padding: "10px" }}>
                <h1>Booking Receipt</h1>
                <p>
                  <strong>Booking ID:</strong> #
                  {booking.bookingId || booking.id}
                </p>
                <p>
                  <strong>Booked on:</strong> {formatDateTime(booking.createdAt)}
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
                {booking.flightNumber && (
                  <p>
                    <strong>Flight No:</strong> {booking.flightNumber}
                  </p>
                )}
                {booking.notes && (
                  <div className="notes-box">
                    <strong>Notes:</strong> {booking.notes}
                  </div>
                )}
                <hr />
                <h3>{booking.bookingType === "offer" ? "Offer Information" : "Trip Information"}</h3>
                
                {booking.bookingType === "offer" ? (
                  <>
                    <p>
                      <strong>Offer/Tour:</strong> {booking.offerTitle}
                    </p>
                    <p>
                      <strong>Pickup:</strong> {booking.pickupLocation?.label || booking.pickupLocation} at {booking.pickupTime}
                    </p>
                    {booking.dropoffLocation && (
                      <p>
                        <strong>Drop-off:</strong> {booking.dropoffLocation?.label || booking.dropoffLocation}
                      </p>
                    )}
                    <p>
                      <strong>Date:</strong> {booking.selectedDate}
                    </p>
                    <p>
                      <strong>Passengers:</strong> {booking.people}
                    </p>
                    {booking.tickets?.length > 0 && (
                      <div>
                        <strong>Tickets:</strong>
                        <ul style={{ marginTop: "4px", paddingLeft: "20px" }}>
                          {booking.tickets.map((t, i) => (
                            <li key={i}>{t.quantity}x {t.label}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {booking.extras?.length > 0 && (
                      <div style={{ marginTop: "10px" }}>
                        <strong>Enhancements:</strong>
                        <ul style={{ marginTop: "4px", paddingLeft: "20px" }}>
                          {booking.extras.map((e, i) => (
                            <li key={i}>
                              {e.quantity > 1 ? `${e.quantity}x ` : ""}{e.label} 
                              {Number(e.price) > 0 ? ` (+$${(Number(e.price) * (e.quantity || 1)).toFixed(2)})` : ""}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {booking.waitHours > 0 && (
                      <p>
                        <strong>Wait Time:</strong> {booking.waitHours}h (+${(booking.waitHours * (booking.pricePerHour || 0)).toFixed(2)})
                      </p>
                    )}
                  </>
                ) : (
                  <>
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
                  </>
                )}
                
                <hr />
                <h3>{booking.bookingType === "offer" ? "Price & Summary" : "Vehicle & Price"}</h3>
                {booking.bookingType !== "offer" && (
                  <p>
                    <strong>Vehicle:</strong> {booking.vehicleType}
                  </p>
                )}
                <p>
                  <strong>Total Price:</strong> $
                  {Number(displayTotal).toFixed(2)}
                </p>
                <p>
                  <strong>Status:</strong> {booking.paymentStatus}
                </p>
              </div>
            </div>
          </div>
        </div>,
    document.body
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
