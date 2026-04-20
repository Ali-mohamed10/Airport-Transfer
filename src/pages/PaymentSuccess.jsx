import { useEffect, useState, useRef } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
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
import { FiDownload } from "react-icons/fi";
import confetti from "canvas-confetti";
import { saveBooking, getBookingById } from "../utils/bookingUtils";
import { sendCustomerEmail, sendAdminEmail } from "../utils/emailService";
import { toPng } from "html-to-image";
import Loader from "../components/Loader";
import { clearBookingSession } from "../utils/sessionUtils";

async function sendBookingSMS(bookingId) {
  try {
    // Using absolute URL to ensure we hit the Vercel backend, not the React SPA router
    const backendUrl = import.meta.env?.VITE_BACKEND_URL || "https://airport-payment.vercel.app";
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
  return (
    <div
      ref={innerRef}
      className={`relative overflow-hidden w-full text-left p-4 md:p-12 border ${
        isLightMode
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
        className={`absolute top-0 left-0 w-full h-2 ${isLightMode ? "bg-[#1572d3]" : "bg-main"}`}
      ></div>

      {/* Success Icon */}
      <div className="mb-8 flex justify-center">
        <div
          className={`w-24 h-24 rounded-full flex items-center justify-center text-white text-5xl shadow-lg ${
            isLightMode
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
        className={`mb-8 text-lg text-center ${isLightMode ? "text-gray-500" : "text-foreground2"}`}
      >
        Thank you for choosing 우리 Airport Transfer. Your booking has been
        confirmed.
      </p>

      {/* Booking Details Box */}
      <div
        className={`rounded-3xl p-6 mb-8 text-left space-y-4 border ${
          isLightMode
            ? "bg-gray-50 border-gray-100"
            : "bg-background2 border-border1"
        }`}
      >
        <div
          className={`flex justify-between flex-wrap items-center border-b pb-4 mb-4 gap-4 ${
            isLightMode ? "border-gray-200" : "border-border1"
          }`}
        >
          <div>
            <span
              className={`block font-bold uppercase text-[10px] tracking-widest ${isLightMode ? "text-gray-400" : "text-foreground2"}`}
            >
              Booking ID
            </span>
            <span
              className={`font-black text-xl ${isLightMode ? "text-[#1572d3]" : "text-main"}`}
            >
              #{bookingId}
            </span>
          </div>
          {bookingDetails?.priceTotal && (
            <div>
              <span
                className={`block font-bold uppercase text-[10px] tracking-widest ${isLightMode ? "text-gray-400" : "text-foreground2"}`}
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
                  ${bookingDetails.priceTotal.toFixed(2)}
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
                  className={`text-[10px] font-black uppercase tracking-tighter ${isLightMode ? "text-gray-400" : "text-foreground2"}`}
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

            <div className="flex items-start gap-4">
              <VscLocation
                className={`${isLightMode ? "text-[#1572d3]" : "text-main"} text-xl mt-1 shrink-0`}
              />
              <div>
                <p
                  className={`text-[10px] font-black uppercase tracking-tighter ${isLightMode ? "text-gray-400" : "text-foreground2"}`}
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
                  className={`text-[10px] font-black uppercase tracking-tighter ${isLightMode ? "text-gray-400" : "text-foreground2"}`}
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

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="flex items-center gap-3">
                <VscCalendar
                  className={`${isLightMode ? "text-[#1572d3]" : "text-main"} text-lg shrink-0`}
                />
                <div>
                  <p
                    className={`text-[10px] font-black uppercase tracking-tighter ${isLightMode ? "text-gray-400" : "text-foreground2"}`}
                  >
                    Pickup Date
                  </p>
                  <p
                    className={`font-bold text-sm ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
                  >
                    {bookingDetails.pickupDate}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <VscWatch
                  className={`${isLightMode ? "text-[#1572d3]" : "text-main"} text-lg shrink-0`}
                />
                <div>
                  <p
                    className={`text-[10px] font-black uppercase tracking-tighter ${isLightMode ? "text-gray-400" : "text-foreground2"}`}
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
                      className={`text-[10px] font-black uppercase tracking-tighter ${isLightMode ? "text-gray-400" : "text-foreground2"}`}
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
                      className={`text-[10px] font-black uppercase tracking-tighter ${isLightMode ? "text-gray-400" : "text-foreground2"}`}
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

            <div
              className={`grid grid-cols-2 gap-4 pt-4 border-t border-dashed ${
                isLightMode ? "border-gray-200" : "border-border1/50"
              }`}
            >
              <div className="flex items-center gap-3">
                <VscChecklist
                  className={`${isLightMode ? "text-[#1572d3]" : "text-main"} text-lg shrink-0`}
                />
                <div>
                  <p
                    className={`text-[10px] font-black uppercase tracking-tighter ${isLightMode ? "text-gray-400" : "text-foreground2"}`}
                  >
                    Vehicle
                  </p>
                  <p
                    className={`font-bold text-sm ${isLightMode ? "text-[#101828]" : "text-foreground1"}`}
                  >
                    {bookingDetails.vehicleType}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <VscBriefcase
                  className={`${isLightMode ? "text-[#1572d3]" : "text-main"} text-lg shrink-0`}
                />
                <div>
                  <p
                    className={`text-[10px] font-black uppercase tracking-tighter ${isLightMode ? "text-gray-400" : "text-foreground2"}`}
                  >
                    Luggage & Wait
                  </p>
                  <div className="flex flex-col gap-2">
                    <div>
                      <p className={`text-[9px] font-black uppercase tracking-tight mb-0.5 opacity-60 ${isLightMode ? "text-gray-400" : "text-foreground2"}`}>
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
                          <p className={`text-[9px] font-black uppercase tracking-tight mb-0.5 opacity-60 ${isLightMode ? "text-gray-400" : "text-foreground2"}`}>
                            Your Bags:
                          </p>
                          <span className={`block font-bold text-[10px] ${isLightMode ? "text-gray-500" : "text-foreground2"}`}>
                            ({bookingDetails.luggage.small || 0}S,{" "}
                            {bookingDetails.luggage.medium || 0}M,{" "}
                            {bookingDetails.luggage.large || 0}L)
                          </span>
                        </div>
                      )}
                  </div>
                  <p
                    className={`font-medium text-[10px] mt-1 ${isLightMode ? "text-gray-500" : "text-foreground2"}`}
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
            </div>

            {bookingDetails.extrasSummary?.length > 0 && (
              <div
                className={`pt-4 border-t border-dashed ${
                  isLightMode ? "border-gray-200" : "border-border1/50"
                }`}
              >
                <div className="flex items-start gap-4">
                  <VscChecklist
                    className={`${isLightMode ? "text-[#1572d3]" : "text-main"} text-xl mt-1 shrink-0`}
                  />
                  <div>
                    <p
                      className={`text-[10px] font-black uppercase tracking-tighter ${isLightMode ? "text-gray-400" : "text-foreground2"}`}
                    >
                      Equipment & Extras
                    </p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {bookingDetails.extrasSummary.map((extra, idx) => (
                        <span
                          key={idx}
                          className={`px-3 py-1 rounded-full text-[10px] font-bold border transition-all ${
                            isLightMode
                              ? "bg-blue-50 border-blue-100 text-[#1572d3]"
                              : "bg-main/10 border-main/20 text-main"
                          }`}
                        >
                          {extra}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <p
        className={`text-sm mt-8 mb-2 italic text-center ${isLightMode ? "text-gray-400" : "text-foreground2"}`}
      >
        A confirmation email has been sent to your inbox with all detailed
        information.
      </p>
    </div>
  );
};

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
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
        setBookingDetails(tempBooking);
        const finalBookingId = bookingIdParam || tempBooking.bookingId;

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
    <div className="min-h-screen bg-background2 py-16">
      <div className="container mx-auto px-4 max-w-2xl text-center">
        {/* Visible Receipt (Theme-aware) */}
        <div className="flex justify-center w-full mb-8">
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 30 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="w-full"
          >
            <ReceiptUI
              bookingDetails={bookingDetails}
              bookingId={finalId}
              innerRef={visibleReceiptRef}
            />
          </motion.div>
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
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4 mb-4"
        >
          <Link
            to="/"
            className="flex-1 bg-background1 border border-border1 hover:bg-background2 text-foreground1 font-black py-4 rounded-2xl shadow-sm flex items-center justify-center gap-2 transition-all"
          >
            <VscHome className="text-xl" />
            Back to Home
          </Link>

          <motion.button
            whileHover={{ scale: isDownloading ? 1 : 1.02 }}
            whileTap={{ scale: isDownloading ? 1 : 0.98 }}
            onClick={handleDownloadReceipt}
            disabled={isDownloading}
            className="flex-1 bg-main hover:bg-main/90 text-white font-black py-4 rounded-2xl shadow-lg shadow-main/20 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isDownloading ? (
              <>
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                <span>Generating PNG...</span>
              </>
            ) : (
              <>
                <FiDownload className="text-xl" />
                <span>Download Receipt</span>
              </>
            )}
          </motion.button>
        </motion.div>

        {saveError && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-6 text-red-500 font-bold bg-red-500/10 p-4 rounded-2xl border border-red-500/20"
          >
            {saveError}
          </motion.p>
        )}
      </div>
    </div>
  );
};

export default PaymentSuccess;
