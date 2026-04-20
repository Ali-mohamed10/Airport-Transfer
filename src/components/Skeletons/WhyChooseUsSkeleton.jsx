const WhyChooseUsSkeleton = () => {
  return (
    <section className="relative py-20 bg-background1 overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center gap-12 lg:gap-20">
          {/* Left Side: Image Skeleton */}
          <div className="flex-1 w-full">
            <div className="w-full aspect-square bg-gray-200 dark:bg-gray-700 rounded-3xl animate-pulse"></div>
          </div>

          {/* Right Side: Content Skeleton */}
          <div className="flex-1 w-full space-y-10">
            <div className="space-y-4">
              <div className="h-6 w-32 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse"></div>
              <div className="h-10 w-full bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
              <div className="h-10 w-4/5 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
            </div>

            {/* Features list skeleton */}
            <div className="space-y-8">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex gap-4">
                  <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-2xl animate-pulse shrink-0"></div>
                  <div className="space-y-2 flex-1">
                    <div className="h-5 w-40 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                    <div className="h-4 w-full bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUsSkeleton;
