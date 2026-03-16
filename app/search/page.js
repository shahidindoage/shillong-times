// app/search/page.js
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import SearchBar from '@/components/SearchBar';
import { Suspense } from 'react';
import { getArticleUrl } from '@/lib/utils';

const ARTICLES_PER_PAGE = 20;

async function searchArticles(query, page = 1) {
  if (!query || query.trim().length < 2) {
    return {
      articles: [],
      total: 0,
      totalPages: 0,
      currentPage: 1
    };
  }

  const searchTerm = query.trim();
  const skip = (page - 1) * ARTICLES_PER_PAGE;

  const where = {
    status: 'PUBLISHED',
    OR: [
      { title: { contains: searchTerm, mode: 'insensitive' } },
      { content: { contains: searchTerm, mode: 'insensitive' } },
      { excerpt: { contains: searchTerm, mode: 'insensitive' } }
    ]
  };

  const [articles, total] = await Promise.all([
    prisma.article.findMany({
      where,
      orderBy: { publishedAt: 'desc' },
      skip,
      take: ARTICLES_PER_PAGE,
      include: {
        author: { select: { name: true } },
        category: { select: { name: true, slug: true } }
      }
    }),
    prisma.article.count({ where })
  ]);

  return {
    articles,
    total,
    totalPages: Math.ceil(total / ARTICLES_PER_PAGE),
    currentPage: page
  };
}

export async function generateMetadata({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const query = resolvedSearchParams?.q || '';
  
  return {
    title: query ? `Search results for "${query}"` : 'Search',
    description: `Search for news articles${query ? ` about ${query}` : ''}`,
  };
}

export default async function SearchPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const query = resolvedSearchParams?.q || '';
  const page = Number(resolvedSearchParams?.page) || 1;

  const { articles, total, totalPages, currentPage } = await searchArticles(query, page);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link href="/" className="text-blue-600 hover:underline mb-4 inline-block">
            ← Back to Home
          </Link>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Search</h1>
          
          {/* Search Bar */}
          <SearchBar initialQuery={query} />
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Results Info */}
        {query && (
          <div className="mb-6">
            <p className="text-gray-600">
              {total > 0 ? (
                <>
                  Found <strong>{total.toLocaleString()}</strong> result{total !== 1 ? 's' : ''} for{' '}
                  <strong>"{query}"</strong>
                </>
              ) : (
                <>No results found for <strong>"{query}"</strong></>
              )}
            </p>
          </div>
        )}

        {/* No Query */}
        {!query && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <svg
              className="w-16 h-16 mx-auto text-gray-400 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Search for articles</h2>
            <p className="text-gray-600">Enter keywords to find news articles</p>
          </div>
        )}

        {/* No Results */}
        {query && total === 0 && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-600 text-lg mb-4">
              We couldn't find any articles matching your search.
            </p>
            <p className="text-gray-500 mb-6">Try different keywords or browse our categories:</p>
            <Link
              href="/"
              className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Browse All Articles
            </Link>
          </div>
        )}

        {/* Search Results Grid */}
        {articles.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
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
                        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          {article.category.name}
                        </span>
                        <span>
                          {formatDistanceToNow(new Date(article.publishedAt), {
                            addSuffix: true,
                          })}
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
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  {/* Previous Button */}
                  {currentPage > 1 ? (
                    <Link
                      href={`/search?q=${encodeURIComponent(query)}&page=${currentPage - 1}`}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      ← Previous
                    </Link>
                  ) : (
                    <div className="px-4 py-2 bg-gray-200 text-gray-400 rounded-lg cursor-not-allowed">
                      ← Previous
                    </div>
                  )}

                  {/* Page Numbers */}
                  <div className="flex items-center gap-2">
                    {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }

                      return (
                        <Link
                          key={pageNum}
                          href={`/search?q=${encodeURIComponent(query)}&page=${pageNum}`}
                          className={`px-3 py-2 rounded transition-colors ${
                            pageNum === currentPage
                              ? 'bg-blue-600 text-white'
                              : 'hover:bg-gray-100'
                          }`}
                        >
                          {pageNum}
                        </Link>
                      );
                    })}
                  </div>

                  {/* Next Button */}
                  {currentPage < totalPages ? (
                    <Link
                      href={`/search?q=${encodeURIComponent(query)}&page=${currentPage + 1}`}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Next →
                    </Link>
                  ) : (
                    <div className="px-4 py-2 bg-gray-200 text-gray-400 rounded-lg cursor-not-allowed">
                      Next →
                    </div>
                  )}
                </div>

                {/* Page Info */}
                <div className="text-center mt-4 text-sm text-gray-600">
                  Page {currentPage} of {totalPages} ({total.toLocaleString()} results)
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-center text-gray-600">
            © 2026 {process.env.NEXT_PUBLIC_SITE_NAME || 'Newspaper'}. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}