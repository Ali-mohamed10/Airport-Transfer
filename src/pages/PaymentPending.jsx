import { useSearchParams, Link } from "react-router-dom";
import { HiOutlineClock } from "react-icons/hi";
import { VscHome } from "react-icons/vsc";

const PaymentPending = () => {
  const [searchParams] = useSearchParams();
  const bookingId = searchParams.get("bookingId");

  return (
    <div className="min-h-screen bg-background2 py-16">
      <div className="container mx-auto px-4 max-w-2xl text-center">
        <div
          className="bg-background1 border border-border1 rounded-3xl p-8 shadow-xl animate-in fade-in slide-in-from-bottom-8 duration-700 ease-out"
        >
          <div className="w-24 h-24 rounded-full bg-yellow-500 text-white flex items-center justify-center text-5xl mx-auto mb-6 shadow-lg shadow-yellow-500/30">
            <HiOutlineClock />
          </div>

          <h1 className="text-3xl font-black text-foreground1 mb-4">
            Payment Pending
          </h1>
          
          <p className="text-foreground2 mb-8 text-lg">
            Your booking is currently on hold. We are waiting for the payment to be confirmed.
            {bookingId && (
              <span className="block mt-2 font-bold p-2 bg-background2 rounded-lg">
                Booking ID: {bookingId}
              </span>
            )}
          </p>

          <p className="text-sm text-foreground2 mb-8">
            If you used a cash-based payment method like Fawry or Aman, please complete the payment at your nearest branch before the reference code expires.
          </p>

          <Link
            to="/"
            className="w-full bg-main hover:bg-main/90 text-white font-black py-4 rounded-2xl shadow-lg shadow-main/20 flex items-center justify-center gap-3 transition-colors"
          >
            <VscHome className="text-xl" />
            Return to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PaymentPending;
