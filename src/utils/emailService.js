import emailjs from "@emailjs/browser";

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL;
const EDITOR_EMAILS = import.meta.env.VITE_EDITOR_EMAILS?.split(",") || [];

// Filter out editor emails from the admin email list used for alerts
const filteredAdminEmails = ADMIN_EMAIL?.split(",")
  .filter(email => !EDITOR_EMAILS.includes(email.trim()))
  .join(",");

/**
 * Format booking data for EmailJS templates
 */
const prepareParams = (bookingData) => {
  return {
    title: "Airport Transfer Booking Confirmation",
    name: bookingData.customerName || "Customer",
    email: bookingData.customerEmail || "",
    customer_name: bookingData.customerName || "Customer",
    customer_email: bookingData.customerEmail || "",
    phone: bookingData.customerPhone || "N/A",
    from_location: bookingData.from?.address || "N/A",
    to_location: bookingData.destination?.address || "N/A",
    pickup_datetime:
      `${bookingData.pickupDate || ""} ${bookingData.pickupTime || ""}`.trim(),
    return_datetime: bookingData.isReturn
      ? `${bookingData.returnDate || ""} ${bookingData.returnTime || ""}`.trim()
      : "One-Way Trip",
    people: bookingData.people || "1",
    vehicle_name: bookingData.vehicleType || "Standard Vehicle",
    selected_luggage: (function() {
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
    max_wait: bookingData.maxWaitMinutes || "0",
    wait_time_info:
      bookingData.extraWaitingHours > 0
        ? `Extra Wait: ${bookingData.extraWaitingHours}h (+$${(bookingData.extraWaitingCost || 0).toFixed(2)})`
        : `${bookingData.maxWaitMinutes || 0} Minutes Free`,
    selected_extras:
      bookingData.extrasSummary?.length > 0
        ? bookingData.extrasSummary.join(", ")
        : "None",
    admin_email: filteredAdminEmails,
    from_email: "reservation@egyptairporttransfers.com",
    reply_to: "reservation@egyptairporttransfers.com",
  };
};

/**
 * Send confirmation email to the customer
 */
export const sendCustomerEmail = async (bookingData) => {
  if (!bookingData) return;

  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_CUSTOMER;
  const params = prepareParams(bookingData);

  try {
    const response = await emailjs.send(
      SERVICE_ID,
      templateId,
      params,
      PUBLIC_KEY,
    );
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

  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ADMIN;
  const params = prepareParams(bookingData);

  try {
    const response = await emailjs.send(
      SERVICE_ID,
      templateId,
      params,
      PUBLIC_KEY,
    );
    return response;
  } catch (error) {
    console.error("EmailJS Admin Error:", error);
    return null;
  }
};
