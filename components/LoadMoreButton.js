// components/LoadMoreButton.js
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import ArticleCardSkeleton from './ArticleCardSkeleton';
import { getArticleUrl } from '@/lib/utils';

export default function LoadMoreButton({ initialArticles, hasMore: initialHasMore, totalCount, categoryId = null }) {
  const [articles, setArticles] = useState(initialArticles);
  const [page, setPage] = useState(2);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);

  const loadMore = async () => {
    setLoading(true);

    try {
      const url = new URL('/api/articles', window.location.origin);
      url.searchParams.set('page', page);
      if (categoryId) {
        url.searchParams.set('categoryId', categoryId);
      }

      const response = await fetch(url);
      const data = await response.json();

      setArticles([...articles, ...data.articles]);
      setHasMore(data.hasMore);
      setPage(page + 1);
    } catch (error) {
      console.error('Failed to load more articles:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Article Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {articles.map((article) => (
          <Link key={article.id} href={getArticleUrl(article)}>
            <div className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow overflow-hidden h-full">
              {article.featuredImage && (
                <img
                  src={article.featuredImage}
                  alt={article.title}
                  className="w-full h-48 object-cover"
                />
              )}
              <div className="p-6">
                <div className="flex items-center gap-2 text-xs text-gray-600 mb-2">
                  <span className="bg-gray-100 px-2 py-1 rounded">
                    {article.category.name}
                  </span>
                  <span>
                    {formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true })}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2">
                  {article.title}
                </h3>
                {article.excerpt && (
                  <p className="text-gray-600 text-sm line-clamp-3">
                    {article.excerpt}
                  </p>
                )}
                <div className="mt-4 text-sm text-gray-500">
                  By {article.author.name}
                </div>
              </div>
            </div>
          </Link>
        ))}

        {/* Loading Skeletons */}
        {loading && (
          <>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <ArticleCardSkeleton key={`skeleton-${i}`} />
            ))}
          </>
        )}
      </div>

      {/* Load More Button */}
      {hasMore && !loading && (
        <div className="text-center mb-8">
          <button
            onClick={loadMore}
            className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-lg hover:shadow-xl"
          >
            Load More Articles
          </button>
          <p className="text-sm text-gray-500 mt-3">
            Showing {articles.length + 1} of {totalCount.toLocaleString()} articles
          </p>
        </div>
      )}

      {/* Loading Message */}
      {loading && (
        <div className="text-center mb-8">
          <p className="text-gray-600 font-medium">Loading more articles...</p>
        </div>
      )}

      {/* End Message */}
      {!hasMore && !loading && articles.length > 0 && (
        <div className="text-center py-8">
          <p className="text-gray-600 text-lg font-medium">
            🎉 You've reached the end!
          </p>
          <p className="text-sm text-gray-500 mt-2">
            {totalCount.toLocaleString()} articles total
          </p>
        </div>
      )}
    </>
  );
}