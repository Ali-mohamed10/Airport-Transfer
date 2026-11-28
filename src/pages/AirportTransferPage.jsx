import { lazy } from "react";
import AirportTransferTemplate from "../components/templates/AirportTransferTemplate";
import { airportsData } from "../data/airportsData";

const NotFound = lazy(() => import("./NotFound"));

export default function AirportTransferPage({ slug }) {
  const airport = airportsData[slug];

  if (!airport) {
    return <NotFound />;
  }

  return <AirportTransferTemplate airport={airport} />;
}
