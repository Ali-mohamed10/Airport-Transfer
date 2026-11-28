import React from "react";

const VehicleCardSkeleton = () => {
  return (
    <div className="h-full flex-1 w-full bg-background1 border border-border1 rounded-3xl overflow-hidden shadow-lg flex flex-col">
      {/* Image Container Skeleton */}
      <div className="h-48 bg-background2/50 animate-pulse flex items-center justify-center p-4">
        <div className="w-48 h-32 bg-border1 rounded-lg"></div>
      </div>

      {/* Content Skeleton */}
      <div className="p-6 flex flex-col flex-1">
        <div className="flex flex-col gap-2 mb-4">
          <div className="h-6 w-2/3 bg-border1 rounded animate-pulse"></div>
          <div className="h-4 w-1/3 bg-border1 rounded animate-pulse"></div>
        </div>

        <div className="mb-6">
          <div className="h-3 w-1/2 bg-border1 rounded animate-pulse"></div>
        </div>

        {/* Features Skeleton */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="h-16 bg-background2 rounded-2xl animate-pulse"></div>
          <div className="h-16 bg-background2 rounded-2xl animate-pulse"></div>
          <div className="h-16 bg-background2 rounded-2xl animate-pulse"></div>
        </div>

        <div className="h-4 w-3/4 bg-border1 rounded mb-4 animate-pulse"></div>

        {/* Price & Action Skeleton */}
        <div className="mt-auto flex items-center justify-between pt-4 border-t border-border1">
          <div className="flex flex-col gap-1">
            <div className="h-3 w-16 bg-border1 rounded animate-pulse"></div>
            <div className="h-8 w-24 bg-border1 rounded animate-pulse"></div>
          </div>
          <div className="h-12 w-28 bg-border1 rounded-2xl animate-pulse"></div>
        </div>
      </div>
    </div>
  );
};

export default VehicleCardSkeleton;
