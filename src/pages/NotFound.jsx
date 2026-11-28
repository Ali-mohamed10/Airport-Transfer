import { Link } from "react-router-dom";
import { HiArrowLeft } from "react-icons/hi";
import SEO from "../components/seo/SEO";

const NotFound = () => {
  return (
    <>
      <SEO 
        title="Page Not Found | Airport Transfer Egypt"
        description="The page you are looking for does not exist."
      />
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center bg-background1 transition-colors duration-300">
        <div
        className="relative animate-in zoom-in-95 duration-1000"
      >
        <h1
          className="text-[12rem] md:text-[15rem] font-black text-main opacity-10 dark:opacity-20 select-none leading-none animate-bounce"
          style={{ animationDuration: '4s' }}
        >
          404
        </h1>

        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full">
          <h2
            className="text-3xl md:text-5xl font-bold text-text1 mb-4 animate-in fade-in slide-in-from-bottom-5 duration-700 delay-300"
          >
            Page Not Found
          </h2>
          <p
            className="text-text2 max-w-md mx-auto mb-8 text-base md:text-lg px-4 animate-in fade-in slide-in-from-bottom-5 duration-700 delay-500"
          >
            The destination you're looking for doesn't exist. It might have been
            moved or the road has been closed.
          </p>

          <div
            className="animate-in fade-in slide-in-from-bottom-5 duration-700 delay-700"
          >
            <Link
              to="/"
              className="inline-flex items-center gap-2 bg-main text-white px-8 py-3 rounded-full font-semibold hover:bg-main/90 transition-all shadow-[0_10px_20px_-10px_rgba(21,114,211,0.5)] active:scale-95"
            >
              <HiArrowLeft className="text-xl" />
              <span>Drive Back Home</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Decorative background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-main/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-second/5 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>
    </div>
    </>
  );
};

export default NotFound;
