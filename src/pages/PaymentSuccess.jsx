import { useEffect, useState, useRef } from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
  VscCheck,
  VscHome,
  VscCalendar,
  VscLocation,
  VscChecklist,
  VscPerson,
  VscWatch,
  VscBriefcase,
  VscTag,
} from "react-icons/vsc";
import { FiDownload, FiPrinter } from "react-icons/fi";
import confetti from "canvas-confetti";
import { saveBooking, getBookingById } from "../utils/bookingUtils";
import { sendCustomerEmail, sendAdminEmail } from "../utils/emailService";
import { toPng } from "html-to-image";
import Loader from "../components/Loader";
import { clearBookingSession } from "../utils/sessionUtils";
import SEO from "../components/seo/SEO";

async function sendBookingSMS(bookingId) {
  try {
    // Using absolute URL to ensure we hit the Vercel backend, not the React SPA router
    const backendUrl = import.meta.env.DEV ? "" : (import.meta.env?.VITE_BACKEND_URL || "https://airport-payment.vercel.app");
    const response = await fetch(`${backendUrl}/api/send-booking-sms`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ bookingId })
    });

    if (response.ok) {
      console.log("SMS notification triggered successfully for booking:", bookingId);
    } else {
      console.warn("SMS sending returned non-OK status:", response.status);
    }
  } catch (error) {
    console.error("SMS sending failed:", error);
  }
}

/**
 * ReceiptUI Component
 * Extracted to ensure both the visible and the hidden download version
 * use the exact same layout logic.
 */
const ReceiptUI = ({
  bookingDetails,
  bookingId,
  innerRef,
  isLightMode = false,
}) => {
  // Compute extras outside JSX to avoid IIFE rendering issues
  const offerExtras = bookingDetails?.extras?.length > 0 ? bookingDetails.extras : [];
  const ticketExtras = bookingDetails?.tickets?.filter(t => t.isExtra) || [];
  const standardExtras = bookingDetails?.extrasSummary?.length > 0 ? bookingDetails.extrasSummary : [];
  const combinedOfferExtras = [...offerExtras, ...ticketExtras];
  const hasOfferExtras = combinedOfferExtras.length > 0;
  const hasStandardExtras = standardExtras.length > 0;
  const hasAnyExtras = hasOfferExtras || hasStandardExtras;

  // Calculate dynamic total - prioritize priceTotal if available (source of truth from checkout)
  const displayTotal = bookingDetails?.priceTotal !== undefined 
    ? Number(bookingDetails.priceTotal)
    : (bookingDetails?.bookingType === 'offer'
      ? (bookingDetails.tickets?.reduce((sum, t) => sum + (Number(t.price || 0) * (t.quantity || 1)), 0) || 0) +
        (bookingDetails.extras?.reduce((sum, e) => sum + (Number(e.price || 0) * (e.quantity || 1)), 0) || 0)
      : (bookingDetails?.basePrice !== undefined
        ? Number(bookingDetails.basePrice) + Number(bookingDetails.extraWaitingCost || 0) + Number(bookingDetails.extrasCost || 0)
        : (bookingDetails?.priceTotal || 0)));

  return (
    <div
      ref={innerRef}
      className={`relative overflow-hidden w-full text-left py-4 md:p-12 border print:shadow-none print:border-none print:p-0 print:bg-white print:text-black ${isLightMode
        ? "bg-white border-gray-100 text-[#101828] light"
        : "bg-background1 border-border1 text-foreground1 shadow-lg rounded-2xl"
        }`}
      style={
        isLightMode
          ? {
            // Explicitly override CSS variables for the light-mode export
            "--background1-color": "#ffffff",
            "--background2-color": "#f3f4f6",
            "--text1-color": "#101828",
            "--text2-color": "#6b7280",
            "--main-color": "#1572d3",
            "--shadow-color": "#e5e7eb",
            borderRadius: "24px",
            width: "600px", // Fixed width for consistent export quality
          }
          : {}
      }
    >
      {/* Header Accent */}
      <div
        className={`absolute print:hidden top-0 left-0 w-full h-2 ${isLightMode ? "bg-[#1572d3]" : "bg-main"}`}
      ></div>

      {/* Success Icon */}
      <div className="mb-8 flex justify-center">
        <div
          className={`w-24 h-24 rounded-full flex items-center justify-center text-white text-5xl shadow-lg ${isLightMode
            ? "bg-[#1572d3] shadow-blue-500/20"
            : "bg-main shadow-main/30"
            }`}
        >
          <VscCheck />
        </div>
      </div>

      <h1
        className={`text-4xl font-black mb-4 text-center ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
      >
        Payment Successful!
      </h1>
      <p
        className={`mb-8 text-lg px-4 text-center ${isLightMode ? "text-gray-500" : "text-foreground2"}`}
      >
        Thank you for choosing 우리 Airport Transfer. Your booking has been
        confirmed.
      </p>

      {/* Booking Details Box */}
      <div
        className={`rounded-3xl p-6 mb-8 text-left space-y-4 border ${isLightMode
          ? "bg-gray-50 border-gray-100"
          : "bg-background2 border-border1"
          }`}
      >
        <div
          className={`flex justify-between flex-wrap items-center border-b pb-4 mb-4 gap-4 ${isLightMode ? "border-gray-200" : "border-border1"
            }`}
        >
          <div>
            <span
              className={`block font-bold uppercase text-[14px] tracking-widest ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
            >
              Booking ID
            </span>
            <span
              className={`font-black text-xl whitespace-nowrap ${isLightMode ? "text-[#1572d3]" : "text-main"}`}
            >
              #{bookingId}
            </span>
          </div>
          {bookingDetails?.priceTotal && (
            <div>
              <span
                className={`block font-bold uppercase text-[14px] tracking-widest ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
              >
                Total Paid
              </span>
              <div className="flex items-center gap-1 justify-end">
                <VscTag
                  className={`${isLightMode ? "text-[#1572d3]" : "text-main"} text-sm`}
                />
                <span
                  className={`font-black text-2xl ${isLightMode ? "text-[#101828]" : "text-main"}`}
                >
                  ${displayTotal.toFixed(2)}
                </span>
              </div>
            </div>
          )}
        </div>

        {bookingDetails && (
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <VscPerson
                className={`${isLightMode ? "text-[#1572d3]" : "text-main"} text-xl mt-1 shrink-0`}
              />
              <div>
                <p
                  className={`text-[14px] font-bold uppercase whitespace-nowrap tracking-tighter ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
                >
                  Passenger Details
                </p>
                <p
                  className={`font-bold text-sm ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
                >
                  {bookingDetails.customerName} ({bookingDetails.people} Person
                  {bookingDetails.people > 1 ? "s" : ""})
                </p>
              </div>
            </div>

            {bookingDetails.bookingType !== "offer" ? (
              <>
                <div className="flex items-start gap-4">
                  <VscLocation
                    className={`${isLightMode ? "text-[#1572d3]" : "text-main"} text-xl mt-1 shrink-0`}
                  />
                  <div>
                    <p
                      className={`text-[14px] font-bold whitespace-nowrap uppercase tracking-tighter ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
                    >
                      Pickup Location
                    </p>
                    <p
                      className={`font-bold text-sm line-clamp-1 ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
                    >
                      {bookingDetails.from?.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <VscLocation
                    className={`${isLightMode ? "text-gray-400" : "text-foreground2"} text-xl mt-1 shrink-0`}
                  />
                  <div>
                    <p
                      className={`text-[14px] font-bold uppercase tracking-tighter ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
                    >
                      Drop-off Location
                    </p>
                    <p
                      className={`font-bold text-sm line-clamp-1 ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
                    >
                      {bookingDetails.destination?.address}
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-start gap-4">
                  <VscLocation
                    className={`${isLightMode ? "text-[#1572d3]" : "text-main"} text-xl mt-1 shrink-0`}
                  />
                  <div>
                    <p
                      className={`text-[14px] font-bold whitespace-nowrap uppercase tracking-tighter ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
                    >
                      Pickup Location
                    </p>
                    <p
                      className={`font-bold text-sm line-clamp-1 ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
                    >
                      {bookingDetails.pickupLocation?.label || bookingDetails.pickupLocation}
                    </p>
                  </div>
                </div>

                {bookingDetails.dropoffLocation && (
                  <div className="flex items-start gap-4">
                    <VscLocation
                      className={`${isLightMode ? "text-gray-400" : "text-foreground2"} text-xl mt-1 shrink-0`}
                    />
                    <div>
                      <p
                        className={`text-[14px] font-bold uppercase tracking-tighter ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
                      >
                        Drop-off Location
                      </p>
                      <p
                        className={`font-bold text-sm line-clamp-1 ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
                      >
                        {bookingDetails.dropoffLocation?.label || bookingDetails.dropoffLocation}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-4">
                  <VscBriefcase
                    className={`${isLightMode ? "text-[#1572d3]" : "text-main"} text-xl mt-1 shrink-0`}
                  />
                  <div>
                    <p
                      className={`text-[14px] font-bold uppercase tracking-tighter ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
                    >
                      Offer Details
                    </p>
                    <p
                      className={`font-bold text-sm line-clamp-2 ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
                    >
                      {bookingDetails.offerTitle}
                    </p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {bookingDetails.tickets?.filter(t => !t.isExtra).map((t, idx) => (
                        <span key={idx} className="text-xs bg-main/10 whitespace-nowrap text-main font-bold px-2 py-1 rounded-md">
                          {t.label} x {t.quantity}
                        </span>
                      ))}
                      {bookingDetails.waitHours > 0 && (
                        <span className="text-xs bg-main/10 whitespace-nowrap text-main font-bold px-2 py-1 rounded-md">
                          Wait Time: {bookingDetails.waitHours}h (+${(bookingDetails.waitHours * (bookingDetails.pricePerHour || 0)).toFixed(2)})
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}

            <div className={`grid grid-cols-2 gap-4 pt-2 ${bookingDetails.bookingType === 'offer' && 'border-t border-dashed border-border1/50'}`}>
              <div className="flex items-center gap-3">
                <VscCalendar
                  className={`${isLightMode ? "text-[#1572d3]" : "text-main"} text-lg shrink-0`}
                />
                <div>
                  <p
                    className={`text-[14px] font-bold whitespace-nowrap uppercase tracking-tighter ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
                  >
                    {bookingDetails.bookingType === "offer" ? "Selected Date" : "Pickup Date"}
                  </p>
                  <p
                    className={`font-bold text-sm ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
                  >
                    {bookingDetails.bookingType === "offer" ? bookingDetails.selectedDate : bookingDetails.pickupDate}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <VscWatch
                  className={`${isLightMode ? "text-[#1572d3]" : "text-main"} text-lg shrink-0`}
                />
                <div>
                  <p
                    className={`text-[14px] font-bold whitespace-nowrap uppercase tracking-tighter ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
                  >
                    Pickup Time
                  </p>
                  <p
                    className={`font-bold text-sm ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
                  >
                    {bookingDetails.pickupTime}
                  </p>
                </div>
              </div>
            </div>

            {bookingDetails.isReturn && (
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="flex items-center gap-3">
                  <VscCalendar
                    className={`${isLightMode ? "text-[#1572d3]" : "text-main"} text-lg shrink-0`}
                  />
                  <div>
                    <p
                      className={`text-[14px] font-bold uppercase whitespace-nowrap tracking-tighter ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
                    >
                      Return Date
                    </p>
                    <p
                      className={`font-bold text-sm ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
                    >
                      {bookingDetails.returnDate}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <VscWatch
                    className={`${isLightMode ? "text-[#1572d3]" : "text-main"} text-lg shrink-0`}
                  />
                  <div>
                    <p
                      className={`text-[14px] font-bold whitespace-nowrap uppercase tracking-tighter ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
                    >
                      Return Time
                    </p>
                    <p
                      className={`font-bold text-sm ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
                    >
                      {bookingDetails.returnTime}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {bookingDetails.bookingType !== "offer" && (
              <>
                <div
                  className={`grid grid-cols-2 gap-4 pt-4 border-t border-dashed ${isLightMode ? "border-gray-200" : "border-border1/50"
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <VscChecklist
                      className={`${isLightMode ? "text-[#1572d3]" : "text-main"} text-lg shrink-0`}
                    />
                    <div>
                      <p
                        className={`text-[14px] font-bold uppercase tracking-tighter ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
                      >
                        Vehicle
                      </p>
                      <p
                        className={`font-bold text-sm ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
                      >
                        {bookingDetails.vehicleType}
                      </p>
                      <p
                        className={`font-medium text-[13px] mt-4 ${isLightMode ? "text-gray-500" : "text-foreground2"}`}
                      >
                        {bookingDetails.extraWaitingHours > 0 ? (
                          <span
                            className={`${isLightMode ? "text-[#1572d3]" : "text-main"} font-bold`}
                          >
                            Extra Wait: {bookingDetails.extraWaitingHours}h (+$
                            {bookingDetails.extraWaitingCost?.toFixed(2)})
                          </span>
                        ) : (
                          <span>
                            {bookingDetails.maxWaitMinutes || 0}m Free Wait
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <VscBriefcase
                      className={`${isLightMode ? "text-[#1572d3]" : "text-main"} text-lg shrink-0`}
                    />
                    <div>
                      <p
                        className={`text-[14px] font-bold whitespace-nowrap uppercase tracking-tighter ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
                      >
                        Luggage
                      </p>
                      <div className="flex flex-col gap-2">
                        <div>
                          <p className={`text-[11px] font-bold uppercase tracking-tight mb-0.5 opacity-60 ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}>
                            Max Capacity:
                          </p>
                          <p className={`font-bold text-[11px] leading-tight ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}>
                            {typeof bookingDetails.maxLuggage === "object"
                              ? `${bookingDetails.maxLuggage.small || 0}S / ${bookingDetails.maxLuggage.medium || 0}M / ${bookingDetails.maxLuggage.large || 0}L`
                              : bookingDetails.maxLuggage || "—"}{" "}
                            Bags
                          </p>
                        </div>

                        {typeof bookingDetails.luggage === "object" &&
                          bookingDetails.luggage !== null && (
                            <div>
                              <p className={`text-[11px] font-bold uppercase tracking-tight mb-0.5 opacity-60 ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}>
                                Your Bags:
                              </p>
                              <span className={`block font-bold text-[11px] ${isLightMode ? "text-gray-500" : "text-foreground2"}`}>
                                ({bookingDetails.luggage.small || 0}S,{" "}
                                {bookingDetails.luggage.medium || 0}M,{" "}
                                {bookingDetails.luggage.large || 0}L)
                              </span>
                            </div>
                          )}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {hasAnyExtras && (
              <div
                className={`pt-4 border-t border-dashed ${isLightMode ? "border-gray-200" : "border-border1/50"}`}
              >
                <div className="flex items-start gap-4">
                  <VscChecklist
                    className={`${isLightMode ? "text-[#1572d3]" : "text-main"} text-xl mt-1 shrink-0`}
                  />
                  <div>
                    <p
                      className={`text-[14px] font-bold uppercase tracking-tighter ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
                    >
                      Equipment &amp; Enhancements
                    </p>
                    {hasOfferExtras ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                        {combinedOfferExtras.map((extra, idx) => {
                          const isFree = !extra.price || Number(extra.price) === 0 || isNaN(Number(extra.price));
                          return (
                            <div
                              key={idx}
                              className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border ${isLightMode ? "bg-white border-gray-200" : "bg-background2 border-border1/50"}`}
                            >
                              <p className={`text-[14px] font-bold truncate ${isLightMode ? "text-gray-800" : "text-foreground1"}`}>
                                {extra.label} {extra.quantity > 1 ? `x ${extra.quantity}` : ""}
                              </p>
                              <p className={`text-[13px] font-black shrink-0 ${isLightMode ? "text-[#1572d3]" : "text-main"}`}>
                                {isFree ? "Free" : `+$${(Number(extra.price) * (extra.quantity || 1)).toFixed(2)}`}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {standardExtras.map((extra, idx) => (
                          <span
                            key={idx}
                            className={`px-3 py-1 rounded-full text-[10px] font-bold border transition-all ${isLightMode
                              ? "bg-blue-50 border-blue-100 text-[#1572d3]"
                              : "bg-main/10 border-main/20 text-main"
                              }`}
                          >
                            {extra}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {bookingDetails.cancellationPolicy?.length > 0 && (
              <div
                className={`pt-4 border-t border-dashed ${isLightMode ? "border-gray-200" : "border-border1/50"
                  }`}
              >
                <div className="flex items-start gap-4">
                  <VscChecklist
                    className={`${isLightMode ? "text-[#1572d3]" : "text-main"} text-xl mt-1 shrink-0`}
                  />
                  <div>
                    <p
                      className={`text-[14px] font-bold uppercase tracking-tighter ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
                    >
                      Cancellation Policy
                    </p>
                    <ul className="mt-2 space-y-1">
                      {bookingDetails.cancellationPolicy.map((item, idx) => (
                        <li key={idx} className={`text-[11px] font-medium flex items-start gap-2 ${isLightMode ? "text-gray-600" : "text-foreground2"}`}>
                          <span className={`w-1 h-1 rounded-full mt-1.5 shrink-0 ${isLightMode ? "bg-[#1572d3]" : "bg-main"}`} />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {bookingDetails.includedInPrice?.length > 0 && (
              <div
                className={`pt-4 border-t border-dashed ${isLightMode ? "border-gray-200" : "border-border1/50"
                  }`}
              >
                <div className="flex items-start gap-4">
                  <VscChecklist
                    className={`${isLightMode ? "text-[#1572d3]" : "text-main"} text-xl mt-1 shrink-0`}
                  />
                  <div>
                    <p
                      className={`text-[14px] font-bold uppercase tracking-tighter ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
                    >
                      Included in the Price
                    </p>
                    <ul className="mt-2 space-y-1">
                      {bookingDetails.includedInPrice.map((item, idx) => (
                        <li key={idx} className={`text-[11px] font-medium flex items-start gap-2 ${isLightMode ? "text-gray-600" : "text-foreground2"}`}>
                          <span className={`w-1 h-1 rounded-full mt-1.5 shrink-0 ${isLightMode ? "bg-[#1572d3]" : "bg-main"}`} />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {bookingDetails.notes && bookingDetails.notes !== "None" && bookingDetails.notes !== "" && (
              <div
                className={`pt-4 border-t border-dashed ${isLightMode ? "border-gray-200" : "border-border1/50"
                  }`}
              >
                <div className="flex items-start gap-4">
                  <VscChecklist
                    className={`${isLightMode ? "text-[#1572d3]" : "text-main"} text-xl mt-1 shrink-0`}
                  />
                  <div>
                    <p
                      className={`text-[14px] font-bold uppercase tracking-tighter ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
                    >
                      Additional Notes
                    </p>
                    <p className={`mt-2 text-[13px] font-medium ${isLightMode ? "text-gray-600" : "text-foreground2"}`}>
                      {bookingDetails.notes}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <p
        className={`text-sm mt-8 mb-2 px-4 italic text-center ${isLightMode ? "text-gray-400" : "text-foreground2"}`}
      >
        A confirmation email has been sent to your inbox with all detailed
        information.
      </p>
    </div>
  );
};

const PaymentSuccess = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const bookingIdParam = searchParams.get("bookingId");
  const [isSaving, setIsSaving] = useState(true);
  const [saveError, setSaveError] = useState(null);
  const [bookingDetails, setBookingDetails] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const saveInitiated = useRef(false);
  const emailsSent = useRef(false);
  const smsTriggered = useRef(false);

  const visibleReceiptRef = useRef(null);
  const lightReceiptRef = useRef(null);

  const handleDownloadReceipt = async () => {
    if (!lightReceiptRef.current) return;

    setIsDownloading(true);
    try {
      // Small buffer to ensure everything is rendered in the hidden container
      await new Promise((resolve) => setTimeout(resolve, 500));

      const dataUrl = await toPng(lightReceiptRef.current, {
        pixelRatio: 3,
        cacheBust: true,
        backgroundColor: "white",
      });

      const link = document.createElement("a");
      const finalBookingId =
        bookingIdParam || bookingDetails?.bookingId || "Receipt";
      link.download = `booking-${finalBookingId}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Failed to generate receipt:", err);
      alert("Error generating Image. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  useEffect(() => {
    const handleSaveBooking = async () => {
      if (saveInitiated.current) return;
      saveInitiated.current = true;

      const tempBookingStr = localStorage.getItem("temp_booking");

      if (!tempBookingStr) {
        if (bookingIdParam) {
          try {
            const existingData = await getBookingById(bookingIdParam);
            if (existingData) {
              setBookingDetails(existingData);
              confetti({
                particleCount: 150,
                spread: 70,
                origin: { y: 0.6 },
                colors: ["#EDFF00", "#ffffff", "#000000"],
              });

              if (existingData.paymentStatus === "paid" && !smsTriggered.current) {
                smsTriggered.current = true;
                sendBookingSMS(bookingIdParam);
              }
            } else {
              setSaveError("Booking details not found in database.");
            }
          } catch (error) {
            console.error("Error fetching existing booking:", error);
            setSaveError("Failed to fetch booking details.");
          }
        }
        setIsSaving(false);
        return;
      }

      try {
        const tempBooking = JSON.parse(tempBookingStr);

        // Remove icon from extras items
        if (tempBooking.extras && Array.isArray(tempBooking.extras)) {
          tempBooking.extras = tempBooking.extras.map(({ ...rest }) => rest);
        }

        setBookingDetails(tempBooking);
        const finalBookingId = bookingIdParam || tempBooking.bookingId;

        // Persist bookingId in URL so refresh works after localStorage is cleared
        if (!bookingIdParam && finalBookingId) {
          setSearchParams({ bookingId: finalBookingId }, { replace: true });
        }

        await saveBooking({
          ...tempBooking,
          bookingId: finalBookingId,
          paymentStatus: "paid",
          updatedAt: new Date().toISOString(),
        });

        // Send confirmation emails (Side effect)
        if (!emailsSent.current) {
          emailsSent.current = true;
          // Run in background without blocking UI
          sendCustomerEmail({ ...tempBooking, bookingId: finalBookingId });
          sendAdminEmail({ ...tempBooking, bookingId: finalBookingId });
        }

        if (!smsTriggered.current) {
          smsTriggered.current = true;
          sendBookingSMS(finalBookingId);
        }

        localStorage.removeItem("temp_booking");
        if (tempBooking.offerId) {
          localStorage.removeItem(`booking_draft_${tempBooking.offerId}`);
        }
        clearBookingSession();
        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#EDFF00", "#ffffff", "#000000"],
        });
      } catch (error) {
        console.error("Error saving booking:", error);
        setSaveError(
          "Booking confirmed but failed to update record. Please contact support.",
        );
      } finally {
        setIsSaving(false);
      }
    };

    handleSaveBooking();
  }, [bookingIdParam]);

  if (isSaving) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background2">
        <Loader />
        <p className="mt-4 text-foreground2 font-medium">
          Finalizing your booking...
        </p>
      </div>
    );
  }

  const finalId = bookingIdParam || bookingDetails?.bookingId || "APT-PENDING";

  return (
    <>
      <SEO 
        title="Payment Successful | Airport Transfer Egypt"
        description="Your booking payment was successful."
      />
      <div className="min-h-screen bg-background2 py-16 print:bg-white print:py-0">
        <div className="container mx-auto max-w-2xl text-center print:max-w-none print:px-0">
        {/* Visible Receipt (Theme-aware) */}
        <div className="flex justify-center w-full mb-8">
          <div
            className="w-full animate-in fade-in slide-in-from-bottom-8 duration-700 ease-out"
          >
            <ReceiptUI
              bookingDetails={bookingDetails}
              bookingId={finalId}
              innerRef={visibleReceiptRef}
            />
          </div>
        </div>

        {/* Hidden Light Receipt (For Export Only) */}
        <div
          className="fixed -top-[9999px] left-0 pointer-events-none"
          aria-hidden="true"
        >
          <ReceiptUI
            bookingDetails={bookingDetails}
            bookingId={finalId}
            innerRef={lightReceiptRef}
            isLightMode={true}
          />
        </div>

        {/* Action Buttons */}
        <div
          className="flex flex-col sm:flex-row gap-4 mb-4 animate-in fade-in slide-in-from-bottom-5 duration-700 delay-300 print:hidden"
        >
          <Link
            to="/"
            className="flex-1 bg-background1 border border-border1 hover:bg-background2 text-foreground1 font-black py-4 rounded-2xl shadow-sm flex items-center justify-center gap-2 transition-all"
          >
            <VscHome className="text-xl" />
            Back to Home
          </Link>

          <button
            onClick={handleDownloadReceipt}
            disabled={isDownloading}
            className="flex-1 bg-main hover:bg-main/90 text-white font-black py-4 rounded-2xl shadow-lg shadow-main/20 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 hover:scale-105 active:scale-95"
          >
            {isDownloading ? (
              <>
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                <span>Generating...</span>
              </>
            ) : (
              <>
                <FiDownload className="text-xl" />
                <span>Download</span>
              </>
            )}
          </button>

          <button
            onClick={() => window.print()}
            className="flex-1 bg-background1 border border-border1 hover:bg-background2 text-foreground1 font-black py-4 rounded-2xl shadow-sm flex items-center justify-center gap-2 transition-all hover:scale-105 active:scale-95"
          >
            <FiPrinter className="text-xl" />
            <span>Print Receipt</span>
          </button>
        </div>

        {saveError && (
          <p
            className="mt-6 text-red-500 font-bold bg-red-500/10 p-4 rounded-2xl border border-red-500/20 animate-in fade-in duration-300"
          >
            {saveError}
          </p>
        )}
      </div>
    </div>
    </>
  );
};

export default PaymentSuccess;
