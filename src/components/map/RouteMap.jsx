import { useState, useCallback, useEffect, useMemo, useRef } from "react";
import {
  GoogleMap,
  useJsApiLoader,
  DirectionsRenderer,
} from "@react-google-maps/api";
import { motion, AnimatePresence } from "framer-motion";
import { FiMapPin, FiClock, FiAlertCircle } from "react-icons/fi";

const containerStyle = {
  width: "100%",
  height: "100%",
};

const egyptCenter = {
  lat: 26.8206,
  lng: 30.8025,
};

const mapOptions = {
  disableDefaultUI: false,
  zoomControl: true,
  streetViewControl: false,
  mapTypeControl: false,
  fullscreenControl: true,
  styles: [
    {
      featureType: "administrative",
      elementType: "geometry",
      stylers: [{ visibility: "off" }],
    },
    {
      featureType: "poi",
      stylers: [{ visibility: "off" }],
    },
    {
      featureType: "road",
      elementType: "labels.icon",
      stylers: [{ visibility: "off" }],
    },
    {
      featureType: "transit",
      stylers: [{ visibility: "off" }],
    },
  ],
};

const RouteMap = ({ fromCoords, toCoords, onRouteCalculated }) => {
  const { isLoaded, loadError } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_KEY,
    libraries: ["places"],
  });

  const [response, setResponse] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const lastRequestRef = useRef(null);
  const mapRef = useRef(null);
  const hasFittedBoundsRef = useRef(false);

  const [currentZoom, setCurrentZoom] = useState(12);
  const [currentCenter, setCurrentCenter] = useState(egyptCenter);

  // Formats seconds into a readable string
  const formatDuration = (seconds) => {
    const totalMinutes = Math.ceil(seconds / 60);
    if (!totalMinutes) return "0 Min";
    if (totalMinutes < 60) return `${totalMinutes} Min`;
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  };

  const calculateRoute = useCallback(() => {
    if (!isLoaded || !fromCoords || !toCoords) return;

    // Prevent duplicate requests
    const requestKey = `${fromCoords.lat},${fromCoords.lng}-${toCoords.lat},${toCoords.lng}`;
    if (lastRequestRef.current === requestKey) return;
    lastRequestRef.current = requestKey;
    hasFittedBoundsRef.current = false; // Reset flag for new route

    if (fromCoords.lat === toCoords.lat && fromCoords.lng === toCoords.lng) {
      setError("Pickup and destination cannot be the same.");
      return;
    }

    setLoading(true);
    setError(null);

    const directionsService = new window.google.maps.DirectionsService();

    directionsService.route(
      {
        origin: { lat: fromCoords.lat, lng: fromCoords.lng },
        destination: { lat: toCoords.lat, lng: toCoords.lng },
        travelMode: window.google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        if (status === window.google.maps.DirectionsStatus.OK) {
          setResponse(result);
          // When a new route is calculated, we let the DirectionsRenderer fit the bounds
          // So we don't force a zoom level here.
          const leg = result.routes[0].legs[0];
          const distanceKm = (leg.distance.value / 1000).toFixed(1);
          const durationStr = formatDuration(leg.duration.value);

          if (onRouteCalculated) {
            onRouteCalculated(distanceKm, durationStr);
          }
        } else {
          console.error("Directions error:", status);
          setError("Could not calculate route. Please check your locations.");
        }
        setLoading(false);
      },
    );
  }, [isLoaded, fromCoords, toCoords, onRouteCalculated]);

  useEffect(() => {
    calculateRoute();
  }, [calculateRoute]);

  // Manually fit bounds once when response is ready
  useEffect(() => {
    if (response && mapRef.current && !hasFittedBoundsRef.current) {
      const bounds = response.routes[0].bounds;
      mapRef.current.fitBounds(bounds);
      hasFittedBoundsRef.current = true;
      
      // Sync state after a short delay to allow map to settle
      const timer = setTimeout(() => {
        if (mapRef.current) {
          setCurrentCenter(mapRef.current.getCenter().toJSON());
          setCurrentZoom(mapRef.current.getZoom());
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [response]);

  const mapCenter = useMemo(() => {
    if (fromCoords?.lat) return { lat: fromCoords.lat, lng: fromCoords.lng };
    return egyptCenter;
  }, [fromCoords?.lat, fromCoords?.lng]);

  useEffect(() => {
    setCurrentCenter(mapCenter);
    setCurrentZoom(12);
  }, [mapCenter]);

  if (loadError) {
    return (
      <div className="w-full h-40 bg-red-50 text-red-600 flex items-center justify-center rounded-3xl border border-red-100 p-6 text-center font-bold">
        Error loading Google Maps. Please check your API key.
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="w-full h-[150px] md:h-[150px] bg-background2 rounded-[2.5rem] flex items-center justify-center border border-border1">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-main border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs font-bold text-foreground2">
            Initializing Maps...
          </p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="w-full flex flex-col gap-6"
    >
      {/* Distance & Duration Card */}
      <AnimatePresence>
        {response && !loading && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-background1 border border-border1 rounded-3xl px-8 py-5 flex items-center flex-wrap gap-5 sm:justify-center shadow-xl shadow-main/5"
          >
            <div className="flex items-center gap-4">
              <div className="bg-main/10 rounded-2xl text-main">
                <FiMapPin />
              </div>
              <div>
                <p className="text-[10px] text-foreground2 uppercase font-black tracking-widest">
                  Trip Distance
                </p>
                <p className="font-black text-foreground1">
                  {response.routes[0].legs[0].distance.text}
                </p>
              </div>
            </div>

            <div className="w-px h-8 bg-border1 hidden sm:block opacity-50" />

            <div className="flex items-center gap-4">
              <div className="bg-main/10 rounded-2xl text-main">
                <FiClock />
              </div>
              <div>
                <p className="text-[10px] text-foreground2 uppercase font-black tracking-widest">
                  Est. Travel Time
                </p>
                <p className="font-black text-foreground1">
                  {response.routes[0].legs[0].duration.text}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Map Container */}
      <div className="relative w-full h-[300px] rounded-[3rem] overflow-hidden border border-border1 shadow-2xl shadow-main/5 bg-background1">
        {loading && (
          <div className="absolute inset-0 z-10 bg-background1/60 backdrop-blur-md flex items-center justify-center">
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-main/10 rounded-full"></div>
                <div className="absolute inset-0 w-16 h-16 border-4 border-main border-t-transparent rounded-full animate-spin"></div>
              </div>
              <div>
                <p className="text-sm font-black text-foreground1 uppercase tracking-widest">
                  Calculating
                </p>
                <p className="text-[10px] font-bold text-foreground2 uppercase">
                  Google Maps Directions
                </p>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 z-10 bg-background1/95 backdrop-blur-sm flex items-center justify-center p-8 text-center">
            <div className="max-w-xs flex flex-col items-center gap-5">
              <div className="p-4 bg-red-50 rounded-full">
                <FiAlertCircle className="text-5xl text-red-500" />
              </div>
              <p className="text-foreground1 font-black text-lg">{error}</p>
              <button
                onClick={() => {
                  lastRequestRef.current = null;
                  calculateRoute();
                }}
                className="px-6 py-2 bg-main text-white text-xs font-black uppercase tracking-widest rounded-full shadow-lg shadow-main/20 hover:scale-105 transition-transform"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        <GoogleMap
          mapContainerStyle={containerStyle}
          center={currentCenter}
          onLoad={(map) => {
            mapRef.current = map;
          }}
          zoom={currentZoom}
          onZoomChanged={() => {
            if (mapRef.current) {
              const newZoom = mapRef.current.getZoom();
              if (newZoom !== currentZoom) {
                setCurrentZoom(newZoom);
              }
            }
          }}
          onDragEnd={() => {
            if (mapRef.current) {
              const newCenter = mapRef.current.getCenter().toJSON();
              setCurrentCenter(newCenter);
            }
          }}
          options={mapOptions}
        >
          {response && (
            <DirectionsRenderer
              options={{
                directions: response,
                preserveViewport: true,
                polylineOptions: {
                  strokeColor: "#1572d3",
                  strokeWeight: 6,
                  strokeOpacity: 0.8,
                },
                markerOptions: {
                  // Removed animation to keep markers static
                },
              }}
            />
          )}
        </GoogleMap>
      </div>
    </motion.div>
  );
};

export default RouteMap;
