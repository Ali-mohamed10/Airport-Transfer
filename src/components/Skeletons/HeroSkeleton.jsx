import { motion } from "framer-motion";

const HeroSkeleton = () => {
  return (
    <section className="relative min-h-[800px] flex flex-col justify-center bg-background1 overflow-hidden pt-20 lg:pt-0">
      <div className="container mx-auto px-6 grid md:grid-cols-2 items-center gap-12 relative z-10">
        {/* Left Side: Content Skeleton */}
        <div className="max-w-[500px] space-y-6">
          <div className="h-12 w-3/4 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
          <div className="h-12 w-1/2 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
          <div className="space-y-3">
            <div className="h-4 w-full bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            <div className="h-4 w-5/6 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          </div>
          <div className="flex gap-4 pt-4">
            <div className="h-12 w-32 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse"></div>
            <div className="h-12 w-32 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse"></div>
          </div>
        </div>

        {/* Right Side: Image Skeleton */}
        <div className="relative flex justify-center items-center overflow-visible min-h-[300px] md:min-h-[400px]">
          <div className="w-full h-[300px] md:h-[400px] bg-gray-200 dark:bg-gray-700 rounded-3xl animate-pulse"></div>
        </div>
      </div>
      
      {/* Form Skeleton */}
      <div className="container mx-auto px-6 mt-12">
        <div className="h-[150px] w-full bg-gray-200 dark:bg-gray-700 rounded-2xl animate-pulse shadow-xl"></div>
      </div>
    </section>
  );
};

export default HeroSkeleton;
