import { VscError, VscRefresh, VscHome } from "react-icons/vsc";
import { Link, useNavigate } from "react-router-dom";
import SEO from "../components/seo/SEO";

const PaymentFailed = () => {
  const navigate = useNavigate();

  return (
    <>
      <SEO 
        title="Payment Failed | Airport Transfer Egypt"
        description="Your booking payment failed. Please try again."
      />
      <div className="min-h-screen bg-background2 pt-28 pb-12 flex items-center justify-center">
        <div className="container mx-auto px-4 max-w-xl text-center">
        <div
          className="bg-background1 border border-border1 rounded-[2.5rem] p-12 shadow-2xl relative overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-700"
        >
          {/* Animated Background Element */}
          <div className="absolute top-0 left-0 w-full h-2 bg-red-500"></div>

          <div className="mb-8 flex justify-center">
            <div
              className="w-24 h-24 bg-red-500/10 rounded-full flex items-center justify-center text-red-500 text-5xl border-4 border-red-500/20 animate-in zoom-in-50 duration-500"
            >
              <VscError />
            </div>
          </div>

          <h1 className="text-4xl font-black text-foreground1 mb-4">
            Payment Failed
          </h1>
          <p className="text-foreground2 mb-8 text-lg">
            We couldn't process your payment. This could be due to insufficient
            funds, an expired card, or a temporary issue with the payment
            gateway.
          </p>

          <div className="bg-red-500/5 border border-red-500/10 rounded-3xl p-6 mb-8 text-left">
            <h3 className="text-red-500 font-bold mb-2 flex items-center gap-2">
              Possible solutions:
            </h3>
            <ul className="text-foreground2 text-sm space-y-2 list-disc pl-5 font-medium">
              <li>Check your card details and try again</li>
              <li>Ensure you have sufficient balance</li>
              <li>Contact your bank for more information</li>
              <li>Try a different payment method</li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => navigate(-1)}
              className="flex-1 bg-red-500 hover:bg-red-600 text-white font-black py-4 rounded-2xl shadow-xl shadow-red-500/20 flex items-center justify-center gap-2 transition-all"
            >
              <VscRefresh className="text-xl" />
              Retry Payment
            </button>
            <Link
              to="/"
              className="flex-1 border border-border1 hover:bg-background2 text-foreground1 font-black py-4 rounded-2xl flex items-center justify-center gap-2 transition-all"
            >
              <VscHome className="text-xl" />
              Back Home
            </Link>
          </div>
        </div>

        <p className="mt-8 text-foreground2 text-sm font-medium">
          If you continue to have issues, please contact our support team.
        </p>
        </div>
      </div>
    </>
  );
};

export default PaymentFailed;
