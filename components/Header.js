// components/Header.js
import Link from 'next/link';

export default function Header({ title, subtitle, showBackButton = false }) {
  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            {showBackButton && (
              <Link href="/" className="text-blue-600 hover:underline mb-4 inline-block">
                ← Back to Home
              </Link>
            )}
            <h1 className="text-4xl font-bold text-gray-900">
              {title || process.env.NEXT_PUBLIC_SITE_NAME || 'Newspaper'}
            </h1>
            {subtitle && (
              <p className="text-gray-600 mt-2">{subtitle}</p>
            )}
          </div>
          
          {/* Search Icon */}
          <Link
            href="/search"
            className="p-3 text-gray-600 hover:text-blue-600 hover:bg-gray-100 rounded-full transition-colors ml-4"
            title="Search"
          >
            <svg
              className="w-6 h-6"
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
          </Link>
        </div>
      </div>
    </header>
  );
}