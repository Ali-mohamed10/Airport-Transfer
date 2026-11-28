import { lazy, Suspense } from "react";
import SEO from "../components/seo/SEO";
import { Link } from "react-router-dom";
import { HiArrowRight } from "react-icons/hi2";
import cairoAirportImg from "../assets/imgs/cairo-airport.png";
import hurghadaAirportImg from "../assets/imgs/International Airport/Hurghada-Airport.webp";
import luxorAirportImg from "../assets/imgs/International Airport/Luxor-Airport2.webp";
import sharmAirportImg from "../assets/imgs/International Airport/Sharm-El-Sheikh-Airport.webp";
import borgElArabAirportImg from "../assets/imgs/International Airport/Borg El Arab-International-Airport.webp";
import sphinxAirportImg from "../assets/imgs/International Airport/Sphinx_International_Airport.webp";
import marsaAlamAirportImg from "../assets/imgs/International Airport/marsa-alam-airport.webp";
import assiutAirportImg from "../assets/imgs/International Airport/Assiut-International-Airport.webp";
import sohagAirportImg from "../assets/imgs/International Airport/Sohag-International-Airport.webp";
import tabaAirportImg from "../assets/imgs/International Airport/Taba-International-Airport.webp";
import abuSimbelAirportImg from "../assets/imgs/International Airport/Abu-Simbel-Airport.webp";
import marsaMatruhAirportImg from "../assets/imgs/International Airport/Marsa-Matruh-Airport.webp";
import elAlameinAirportImg from "../assets/imgs/International Airport/El-Alamein-Airport.webp";
import portSaidAirportImg from "../assets/imgs/International Airport/Port-Said-Airport.webp";

// Reusable components
const Contact = lazy(() => import("../sections/Contact"));

const SectionFallback = () => (
  <div className="py-20 flex justify-center">
    <div className="w-8 h-8 border-4 border-main border-t-transparent rounded-full animate-spin" />
  </div>
);

const transferRoutes = [
  {
    id: "cairo",
    title: "Cairo Airport Transfer",
    description:
      "Reliable airport transfers to and from Cairo International Airport (CAI). Serving all of Cairo and Giza.",
    image: cairoAirportImg,
    href: "/cairo-airport-transfer",
    features: ["Private Cars", "Shuttles", "Meet & Greet", "Fixed Price"],
  },
  {
    id: "hurghada",
    title: "Hurghada Airport Transfer",
    description:
      "Comfortable and safe transfers from Hurghada Airport (HRG) to your resort in El Gouna, Makadi Bay or Soma Bay.",
    image: hurghadaAirportImg,
    href: "/hurghada-airport-transfer",
    features: [
      "Luxury Vans",
      "Air Conditioned",
      "24/7 Service",
      "No Hidden Fees",
    ],
  },
  {
    id: "sharm",
    title: "Sharm El-Sheikh Airport Transfer",
    description:
      "Direct transfers from Sharm El-Sheikh Airport (SSH) to your resort in Naama Bay, Hadaba, or Dahab.",
    image: sharmAirportImg,
    href: "/sharm-el-sheikh-airport-transfer",
    features: [
      "Luxury Vans",
      "Air Conditioned",
      "24/7 Service",
      "Professional Drivers",
    ],
  },
  {
    id: "luxor",
    title: "Luxor Airport Transfer",
    description:
      "Seamless transfers from Luxor International Airport (LXR) to East and West Bank hotels and Nile Cruises.",
    image: luxorAirportImg,
    href: "/luxor-airport-transfer",
    features: [
      "Comfortable Sedans",
      "Air Conditioned",
      "Fixed Price",
      "Meet & Greet",
    ],
  },
  {
    id: "abu-simbel",
    title: "Abu Simbel Airport Transfer",
    description:
      "Reliable airport transfers to and from Abu Simbel Airport (ABS). Serving local hotels and temples.",
    image: abuSimbelAirportImg,
    href: "/abu-simbel-airport-transfer",
    features: ["Comfortable Cars", "Fixed Price", "Meet & Greet"],
  },

  {
    id: "borg-el-arab",
    title: "Borg El Arab Airport Transfer",
    description:
      "Reliable and comfortable transfers from Borg El Arab Airport (HBE) to Alexandria and the North Coast.",
    image: borgElArabAirportImg,
    href: "/borg-el-arab-airport-transfer",
    features: ["Private Sedans", "Luxury Vans", "Fixed Price", "Meet & Greet"],
  },
  {
    id: "sphinx",
    title: "Sphinx Airport Transfer",
    description:
      "Fast access from Sphinx International Airport (SPX) to the Giza Pyramids, Grand Egyptian Museum, and Cairo.",
    image: sphinxAirportImg,
    href: "/sphinx-airport-transfer",
    features: [
      "Comfortable Cars",
      "Air Conditioned",
      "24/7 Service",
      "No Hidden Fees",
    ],
  },
  {
    id: "marsa-alam",
    title: "Marsa Alam Airport Transfer",
    description:
      "Comfortable and safe transfers from Marsa Alam Airport (RMF) to your resort in Port Ghalib and Coraya Bay.",
    image: marsaAlamAirportImg,
    href: "/marsa-alam-airport-transfer",
    features: ["Private Cars", "Shuttles", "Meet & Greet", "Fixed Price"],
  },
  {
    id: "assiut",
    title: "Assiut Airport Transfer",
    description:
      "Reliable airport transfers to and from Assiut International Airport (ATZ) serving all of Upper Egypt.",
    image: assiutAirportImg,
    href: "/assiut-airport-transfer",
    features: ["Comfortable Cars", "Air Conditioned", "24/7 Service"],
  },
  {
    id: "sohag",
    title: "Sohag Airport Transfer",
    description:
      "Direct transfers from Sohag International Airport (HMB) to Sohag city center and neighboring towns.",
    image: sohagAirportImg,
    href: "/sohag-airport-transfer",
    features: ["Private Sedans", "Luxury Vans", "Fixed Price"],
  },
  {
    id: "taba",
    title: "Taba Airport Transfer",
    description:
      "Fast access from Taba International Airport (TCP) to Taba Heights and South Sinai resorts.",
    image: tabaAirportImg,
    href: "/taba-airport-transfer",
    features: ["Private Cars", "Shuttles", "No Hidden Fees"],
  },
  {
    id: "marsa-matruh",
    title: "Marsa Matruh Airport Transfer",
    description:
      "Comfortable and safe transfers from Marsa Matruh Airport (MUH) to your resort in the North Coast.",
    image: marsaMatruhAirportImg,
    href: "/marsa-matruh-airport-transfer",
    features: ["Private Sedans", "Luxury Vans", "Fixed Price"],
  },
  {
    id: "el-alamein",
    title: "El Alamein Airport Transfer",
    description:
      "Fast access from El Alamein Airport (DBB) to New Alamein and North Coast resorts.",
    image: elAlameinAirportImg,
    href: "/el-alamein-airport-transfer",
    features: ["Private Cars", "Shuttles", "24/7 Service"],
  },
  {
    id: "port-said",
    title: "Port Said Airport Transfer",
    description:
      "Direct transfers from Port Said Airport (PSD) to the Canal Zone including Ismailia and Suez.",
    image: portSaidAirportImg,
    href: "/port-said-airport-transfer",
    features: ["Comfortable Sedans", "Fixed Price", "Meet & Greet"],
  },
];

export default function PopularTransfers() {
  return (
    <>
      <SEO
        title="Popular Airport Transfers in Egypt | Cairo, Hurghada & More"
        description="Discover our most popular airport transfer routes in Egypt. Book reliable, private, and comfortable rides from Cairo, Hurghada, and other major airports."
        keywords="egypt airport transfers, cairo transfers, hurghada transfers, popular routes egypt, private taxi egypt"
      />

      {/* Premium Hero Section */}
      <section className="relative py-10 overflow-hidden flex flex-col justify-center">
        {/* Abstract Background Elements */}
        <div className="absolute inset-0 bg-background1 z-0"></div>
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none opacity-40 dark:opacity-20">
          <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[70%] rounded-full bg-gradient-to-br from-main/30 to-transparent blur-[100px] animate-pulse"></div>
          <div className="absolute top-[20%] -right-[10%] w-[40%] h-[60%] rounded-full bg-gradient-to-bl from-blue-500/20 to-transparent blur-[120px]"></div>
        </div>

        <div className="container mx-auto px-6 relative z-10 text-center">
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <span className="inline-block py-1 px-3 rounded-full bg-main/10 text-main font-semibold text-sm tracking-wider uppercase mb-4 border border-main/20">
              Premium Service
            </span>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground1 mb-6 leading-tight tracking-tight">
              Our{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-main to-blue-500">
                Popular
              </span>{" "}
              Transfers
            </h1>
            <p className="text-lg md:text-xl text-foreground2 max-w-2xl mx-auto leading-relaxed">
              Experience world-class comfort and reliability. Explore our most
              requested routes across Egypt with fixed pricing and professional
              drivers.
            </p>
          </div>
        </div>

        {/* Subtle Bottom Divider */}
        <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-border1/50 to-transparent"></div>
      </section>

      {/* Premium Routes Grid Section */}
      <section className="py-10 bg-background2 relative z-10">
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
            {transferRoutes.map((route, index) => (
              <Link to={route.href}>
                <div
                  key={route.id}
                  className="group relative bg-background1 border border-main/30 rounded-[2rem] overflow-hidden hover:-translate-y-3 transition-all duration-500 flex flex-col animate-in fade-in slide-in-from-bottom-10 shadow-lg hover:shadow-2xl shadow-main/30"
                  style={{
                    animationDelay: `${index * 150}ms`,
                  }}
                >
                  {/* Glow Effect behind card on hover */}
                  <div className="absolute -inset-0.5 bg-gradient-to-br from-main to-blue-500 rounded-[2rem] opacity-0 group-hover:opacity-100 blur-md transition-opacity duration-500 -z-10"></div>

                  <div className="bg-background1 h-full w-full rounded-[2rem] overflow-hidden flex flex-col z-0 relative">
                    {/* Image Container */}
                    <div className="relative h-64 overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent z-10"></div>
                      <img
                        src={route.image}
                        alt={route.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                        loading="lazy"
                      />
                      {/* Decorative Premium tag */}
                      <div className="absolute top-5 right-5 z-20 bg-white/20 backdrop-blur-md border border-white/30 text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-[0_4px_10px_rgba(0,0,0,0.1)]">
                        Top Rated
                      </div>
                    </div>

                    {/* Content Container */}
                    <div className="p-8 flex flex-col flex-grow relative">
                      <h3 className="text-lg md:text-xl font-bold text-foreground1 mb-4 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-main group-hover:to-blue-500 transition-all duration-300">
                        {route.title}
                      </h3>
                      <p className="text-foreground2 mb-8 flex-grow leading-relaxed text-[15px]">
                        {route.description}
                      </p>

                      {/* Features Badges */}
                      <div className="flex flex-wrap gap-2 mb-8">
                        {route.features.map((feature) => (
                          <span
                            key={feature}
                            className="text-[11px] font-bold tracking-wide uppercase bg-main/5 text-main dark:bg-main/10 border border-main/20 px-3 py-1.5 rounded-lg"
                          >
                            {feature}
                          </span>
                        ))}
                      </div>

                      {/* Call to Action Button */}
                      <Link
                        to={route.href}
                        className="flex items-center justify-center gap-3 w-full py-4 px-6 bg-gradient-to-r from-main to-[#1a5b8c] text-white font-bold rounded-xl overflow-hidden group/btn relative shadow-lg shadow-main/25 hover:shadow-main/40 transition-all duration-300"
                      >
                        {/* Shine effect on hover */}
                        <div className="absolute inset-0 -translate-x-full group-hover/btn:animate-[shimmer_1s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12"></div>
                        <span className="relative z-10 tracking-wide">
                          View Details
                        </span>
                        <HiArrowRight className="relative z-10 group-hover/btn:translate-x-1.5 transition-transform duration-300 text-lg" />
                      </Link>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Reusable Section Below the fold */}
      <Suspense fallback={<SectionFallback />}>
        <Contact />
      </Suspense>
    </>
  );
}
