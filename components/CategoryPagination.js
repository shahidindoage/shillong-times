// components/CategoryPagination.js
'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import ArticleCardSkeleton from './ArticleCardSkeleton';

export default function CategoryPagination({ 
  categorySlug, 
  currentPage, 
  totalPages, 
  total,
  articles 
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // Reset loading when articles change (new page loaded)
  useEffect(() => {
    setLoading(false);
  }, [articles, currentPage]); // Reset when articles or page changes

  const navigateToPage = (pageNum) => {
    setLoading(true);
    const url = pageNum === 1 
      ? `/category/${categorySlug}` 
      : `/category/${categorySlug}?page=${pageNum}`;
    router.push(url);
  };

  return (
    <>
      {/* Articles Grid or Skeleton */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 20].map((i) => (
            <ArticleCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {articles}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="bg-white rounded-lg shadow p-6">
          {loading ? (
            // Pagination Skeleton
            <div className="animate-pulse">
              <div className="flex items-center justify-between">
                <div className="h-10 w-32 bg-gray-200 rounded-lg"></div>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="h-10 w-10 bg-gray-200 rounded"></div>
                  ))}
                </div>
                <div className="h-10 w-32 bg-gray-200 rounded-lg"></div>
              </div>
              <div className="text-center mt-4">
                <div className="h-4 w-48 bg-gray-200 rounded mx-auto"></div>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                {/* Previous Button */}
                {currentPage > 1 ? (
                  <button
                    onClick={() => navigateToPage(currentPage - 1)}
                    disabled={loading}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    ← Previous
                  </button>
                ) : (
                  <div className="px-4 py-2 bg-gray-200 text-gray-400 rounded-lg cursor-not-allowed">
                    ← Previous
                  </div>
                )}

                {/* Page Numbers */}
                <div className="flex items-center gap-2">
                  {/* First Page */}
                  {currentPage > 3 && (
                    <>
                      <button
                        onClick={() => navigateToPage(1)}
                        disabled={loading}
                        className="px-3 py-2 rounded hover:bg-gray-100 disabled:opacity-50"
                      >
                        1
                      </button>
                      {currentPage > 4 && (
                        <span className="px-2 text-gray-400">...</span>
                      )}
                    </>
                  )}

                  {/* Page Numbers Around Current */}
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter(
                      (pageNum) =>
                        pageNum === currentPage ||
                        pageNum === currentPage - 1 ||
                        pageNum === currentPage + 1 ||
                        pageNum === currentPage - 2 ||
                        pageNum === currentPage + 2
                    )
                    .map((pageNum) => (
                      <button
                        key={pageNum}
                        onClick={() => navigateToPage(pageNum)}
                        disabled={loading || pageNum === currentPage}
                        className={`px-3 py-2 rounded transition-colors disabled:opacity-50 ${
                          pageNum === currentPage
                            ? 'bg-blue-600 text-white cursor-default'
                            : 'hover:bg-gray-100'
                        }`}
                      >
                        {pageNum}
                      </button>
                    ))}

                  {/* Last Page */}
                  {currentPage < totalPages - 2 && (
                    <>
                      {currentPage < totalPages - 3 && (
                        <span className="px-2 text-gray-400">...</span>
                      )}
                      <button
                        onClick={() => navigateToPage(totalPages)}
                        disabled={loading}
                        className="px-3 py-2 rounded hover:bg-gray-100 disabled:opacity-50"
                      >
                        {totalPages}
                      </button>
                    </>
                  )}
                </div>

                {/* Next Button */}
                {currentPage < totalPages ? (
                  <button
                    onClick={() => navigateToPage(currentPage + 1)}
                    disabled={loading}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    Next →
                  </button>
                ) : (
                  <div className="px-4 py-2 bg-gray-200 text-gray-400 rounded-lg cursor-not-allowed">
                    Next →
                  </div>
                )}
              </div>

              {/* Page Info */}
              <div className="text-center mt-4 text-sm text-gray-600">
                Page {currentPage} of {totalPages} ({total.toLocaleString()} articles)
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}