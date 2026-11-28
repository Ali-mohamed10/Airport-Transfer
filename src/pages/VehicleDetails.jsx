import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getVehicleBySlug } from "../services/vehiclesService";
import Loader from "../components/Loader";
import SEO from "../components/seo/SEO";
import { HiOutlineArrowLeft, HiOutlineUsers, HiOutlineBriefcase, HiOutlineClock, HiOutlineCurrencyDollar, HiOutlineInformationCircle, HiOutlineCheckCircle } from "react-icons/hi";

const VehicleDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchVehicle = async () => {
      try {
        setLoading(true);
        const data = await getVehicleBySlug(slug);
        if (data) {
          setVehicle(data);
        } else {
          setError("Vehicle not found");
        }
      } catch {
        setError("Error fetching vehicle details.");
      } finally {
        setLoading(false);
      }
    };
    fetchVehicle();
  }, [slug]);

  if (loading) return <Loader />;

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background2">
        <h2 className="text-2xl font-bold text-foreground1 mb-4">{error}</h2>
        <button
          onClick={() => navigate("/")}
          className="px-6 py-3 bg-main text-white rounded-xl font-bold flex items-center gap-2"
        >
          <HiOutlineArrowLeft /> Back to Home
        </button>
      </div>
    );
  }

  return (
    <>
      <SEO 
        title={`${vehicle.name} | Airport Transfer Egypt`}
        description={`Book the ${vehicle.name} for your airport transfer in Egypt. Comfortable ride for up to ${vehicle.maxPassengers || 4} passengers.`}
        image={vehicle.imageBase64 || vehicle.image || vehicle.images?.[0]}
      />
      <div className="min-h-screen bg-background2 py-10 px-4 md:px-10">
        <div className="container mx-auto max-w-7xl">
          {/* Breadcrumb & Back */}
          <div className="flex justify-between items-start mb-6 animate-in fade-in slide-in-from-top-2 duration-500">
            <nav aria-label="Breadcrumb" className="mb-4">
              <ol className="flex items-center space-x-2 text-sm md:text-base font-semibold text-foreground2">
                <li><Link to="/" className="hover:text-main transition-colors">Home</Link></li>
                <li><span className="mx-1 text-border1">/</span></li>
                <li><span className="text-foreground1 cursor-default">{vehicle.name}</span></li>
              </ol>
            </nav>
            <button
              onClick={() => navigate(-1)}
              className="flex items-center text-sm md:text-lg gap-2 text-main font-bold mb-4 hover:gap-3 transition-all cursor-pointer group"
            >
              <HiOutlineArrowLeft /> Back
            </button>
          </div>

          <div className="bg-background1 rounded-3xl shadow-xl overflow-hidden border border-border1/20 flex flex-col md:flex-row animate-in fade-in slide-in-from-bottom-5 duration-700">
            {/* Image Section */}
            <div className="w-full md:w-1/2 p-8 flex items-center justify-center bg-main/5 relative border-b md:border-b-0 md:border-r border-border1/20">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 bg-main/10 blur-[80px] rounded-full"></div>
              <img 
                src={vehicle.imageBase64 || vehicle.image || vehicle.images?.[0]} 
                alt={vehicle.name} 
                className="w-full h-auto object-contain drop-shadow-2xl relative z-10 transition-transform duration-700 hover:scale-105"
              />
            </div>

            {/* Details Section */}
            <div className="w-full md:w-1/2 p-8 lg:p-12 flex flex-col justify-center">
              <h1 className="text-2xl md:text-4xl font-bold text-foreground1 mb-2">{vehicle.name}</h1>
              <div className="h-1 bg-main w-16 rounded-full mb-6"></div>

              {vehicle.description && (
                <p className="text-foreground2 text-base md:text-lg mb-8 leading-relaxed whitespace-pre-wrap">
                  {vehicle.description}
                </p>
              )}

              <div className="space-y-6">
                <div className="flex items-center gap-4 text-foreground2 group">
                  <div className="w-10 h-10 rounded-full bg-background2 flex items-center justify-center group-hover:bg-main/10 transition-colors shadow-sm">
                    <HiOutlineUsers className="text-xl text-main" />
                  </div>
                  <div>
                    <p className="text-sm text-foreground2 opacity-80">Max Passengers</p>
                    <p className="font-semibold text-foreground1">Up to {vehicle.maxPassengers || 4} Passengers</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-foreground2 group">
                  <div className="w-10 h-10 rounded-full bg-background2 flex items-center justify-center group-hover:bg-main/10 transition-colors shadow-sm">
                    <HiOutlineBriefcase className="text-xl text-main" />
                  </div>
                  <div>
                    <p className="text-sm text-foreground2 opacity-80">Max Luggage</p>
                    <p className="font-semibold text-foreground1">
                      {typeof vehicle.maxLuggage === 'object' && vehicle.maxLuggage !== null
                        ? Object.entries(vehicle.maxLuggage)
                            .filter(([_, val]) => val)
                            .map(([key, val]) => `${val} ${key.charAt(0).toUpperCase() + key.slice(1)}`)
                            .join(", ")
                        : `Up to ${vehicle.maxLuggage || 2} Suitcases`}
                    </p>
                  </div>
                </div>

                {vehicle.pricePerKm > 0 && (
                  <div className="flex items-center gap-4 text-foreground2 group">
                    <div className="w-10 h-10 rounded-full bg-background2 flex items-center justify-center group-hover:bg-main/10 transition-colors shadow-sm">
                      <HiOutlineCurrencyDollar className="text-xl text-main" />
                    </div>
                    <div>
                      <p className="text-sm text-foreground2 opacity-80">Base Rate</p>
                      <p className="font-semibold text-foreground1">${vehicle.pricePerKm} / km</p>
                    </div>
                  </div>
                )}

                {vehicle.maxWaitMinutes && (
                  <div className="flex items-center gap-4 text-foreground2 group">
                    <div className="w-10 h-10 rounded-full bg-background2 flex items-center justify-center group-hover:bg-main/10 transition-colors shadow-sm">
                      <HiOutlineClock className="text-xl text-main" />
                    </div>
                    <div>
                      <p className="text-sm text-foreground2 opacity-80">Free Waiting Time</p>
                      <p className="font-semibold text-foreground1">{vehicle.maxWaitMinutes} Minutes</p>
                    </div>
                  </div>
                )}
                
                {vehicle.refundHours && (
                  <div className="flex items-center gap-4 text-foreground2 group">
                    <div className="w-10 h-10 rounded-full bg-background2 flex items-center justify-center group-hover:bg-main/10 transition-colors shadow-sm">
                      <HiOutlineInformationCircle className="text-xl text-main" />
                    </div>
                    <div>
                      <p className="text-sm text-foreground2 opacity-80">Cancellation</p>
                      <p className="font-semibold text-foreground1">Free before {vehicle.refundHours} Hours</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Amenities Section */}
              <div className="pt-8 border-t border-border1/20">
                <h3 className="text-xl font-bold text-foreground1 mb-6">Vehicle Amenities</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 text-foreground2 group">
                    <div className="w-8 h-8 rounded-full bg-background2 flex items-center justify-center group-hover:bg-main/10 transition-colors">
                      <HiOutlineCheckCircle className="text-lg text-green-500" />
                    </div>
                    <span className="font-medium">Air Conditioning</span>
                  </div>
                  {vehicle.softDrink && (
                    <div className="flex items-center gap-3 text-foreground2 group">
                      <div className="w-8 h-8 rounded-full bg-background2 flex items-center justify-center group-hover:bg-main/10 transition-colors">
                        <HiOutlineCheckCircle className="text-lg text-green-500" />
                      </div>
                      <span className="font-medium">Soft Drinks & Water</span>
                    </div>
                  )}
                  {vehicle.wifi && (
                    <div className="flex items-center gap-3 text-foreground2 group">
                      <div className="w-8 h-8 rounded-full bg-background2 flex items-center justify-center group-hover:bg-main/10 transition-colors">
                        <HiOutlineCheckCircle className="text-lg text-green-500" />
                      </div>
                      <span className="font-medium">Free WiFi</span>
                    </div>
                  )}
                  {vehicle.amenities?.map((amenity, idx) => (
                    <div key={idx} className="flex items-center gap-3 text-foreground2 group">
                      <div className="w-8 h-8 rounded-full bg-background2 flex items-center justify-center group-hover:bg-main/10 transition-colors">
                        <HiOutlineCheckCircle className="text-lg text-green-500" />
                      </div>
                      <span className="font-medium">{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-10">
                <Link 
                  to="/#booking"
                  className="block w-full text-center px-6 py-4 bg-main text-white font-bold rounded-xl shadow-lg hover:shadow-main/30 hover:scale-[1.02] active:scale-95 transition-all uppercase tracking-wider"
                >
                  Book Now
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default VehicleDetails;
