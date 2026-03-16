// components/FeaturedArticleSkeleton.js
export default function FeaturedArticleSkeleton() {
  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden animate-pulse mb-12">
      {/* Image skeleton */}
      <div className="w-full h-96 bg-gray-200"></div>
      
      <div className="p-8">
        {/* Category and meta skeleton */}
        <div className="flex items-center gap-4 mb-3">
          <div className="h-7 w-24 bg-gray-200 rounded-full"></div>
          <div className="h-4 w-32 bg-gray-200 rounded"></div>
          <div className="h-4 w-40 bg-gray-200 rounded"></div>
        </div>
        
        {/* Title skeleton */}
        <div className="space-y-3 mb-4">
          <div className="h-8 bg-gray-200 rounded w-full"></div>
          <div className="h-8 bg-gray-200 rounded w-4/5"></div>
        </div>
        
        {/* Excerpt skeleton */}
        <div className="space-y-2">
          <div className="h-5 bg-gray-200 rounded w-full"></div>
          <div className="h-5 bg-gray-200 rounded w-full"></div>
          <div className="h-5 bg-gray-200 rounded w-3/4"></div>
        </div>
      </div>
    </div>
  );
}