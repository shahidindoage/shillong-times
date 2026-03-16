// components/ArticleCardSkeleton.js
export default function ArticleCardSkeleton() {
  return (
    <div className="bg-white rounded-lg shadow overflow-hidden h-full animate-pulse">
      {/* Image skeleton */}
      <div className="w-full h-48 bg-gray-200"></div>
      
      <div className="p-6">
        {/* Category and date skeleton */}
        <div className="flex items-center gap-2 mb-2">
          <div className="h-6 w-20 bg-gray-200 rounded"></div>
          <div className="h-4 w-24 bg-gray-200 rounded"></div>
        </div>
        
        {/* Title skeleton */}
        <div className="space-y-2 mb-4">
          <div className="h-6 bg-gray-200 rounded w-full"></div>
          <div className="h-6 bg-gray-200 rounded w-3/4"></div>
        </div>
        
        {/* Excerpt skeleton */}
        <div className="space-y-2 mb-4">
          <div className="h-4 bg-gray-200 rounded w-full"></div>
          <div className="h-4 bg-gray-200 rounded w-full"></div>
          <div className="h-4 bg-gray-200 rounded w-2/3"></div>
        </div>
        
        {/* Author skeleton */}
        <div className="h-4 bg-gray-200 rounded w-32"></div>
      </div>
    </div>
  );
}