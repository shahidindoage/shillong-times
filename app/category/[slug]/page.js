// app/category/[slug]/page.js

import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import CategoryPagination from "@/components/CategoryPagination";
import { getArticleUrl } from "@/lib/utils";
import { getCachedData } from "@/lib/articleCache";

export const revalidate = 60;
const CATEGORIES = [
  { name: "HOME", slug: "/" },
  { name: "MEGHALAYA", slug: "/category/meghalaya-news" },
  { name: "NATIONAL", slug: "/category/national-news" },
  { name: "EDITORIAL", slug: "/category/editorial" },
  { name: "SALANTINI", slug: "/category/salantini-janera" },
  { name: "REGIONAL", slug: "/category/regional-news" }
]
const ARTICLES_PER_PAGE = 20;

/* ---------------- CATEGORY FETCH ---------------- */

async function getCategory(slug) {
  if (!slug) return null;

  return prisma.category.findFirst({
    where: { slug },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      _count: {
        select: { articles: true }
      }
    }
  });
}

/* ---------------- ALL CATEGORIES ---------------- */

async function getAllCategories() {
  return prisma.category.findMany({
    where: { parentId: null },
    select: {
      id: true,
      name: true,
      slug: true,
      _count: {
        select: { articles: true }
      }
    },
    orderBy: { name: "asc" }
  });
}

/* ---------------- METADATA ---------------- */

export async function generateMetadata({ params, searchParams }) {

  const { slug } = await params
  const sp = await searchParams
  const page = Number(sp?.page) || 1

  const category = await getCategory(slug);

  if (!category) {
    return { title: "Category Not Found" };
  }

  const pageTitle = page > 1 ? ` - Page ${page}` : "";

  return {
    title: `${category.name}${pageTitle} | News`,
    description:
      category.description ||
      `Latest articles in ${category.name}`
  };
}

/* ---------------- PAGE ---------------- */

export default async function CategoryPage({ params, searchParams }) {

  const { slug } = await params
  const sp = await searchParams
  const page = Number(sp?.page) || 1

  const category = await getCategory(slug);

  if (!category) {
    notFound();
  }

  /* Cached latest articles */

  const { articles } = await getCachedData();

  /* Filter category articles */

  const categoryArticles = articles.filter(
    (article) => article.categoryId === category.id
  );

  const total = categoryArticles.length;
  const totalPages = Math.ceil(total / ARTICLES_PER_PAGE);

  const start = (page - 1) * ARTICLES_PER_PAGE;
  const end = start + ARTICLES_PER_PAGE;

  const paginatedArticles = categoryArticles.slice(start, end);

  const allCategories = await getAllCategories();

  /* Article Cards */

  const articleCards = paginatedArticles.map((article) => (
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
              {formatDistanceToNow(
                new Date(article.publishedAt),
                { addSuffix: true }
              )}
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
  ));

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}

      <header className="bg-white border-b border-gray-200">

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">

          <Link
            href="/"
            className="text-blue-600 hover:underline mb-4 inline-block"
          >
            ← Back to Home
          </Link>

          <h1 className="text-4xl font-bold text-gray-900">
            {category.name}
          </h1>

          {category.description && (
            <p className="text-gray-600 mt-2">
              {category.description}
            </p>
          )}

          <p className="text-sm text-gray-500 mt-2">
            {total.toLocaleString()} articles
          </p>

        </div>

      </header>

      {/* -------- Category Nav Bar -------- */}
<nav className="bg-gray-100 border-t border-b">
  <div className="max-w-7xl mx-auto px-4">
    <ul className="flex space-x-4 overflow-x-auto py-2">
      {CATEGORIES.map((cat) => {
        const isActive =
          (cat.slug === "/" && slug === undefined) || // homepage
          cat.slug === `/category/${slug}`;          // current category

        return (
          <li key={cat.slug}>
            <Link
              href={cat.slug}
              className={`px-3 py-1 rounded-full text-sm font-medium transition 
                ${isActive ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-blue-600 hover:text-white"}`}
            >
              {cat.name}
            </Link>
          </li>
        )
      })}
    </ul>
  </div>
</nav>

      {/* Main */}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {paginatedArticles.length === 0 ? (

          <div className="bg-white rounded-lg shadow p-12 text-center">
            No articles found in this category yet.
          </div>

        ) : (

          <CategoryPagination
            categorySlug={category.slug}
            currentPage={page}
            totalPages={totalPages}
            total={total}
            articles={articleCards}
          />

        )}

      </main>

      {/* Footer */}

      <footer className="bg-white border-t border-gray-200 mt-12">

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

          <p className="text-center text-gray-600">
            © 2026 {process.env.NEXT_PUBLIC_SITE_NAME || "Newspaper"}.
          </p>

        </div>

      </footer>

    </div>
  );
}