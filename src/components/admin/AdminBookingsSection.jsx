import { useState, useEffect, useMemo } from "react";
import { db } from "../../config/firebase";
import { collection, onSnapshot, query, orderBy, deleteDoc, doc } from "firebase/firestore";
import BookingDetailsModal from "./BookingDetailsModal";
import { formatDate } from "../../utils/dateUtils";
import {
  HiOutlineCalendar,
  HiOutlineCash,
  HiOutlineSearch,
  HiOutlineInformationCircle,
  HiOutlinePrinter,
} from "react-icons/hi";

const AdminBookingsSection = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterMonth, setFilterMonth] = useState(new Date().getMonth() + 1); // Default to current month (1-12)
  const [filterYear] = useState(new Date().getFullYear());
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("transfers"); // "transfers" or "offers"

  const handlePrint = () => {
    const tableElement = document.querySelector("#printable-bookings-table table");
    if (!tableElement) return;

    const printContent = tableElement.outerHTML;
    const iframe = document.createElement("iframe");
    iframe.style.display = "none";
    document.body.appendChild(iframe);

    const reportTitle = activeTab === "transfers" ? "Transfer Bookings Report" : "Offer Bookings Report";
    const dateStr = new Date().toLocaleDateString();

    iframe.contentWindow.document.open();
    iframe.contentWindow.document.write(`
      <html>
        <head>
          <title>${reportTitle}</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 20px; color: black; background: white; margin: 0; }
            @page { size: landscape; margin: 15mm; }
            h1 { text-align: center; font-size: 24px; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
            p.date { text-align: right; font-size: 12px; color: #555; }
            table { width: 100%; border-collapse: collapse; font-size: 11px; }
            th, td { border: 1px solid #ddd; padding: 8px 10px; text-align: left; vertical-align: top; }
            th { background-color: #f8f9fa; font-weight: bold; color: #333; text-transform: uppercase; }
            tr:nth-child(even) { background-color: #fcfcfc; }
            /* Strip out tailwind classes that might interfere */
            * { text-decoration: none !important; }
            a { color: black !important; }
            .truncate { white-space: normal !important; overflow: visible !important; }
          </style>
        </head>
        <body>
          <p class="date">Printed: ${dateStr}</p>
          <h1>${reportTitle}</h1>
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

  const handleDeleteBooking = async (id) => {
    if (window.confirm("Are you sure you want to delete this booking?")) {
      try {
        await deleteDoc(doc(db, "bookings", id));
        setIsModalOpen(false);
        setSelectedBooking(null);
      } catch (err) {
        console.error("Booking deletion failed:", err);
        alert("Failed to delete booking.");
      }
    }
  };

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    const q = query(collection(db, "bookings"), orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setBookings(data);
        setLoading(false);
      },
      (err) => {
        console.error("Bookings Listen Error:", err);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  const handleRowClick = (booking) => {
    setSelectedBooking(booking);
    setIsModalOpen(true);
  };

  const months = [
    { value: 0, label: "All Bookings" },
    { value: 1, label: "January" },
    { value: 2, label: "February" },
    { value: 3, label: "March" },
    { value: 4, label: "April" },
    { value: 5, label: "May" },
    { value: 6, label: "June" },
    { value: 7, label: "July" },
    { value: 8, label: "August" },
    { value: 9, label: "September" },
    { value: 10, label: "October" },
    { value: 11, label: "November" },
    { value: 12, label: "December" },
  ];

  // Filtering Logic using useMemo for performance
  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      // 1. Month/Year Filter (if not All Bookings)
      let matchesMonth = true;
      if (filterMonth !== 0) {
        const dateToUse = booking.bookingType === "offer" ? booking.selectedDate : booking.pickupDate;
        if (!dateToUse) {
          matchesMonth = false;
        } else {
          const dateParts = dateToUse.split("-");
          const month = parseInt(dateParts[1]);
          const year = parseInt(dateParts[0]);
          matchesMonth = month === filterMonth && year === filterYear;
        }
      }

      // 2. Search Filter (Booking ID or Customer Name)
      let matchesSearch = true;
      if (debouncedSearchTerm.trim()) {
        const term = debouncedSearchTerm.toLowerCase();
        const bId = (booking.bookingId || booking.id || "").toLowerCase();
        const name = (booking.customerName || "").toLowerCase();
        const flight = (booking.flightNumber || "").toLowerCase();
        matchesSearch = bId.includes(term) || name.includes(term) || flight.includes(term);
      }

      // 3. Paid Status Filter
      const isPaid = booking.paymentStatus?.toLowerCase() === "paid";

      // 4. Type Filter
      const isOffer = booking.bookingType === "offer";
      const matchesTab = activeTab === "transfers" ? !isOffer : isOffer;

      return matchesMonth && matchesSearch && isPaid && matchesTab;
    });
  }, [bookings, filterMonth, filterYear, debouncedSearchTerm, activeTab]);

  // Revenue Calculation
  const totalRevenue = useMemo(() => {
    return filteredBookings
      .filter((b) => b.paymentStatus === "paid")
      .reduce((acc, curr) => acc + (Number(curr.priceTotal) || 0), 0);
  }, [filteredBookings]);

  const renderLocation = (loc, fall) => {
    const extract = (val) => {
      if (!val) return null;
      if (typeof val === "string") return val;
      if (typeof val === "object")
        return val.label || val.address || val.name || null;
      return null;
    };
    return extract(loc) || extract(fall) || "---";
  };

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

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-20 bg-whites dark:bg-card rounded-3xl border border-border1" />
        <div className="h-96 bg-whites dark:bg-card rounded-3xl border border-border1" />
      </div>
    );
  }

  return (
    <div
      className="space-y-8 animate-in fade-in slide-in-from-bottom-5 duration-700"
    >
      {/* Header & Filters */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6">
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-foreground1">
            Bookings Management
          </h2>
          <p className="text-foreground2 italic">
            Track, filter and manage all customer transfers
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-4">
          {/* Search Input */}
          <div className="flex flex-col gap-2 w-full md:w-64">
            <label className="text-xs font-bold text-foreground2 uppercase tracking-wider ml-1">
              Search Bookings
            </label>
            <div className="relative">
              <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground2" />
              <input
                type="text"
                placeholder="ID or Customer Name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-whites dark:bg-card border border-border1 pl-11 pr-4 py-2.5 rounded-xl text-foreground1 font-medium outline-none focus:ring-2 focus:ring-main/20 focus:border-main transition-all"
              />
            </div>
          </div>

          {/* Month Filter */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-foreground2 uppercase tracking-wider ml-1">
              Filter by Month
            </label>
            <div className="flex items-center gap-2">
              <select
                value={filterMonth}
                onChange={(e) => setFilterMonth(parseInt(e.target.value))}
                className="bg-whites dark:bg-card border border-border1 px-4 py-2.5 rounded-xl text-foreground1 font-bold outline-none focus:ring-2 focus:ring-main/20 focus:border-main cursor-pointer min-w-[160px]"
              >
                {months.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>

              <button
                onClick={handlePrint}
                className="flex items-center gap-2 px-4 py-2.5 bg-background2 dark:bg-background1 border border-border1 text-foreground1 rounded-xl font-bold hover:bg-main hover:text-white transition-all cursor-pointer shadow-sm group"
                title="Print Bookings Table"
              >
                <HiOutlinePrinter className="text-xl group-hover:scale-110 transition-transform" />
                <span className="hidden sm:inline">Print</span>
              </button>
            </div>
          </div>

          {/* Export Placeholder */}
          {/* <div className="flex flex-col gap-2">
            ...
          </div> */}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-6 border-b border-border1">
        <button
          onClick={() => setActiveTab("transfers")}
          className={`pb-3 font-bold uppercase tracking-wider text-sm transition-all border-b-2 cursor-pointer ${
            activeTab === "transfers"
              ? "border-main text-main"
              : "border-transparent text-foreground2 hover:text-foreground1"
          }`}
        >
          Transfer Bookings
        </button>
        <button
          onClick={() => setActiveTab("offers")}
          className={`pb-3 font-bold uppercase tracking-wider text-sm transition-all border-b-2 cursor-pointer ${
            activeTab === "offers"
              ? "border-main text-main"
              : "border-transparent text-foreground2 hover:text-foreground1"
          }`}
        >
          Offer Bookings
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-main/5 border border-main/10 p-6 rounded-3xl flex items-center gap-5">
          <div className="w-14 h-14 bg-main text-white rounded-2xl flex items-center justify-center shadow-lg shadow-main/20">
            <HiOutlineCash className="text-3xl" />
          </div>
          <div>
            <p className="text-foreground2 text-sm font-medium">
              Monthly Revenue (Paid)
            </p>
            <h4 className="text-2xl font-black text-foreground1">
              $
              {totalRevenue.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </h4>
          </div>
        </div>

        <div className="bg-blue-500/5 border border-blue-500/10 p-6 rounded-3xl flex items-center gap-5">
          <div className="w-14 h-14 bg-blue-500 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <HiOutlineCalendar className="text-3xl" />
          </div>
          <div>
            <p className="text-foreground2 text-sm font-medium">
              Total Bookings
            </p>
            <h4 className="text-2xl font-black text-foreground1">
              {filteredBookings.length}
            </h4>
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div
        id="printable-bookings-table"
        className="bg-background1 border border-border1 rounded-3xl overflow-hidden shadow-sm"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-background2/50 dark:bg-background1/30 border-b border-border1">
                <th className="px-6 py-4 text-xs font-black text-foreground2 uppercase tracking-wider sticky top-0">
                  Booking ID
                </th>
                <th className="px-6 py-4 text-xs font-black text-foreground2 uppercase tracking-wider sticky top-0">
                  Customer
                </th>
                <th className="px-6 py-4 text-xs font-black text-foreground2 uppercase tracking-wider sticky top-0">
                  Email
                </th>
                <th className="px-6 py-4 text-xs font-black text-foreground2 uppercase tracking-wider sticky top-0">
                  Phone
                </th>
                {activeTab === "transfers" && (
                  <th className="px-6 py-4 text-xs font-black text-foreground2 uppercase tracking-wider sticky top-0">
                    Flight
                  </th>
                )}
                {activeTab === "transfers" ? (
                  <>
                    <th className="px-6 py-4 text-xs font-black text-foreground2 uppercase tracking-wider sticky top-0">
                      From
                    </th>
                    <th className="px-6 py-4 text-xs font-black text-foreground2 uppercase tracking-wider sticky top-0">
                      Destination
                    </th>
                    <th className="px-6 py-4 text-xs font-black text-foreground2 uppercase tracking-wider sticky top-0">
                      Pickup
                    </th>
                    <th className="px-6 py-4 text-xs font-black text-foreground2 uppercase tracking-wider sticky top-0">
                      Return
                    </th>
                    <th className="px-6 py-4 text-xs font-black text-foreground2 uppercase tracking-wider sticky top-0">
                      Vehicle
                    </th>
                    <th className="px-6 py-4 text-xs font-black text-foreground2 uppercase tracking-wider sticky top-0">
                      Luggage
                    </th>
                    <th className="px-6 py-4 text-xs font-black text-foreground2 uppercase tracking-wider sticky top-0">
                      Extras
                    </th>
                    <th className="px-6 py-4 text-xs font-black text-foreground2 uppercase tracking-wider sticky top-0">
                      Waiting
                    </th>
                    <th className="px-6 py-4 text-xs font-black text-foreground2 uppercase tracking-wider sticky top-0">
                      Details
                    </th>
                  </>
                ) : (
                  <>
                    <th className="px-6 py-4 text-xs font-black text-foreground2 uppercase tracking-wider sticky top-0">
                      Offer Title
                    </th>
                    <th className="px-6 py-4 text-xs font-black text-foreground2 uppercase tracking-wider sticky top-0">
                      Selected Date
                    </th>
                    <th className="px-6 py-4 text-xs font-black text-foreground2 uppercase tracking-wider sticky top-0">
                      Tickets
                    </th>
                    <th className="px-6 py-4 text-xs font-black text-foreground2 uppercase tracking-wider sticky top-0">
                      Waiting
                    </th>
                    <th className="px-6 py-4 text-xs font-black text-foreground2 uppercase tracking-wider sticky top-0">
                      People
                    </th>
                  </>
                )}
                <th className="px-6 py-4 text-xs font-black text-foreground2 uppercase tracking-wider sticky top-0">
                  Price
                </th>
                <th className="px-6 py-4 text-xs font-black text-foreground2 uppercase tracking-wider sticky top-0">
                  Status
                </th>
                <th className="px-6 py-4 text-xs font-black text-foreground2 uppercase tracking-wider sticky top-0">
                  Created
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border1">{filteredBookings.length > 0
                ? filteredBookings.map((booking) => (
                  <tr
                    key={booking.id}
                    onClick={() => handleRowClick(booking)}
                    className="hover:bg-background2/30 transition-colors cursor-pointer group animate-in fade-in duration-300"
                  >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-mono text-sm font-bold text-main">
                          {booking.bookingId || booking.id.slice(0, 8)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-bold text-foreground1">
                          {booking.customerName || "---"}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {booking.customerEmail ? (
                          <a
                            href={`mailto:${booking.customerEmail}`}
                            className="text-xs font-medium text-main hover:underline"
                          >
                            {booking.customerEmail}
                          </a>
                        ) : (
                          "---"
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-xs text-foreground2">
                        {booking.customerPhone || "---"}
                      </td>
                      {activeTab === "transfers" && (
                        <td className="px-6 py-4 whitespace-nowrap text-xs font-bold text-main uppercase">
                          {booking.flightNumber || "---"}
                        </td>
                      )}
                      
                      {activeTab === "transfers" ? (
                        <>
                          <td className="px-6 py-4 max-w-[180px]">
                            <p
                              className="text-xs text-foreground1 font-medium truncate"
                              title={renderLocation(
                                booking.from,
                                booking.origin || booking.fromAddress,
                              )}
                            >
                              {renderLocation(
                                booking.from,
                                booking.origin || booking.fromAddress,
                              )}
                            </p>
                          </td>
                          <td className="px-6 py-4 max-w-[180px]">
                            <p
                              className="text-xs text-foreground1 font-medium truncate"
                              title={renderLocation(
                                booking.to,
                                booking.destination || booking.toAddress,
                              )}
                            >
                              {renderLocation(
                                booking.to,
                                booking.destination || booking.toAddress,
                              )}
                            </p>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex flex-col">
                              <span className="text-sm font-bold text-foreground1">
                                {booking.pickupDate}
                              </span>
                              <span className="text-xs text-foreground2">
                                {booking.pickupTime}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {booking.isReturn ? (
                              <div className="flex flex-col">
                                <span className="text-[10px] font-black uppercase text-main mb-1">
                                  Return Trip
                                </span>
                                <span className="text-xs font-bold text-foreground1">
                                  {booking.returnDate}
                                </span>
                                <span className="text-[10px] text-foreground2">
                                  {booking.returnTime}
                                </span>
                              </div>
                            ) : (
                              <span className="text-[10px] text-foreground2 italic opacity-50 uppercase tracking-widest font-bold">
                                One Way
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-foreground1 uppercase">
                            {booking.vehicleType}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-xs font-bold text-main">
                            {typeof booking.luggage === "object" &&
                            booking.luggage !== null
                              ? `${booking.luggage.small || 0}S / ${booking.luggage.medium || 0}M / ${booking.luggage.large || 0}L`
                              : `${booking.luggage || 0} Bags`}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {booking.extrasSummary?.length > 0 ? (
                              <div className="flex flex-wrap gap-1">
                                {booking.extrasSummary.map((e, i) => (
                                  <span
                                    key={i}
                                    className="text-[10px] bg-main/10 text-main border border-main/20 px-2 py-0.5 rounded-md font-bold truncate"
                                  >
                                    {e}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="text-[10px] text-foreground2 italic opacity-50 uppercase tracking-widest font-bold">
                                None
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            {booking.extraWaitingHours > 0 ? (
                              <div className="flex flex-col">
                                <span className="text-sm font-bold text-green-500">
                                  +{booking.extraWaitingHours}h Wait
                                </span>
                                <span className="text-[10px] text-foreground2 shadow-sm">
                                  (+${Number(booking.extraWaitingCost || 0).toFixed(2)})
                                </span>
                              </div>
                            ) : (
                              <span className="text-xs text-foreground2 opacity-60">
                                {booking.maxWaitMinutes || 0}m Free
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-3 text-xs text-foreground2">
                              <span>{booking.people} Pax</span>
                              <span>•</span>
                              <span>{booking.distanceKm} KM</span>
                            </div>
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="px-6 py-4 max-w-[200px] whitespace-normal">
                            <p className="text-xs text-foreground1 font-bold line-clamp-2">
                              {booking.offerTitle || "---"}
                            </p>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-sm font-bold text-foreground1">
                              {booking.selectedDate || "---"}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {booking.tickets?.length > 0 ? (
                              <div className="flex flex-col gap-1">
                                {booking.tickets.map((t, idx) => (
                                  <span key={idx} className="text-[10px] font-bold text-main bg-main/10 px-2 py-0.5 rounded-md w-fit">
                                    {t.quantity}x {t.label}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="text-[10px] text-foreground2 italic">None</span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {booking.waitHours > 0 ? (
                              <div className="flex flex-col">
                                <span className="text-[10px] font-bold text-green-500">
                                  +{booking.waitHours}h Wait
                                </span>
                                <span className="text-[10px] text-foreground2">
                                  (+${Number(booking.waitHours * (booking.pricePerHour || 0)).toFixed(2)})
                                </span>
                              </div>
                            ) : (
                              <span className="text-[10px] text-foreground2 italic">None</span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-sm font-bold text-foreground1">{booking.people || 0} Persons</span>
                          </td>
                        </>
                      )}

                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-black text-foreground1">
                          ${Number(booking.priceTotal || 0).toFixed(2)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${getStatusStyle(booking.paymentStatus)}`}
                        >
                          {booking.paymentStatus || "pending"}
                        </span>
                      </td>

                      {/* Created */}
                      <td className="px-6 py-4 whitespace-nowrap text-xs text-foreground2 italic">
                        {formatDate(booking.createdAt)}
                      </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="16" className="px-6 py-16 text-center">
                      <HiOutlineInformationCircle className="text-5xl text-foreground2 opacity-20 mx-auto mb-4" />
                      <h4 className="text-lg font-bold text-foreground1">
                        No bookings found
                      </h4>
                      <p className="text-foreground2 italic">
                        Adjust your filters to see more results.
                      </p>
                    </td>
                  </tr>
                )}</tbody>
          </table>
        </div>
      </div>

      {/* Details Modal */}
      <BookingDetailsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        booking={selectedBooking}
        onDelete={handleDeleteBooking}
      />

      {/* Printer CSS Override */}
      <style>{`
        @media print {
          /* Hide everything first */
          body * {
            visibility: hidden;
          }
          /* Show table and its children */
          #printable-bookings-table, 
          #printable-bookings-table * {
            visibility: visible;
          }
          /* Position table at the top */
          #printable-bookings-table {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            border: none !important;
            box-shadow: none !important;
            background: white !important;
            color: black !important;
          }
          /* Table optimization for print */
          table {
            width: 100% !important;
            border-collapse: collapse !important;
          }
          th, td {
            border: 1px solid #ddd !important;
            padding: 8px !important;
            color: black !important;
            background: white !important;
          }
          th {
            background: #f4f4f4 !important;
            -webkit-print-color-adjust: exact;
          }
          /* Avoid page breaks inside rows */
          tr {
            page-break-inside: avoid;
          }
          /* Professional tweaks */
          .text-main { color: #000 !important; }
          .bg-main { background: #eee !important; }
        }
      `}</style>
    </div>
  );
};

export default AdminBookingsSection;
