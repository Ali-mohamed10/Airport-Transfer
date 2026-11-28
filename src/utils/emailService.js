import emailjs from "@emailjs/browser";

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const SERVICE_ID_OFFER = import.meta.env.VITE_EMAILJS_SERVICE_ID_OFFER || SERVICE_ID;
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
const PUBLIC_KEY_OFFER = import.meta.env.VITE_EMAILJS_PUBLIC_KEY_OFFER || PUBLIC_KEY;
const ADMIN_EMAIL = "reservations@egyptairporttransfers.com,ali.dev400@gmail.com";
const EDITOR_EMAILS = import.meta.env.VITE_EDITOR_EMAILS?.split(",").map(e => e.trim().toLowerCase()) || [];

// Filter out editor emails from the admin email list used for alerts
const filteredAdminEmails = ADMIN_EMAIL?.split(",")
  .filter(email => !EDITOR_EMAILS.includes(email.trim().toLowerCase()))
  .join(",");

/**
 * Format booking data for EmailJS templates
 */
const prepareParams = (bookingData) => {
  const isOffer = bookingData.bookingType === 'offer';
  
  return {
    title: isOffer ? `Booking Confirmation: ${bookingData.offerTitle}` : "Airport Transfer Booking Confirmation",
    name: bookingData.customerName || "Customer",
    email: bookingData.customerEmail || "",
    to_email: bookingData.customerEmail || "",
    customer_name: bookingData.customerName || "Customer",
    customer_email: bookingData.customerEmail || "",
    phone: bookingData.customerPhone || "N/A",
    from_location: bookingData.from?.address || "N/A",
    to_location: bookingData.destination?.address || "N/A",
    admin_email: filteredAdminEmails,
    reply_to: "reservations@egyptairporttransfers.com",
    
    // Offer specific fields
    offer_title: bookingData.offerTitle || "",
    pickup_location: bookingData.pickupLocation?.label || bookingData.pickupLocation || "N/A",
    dropoff_location: bookingData.dropoffLocation?.label || bookingData.dropoffLocation || "N/A",
    tickets_info: bookingData.tickets?.filter(t => !t.isExtra).map(t => `${t.label} x ${t.quantity}`).join(", ") || "",
    
    pickup_datetime: isOffer 
      ? `${bookingData.selectedDate || ""} ${bookingData.pickupTime || ""}`.trim()
      : `${bookingData.pickupDate || ""} ${bookingData.pickupTime || ""}`.trim(),
    
    return_datetime: bookingData.isReturn
      ? `${bookingData.returnDate || ""} ${bookingData.returnTime || ""}`.trim()
      : "One-Way Trip",
    people: bookingData.people || "1",
    vehicle_name: bookingData.vehicleType || "Standard Vehicle",
    selected_luggage: (function () {
      if (typeof bookingData.totalLuggage === 'number') return bookingData.totalLuggage;
      if (typeof bookingData.luggage === 'object' && bookingData.luggage !== null) {
        return (bookingData.luggage.small || 0) + (bookingData.luggage.medium || 0) + (bookingData.luggage.large || 0);
      }
      return bookingData.luggage || "0";
    })(),
    luggage_detail:
      typeof bookingData.luggage === "object" && bookingData.luggage !== null
        ? `Your Bags: (${bookingData.luggage.small || 0}S / ${bookingData.luggage.medium || 0}M / ${bookingData.luggage.large || 0}L)`
        : "",
    vehicle_luggage_capacity:
      typeof bookingData.maxLuggage === "object" &&
        bookingData.maxLuggage !== null
        ? `Max Capacity: ${bookingData.maxLuggage.small || 0}S / ${bookingData.maxLuggage.medium || 0}M / ${bookingData.maxLuggage.large || 0}L Bags`
        : `${bookingData.maxLuggage || "0"} Bags`,
    price_usd:
      typeof bookingData.priceTotal === "number"
        ? bookingData.priceTotal.toFixed(2)
        : bookingData.priceTotal || "0.00",
    booking_id: bookingData.bookingId || "N/A",
    flight_number: bookingData.flightNumber || "N/A",
    notes: bookingData.notes || "None",
    max_wait: bookingData.maxWaitMinutes || "0",
    wait_time_info:
      bookingData.extraWaitingHours > 0
        ? `Extra Wait: ${bookingData.extraWaitingHours}h (+$${(bookingData.extraWaitingCost || 0).toFixed(2)})`
        : `${bookingData.maxWaitMinutes || 0} Minutes Free`,
    selected_extras:
      bookingData.extras?.length > 0
        ? bookingData.extras.map(e => `${e.quantity > 1 ? `${e.quantity}x ` : ""}${e.label}`).join(", ")
        : (bookingData.extrasSummary?.length > 0
          ? bookingData.extrasSummary.join(", ")
          : "None"),
    cancellation_policy: bookingData.cancellationPolicy?.length > 0
      ? bookingData.cancellationPolicy.join("\n")
      : "",
    included_in_price: bookingData.includedInPrice?.length > 0
      ? bookingData.includedInPrice.join("\n")
      : "",
  };
};

/**
 * Send confirmation email to the customer
 */
export const sendCustomerEmail = async (bookingData) => {
  if (!bookingData) return;

  const isOffer = bookingData.bookingType === 'offer';
  const templateId = isOffer 
    ? (import.meta.env.VITE_EMAILJS_TEMPLATE_CUSTOMER_OFFER || import.meta.env.VITE_EMAILJS_TEMPLATE_CUSTOMER)
    : import.meta.env.VITE_EMAILJS_TEMPLATE_CUSTOMER;
    
  const params = prepareParams(bookingData);
  const serviceIdToUse = isOffer ? SERVICE_ID_OFFER : SERVICE_ID;
  const publicKeyToUse = isOffer ? PUBLIC_KEY_OFFER : PUBLIC_KEY;

  try {
    console.log("Sending Customer Email with params:", { serviceIdToUse, templateId, publicKeyToUse, email: params.customer_email });
    const response = await emailjs.send(
      serviceIdToUse,
      templateId,
      params,
      publicKeyToUse,
    );
    console.log("EmailJS Customer Success:", response);
    return response;
  } catch (error) {
    console.error("EmailJS Customer Error:", error);
    return null;
  }
};

/**
 * Send booking alert email to the admin
 */
export const sendAdminEmail = async (bookingData) => {
  if (!bookingData) return;

  const isOffer = bookingData.bookingType === 'offer';
  const templateId = isOffer 
    ? (import.meta.env.VITE_EMAILJS_TEMPLATE_ADMIN_OFFER || import.meta.env.VITE_EMAILJS_TEMPLATE_ADMIN)
    : import.meta.env.VITE_EMAILJS_TEMPLATE_ADMIN;
    
  const params = prepareParams(bookingData);
  const serviceIdToUse = isOffer ? SERVICE_ID_OFFER : SERVICE_ID;

  try {
    const response = await emailjs.send(
      serviceIdToUse,
      templateId,
      params,
      isOffer ? PUBLIC_KEY_OFFER : PUBLIC_KEY,
    );
    return response;
  } catch (error) {
    console.error("EmailJS Admin Error:", error);
    return null;
  }
};
