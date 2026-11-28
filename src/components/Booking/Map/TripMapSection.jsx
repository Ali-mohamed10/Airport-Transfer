import { memo } from "react";
import RouteMap from "../../map/RouteMap";

const TripMapSection = ({ origin, destination, onRouteCalculated }) => {
  // Show map only if both origin and destination are provided
  const showMap =
    origin?.lat && origin?.lng && destination?.lat && destination?.lng;

  // Prevent calculation if the locations are the same
  const isSameLocation =
    origin?.lat === destination?.lat && origin?.lng === destination?.lng;

  if (!showMap || isSameLocation) return null;

  return (
    <div className="w-full max-w-2xl mx-auto pb-12">
      <RouteMap
        fromCoords={origin}
        toCoords={destination}
        onRouteCalculated={onRouteCalculated}
      />
    </div>
  );
};

export default memo(TripMapSection);
