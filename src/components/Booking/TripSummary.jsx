const TripSummary = ({
  selectedVehicle,
  bookingData,
  className = "",
  layout = "single",
}) => {
  if (!bookingData) return null;

  const totalLuggage =
    (bookingData.luggage?.small || 0) +
    (bookingData.luggage?.medium || 0) +
    (bookingData.luggage?.large || 0);

  const isGrid = layout === "grid";

  return (
    <div
      className={`bg-background1 border border-border1 rounded-3xl p-6 shadow-xl sticky top-28 ${className}`}
    >
      <h3 className="text-lg font-bold text-foreground1 mb-6 border-b border-border1 pb-4">
        Trip Summary
      </h3>
      <div className="space-y-6">
        {selectedVehicle && (
          <div>
            <p className="text-[10px] text-foreground2 uppercase font-bold tracking-wider mb-2">
              Vehicle
            </p>
            <div className="flex items-center gap-4">
              <div className="w-16 h-12 bg-background2 rounded-xl p-2">
                <img
                  src={
                    selectedVehicle.imageBase64 ||
                    selectedVehicle.displayImage ||
                    selectedVehicle.images?.[0]
                  }
                  alt={selectedVehicle.name}
                  className="w-full h-full object-contain"
                />
              </div>
              <p className="font-bold text-foreground1">
                {selectedVehicle.name}
              </p>
            </div>
          </div>
        )}

        <div
          className={
            isGrid
              ? "grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6 border-t border-border1/30 pt-6"
              : "space-y-4"
          }
        >
          <div
            className={
              isGrid
                ? "flex flex-col gap-1"
                : "flex justify-between items-center text-sm"
            }
          >
            <span className="text-[10px] text-foreground2 uppercase font-bold tracking-wider">
              From
            </span>
            <span
              className={
                isGrid
                  ? "text-sm text-foreground1 font-semibold"
                  : "text-foreground1 font-semibold truncate max-w-[150px]"
              }
            >
              {bookingData.from?.address}
            </span>
          </div>
          <div
            className={
              isGrid
                ? "flex flex-col gap-1"
                : "flex justify-between items-center text-sm"
            }
          >
            <span className="text-[10px] text-foreground2 uppercase font-bold tracking-wider">
              To
            </span>
            <span
              className={
                isGrid
                  ? "text-sm text-foreground1 font-semibold"
                  : "text-foreground1 font-semibold truncate max-w-[150px]"
              }
            >
              {bookingData.destination?.address}
            </span>
          </div>

          <div
            className={
              isGrid
                ? "flex flex-col gap-1"
                : "flex justify-between items-center text-sm border-t border-border1/30 pt-4 mt-2"
            }
          >
            <span className="text-[10px] text-foreground2 uppercase font-bold tracking-wider">
              Pickup
            </span>
            {isGrid ? (
              <div className="text-sm text-foreground1 font-semibold">
                <span>{bookingData.pickupDate}</span>
                <span className="mx-2 opacity-30">|</span>
                <span className="text-foreground2 font-medium">
                  {bookingData.pickupTime}
                </span>
              </div>
            ) : (
              <span className="text-foreground1 font-semibold text-right">
                <div>{bookingData.pickupDate}</div>
                <div className="text-sm text-foreground2 font-normal">
                  {bookingData.pickupTime}
                </div>
              </span>
            )}
          </div>

          {bookingData.isReturn && (
            <div
              className={
                isGrid
                  ? "flex flex-col gap-1"
                  : "flex justify-between items-center text-sm border-t border-border1/30 pt-4"
              }
            >
              <span className="text-[10px] text-foreground2 uppercase font-bold tracking-wider">
                Return
              </span>
              {isGrid ? (
                <div className="text-sm text-foreground1 font-semibold">
                  <span>{bookingData.returnDate}</span>
                  <span className="mx-2 opacity-30">|</span>
                  <span className="text-foreground2 font-medium">
                    {bookingData.returnTime}
                  </span>
                </div>
              ) : (
                <span className="text-foreground1 font-semibold text-right">
                  <div>{bookingData.returnDate}</div>
                  <div className="text-sm text-foreground2 font-normal">
                    {bookingData.returnTime}
                  </div>
                </span>
              )}
            </div>
          )}

          <div
            className={
              isGrid
                ? "flex flex-col gap-1"
                : "flex justify-between items-center text-sm border-t border-border1/30 pt-4"
            }
          >
            <span className="text-[10px] text-foreground2 uppercase font-bold tracking-wider">
              Passengers
            </span>
            <span className="text-sm text-foreground1 font-semibold">
              {bookingData.people}
            </span>
          </div>
          <div
            className={
              isGrid
                ? "flex flex-col gap-1"
                : "flex justify-between items-center text-sm"
            }
          >
            <span className="text-[10px] text-foreground2 uppercase font-bold tracking-wider">
              {isGrid ? "Luggage" : "Selected Luggage"}
            </span>
            {isGrid ? (
              <div className="text-sm text-foreground1 font-semibold">
                <span>{totalLuggage} Bags</span>
                <span className="ml-2 text-[10px] text-foreground2 font-normal">
                  ({bookingData.luggage?.small || 0}S,{" "}
                  {bookingData.luggage?.medium || 0}M,{" "}
                  {bookingData.luggage?.large || 0}L)
                </span>
              </div>
            ) : (
              <span className="text-foreground1 font-semibold text-right">
                <div>{totalLuggage} Bags</div>
                <div className="text-xs text-foreground2 font-normal">
                  ({bookingData.luggage?.small || 0}S,{" "}
                  {bookingData.luggage?.medium || 0}M,{" "}
                  {bookingData.luggage?.large || 0}L)
                </div>
              </span>
            )}
          </div>

          {selectedVehicle && (
            <>
              {/* Waiting Time Summary */}
              {selectedVehicle.extraWaitingHours > 0 && (
                <div className="flex justify-between items-center text-sm border-t border-border1/30 pt-2">
                  <span className="text-[10px] text-foreground2 uppercase font-bold tracking-wider flex flex-col">
                    Extra Waiting Time
                    <span className="text-[11px] italic">
                      ({selectedVehicle.extraWaitingHours} hours)
                    </span>
                  </span>
                  <span className="text-green-600 font-bold">
                    + ${selectedVehicle.extraWaitingCost.toFixed(2)}
                  </span>
                </div>
              )}

              {/* Extras Summary Line */}
              {selectedVehicle.extrasSummary?.length > 0 && (
                <div className="py-2 space-y-2 border-t border-border1/30">
                  <p className="text-[10px] text-foreground2 uppercase font-bold tracking-wider">
                    Selected Extras
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectedVehicle.extrasSummary.map((extra, idx) => (
                      <span
                        key={idx}
                        className="text-green-600 text-xs font-semibold px-3 py-1 rounded-lg border border-main/10"
                      >
                        {extra}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-between items-center text-sm font-bold py-2 border-y border-border1/50 my-2">
                <span className="text-foreground1">Total Amount</span>
                <span className="text-main text-xl font-black">
                  $
                  {(
                    selectedVehicle.totalWithWait || selectedVehicle.priceTotal
                  ).toFixed(2)}{" "}
                  USD
                </span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default TripSummary;
