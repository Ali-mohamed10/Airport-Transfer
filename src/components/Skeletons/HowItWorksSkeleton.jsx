const HowItWorksSkeleton = () => {
  return (
    <section className="relative py-20 bg-background2 overflow-hidden">
      <div className="container mx-auto px-4 text-center">
        {/* Header Skeleton */}
        <div className="mb-16 space-y-4 flex flex-col items-center">
          <div className="h-6 w-32 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse"></div>
          <div className="h-10 w-2/3 max-w-lg bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
        </div>

        {/* Steps Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 max-w-5xl mx-auto mb-20">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex flex-col items-center space-y-6">
              <div className="w-20 h-20 bg-gray-200 dark:bg-gray-700 rounded-3xl animate-pulse"></div>
              <div className="h-6 w-40 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
              <div className="h-4 w-48 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            </div>
          ))}
        </div>

        {/* Logos Skeleton */}
        <div className="pt-16 border-t border-border1">
          <div className="flex justify-center gap-12 md:gap-24 overflow-hidden">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-10 w-24 bg-gray-200 dark:bg-gray-700 rounded animate-pulse shrink-0"></div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSkeleton;
