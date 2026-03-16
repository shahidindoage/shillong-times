// app/articles/[year]/[month]/[day]/[slug]/page.js

import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import { getArticleUrl } from "@/lib/utils"

export const revalidate = 300 // cache page for 5 minutes

/* ---------------- ARTICLE ---------------- */

async function getArticle(slug) {

  if (!slug) return null

  return prisma.article.findFirst({
    where: {
      slug,
      status: "PUBLISHED"
    },
    include: {
      author: {
        select: { name: true, bio: true, avatar: true }
      },
      category: {
        select: { name: true, slug: true }
      },
      tags: {
        select: { name: true, slug: true }
      },
      comments: {
        where: {
          approved: true,
          parentId: null
        },
        orderBy: { createdAt: "desc" },
        take: 20,
        include: {
          replies: {
            where: { approved: true },
            orderBy: { createdAt: "asc" }
          }
        }
      }
    }
  })

}

/* ---------------- RELATED ---------------- */

async function getRelatedArticles(categoryId, articleId) {

  if (!categoryId) return []

  return prisma.article.findMany({
    where: {
      categoryId,
      status: "PUBLISHED",
      id: { not: articleId }
    },
    orderBy: { publishedAt: "desc" },
    take: 3,
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      featuredImage: true,
      publishedAt: true,
      category: {
        select: { name: true, slug: true }
      }
    }
  })

}

/* ---------------- METADATA ---------------- */

export async function generateMetadata({ params }) {

  const { slug } = await params

  const article = await prisma.article.findFirst({
    where: { slug },
    select: {
      title: true,
      excerpt: true,
      metaTitle: true,
      metaDescription: true
    }
  })

  if (!article) {
    return { title: "Article Not Found" }
  }

  return {
    title: article.metaTitle || article.title,
    description: article.metaDescription || article.excerpt
  }

}

/* ---------------- PAGE ---------------- */

export default async function ArticlePage({ params }) {

  const { slug } = await params

  const article = await getArticle(slug)

  if (!article) {
    notFound()
  }

  const relatedArticles = await getRelatedArticles(
    article.categoryId,
    article.id
  )

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}

      <header className="bg-white border-b border-gray-200">

        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between">

          <Link href="/" className="text-blue-600 hover:underline">
            ← Back to Home
          </Link>

          <Link
            href="/search"
            className="p-2 text-gray-600 hover:text-blue-600"
          >
            🔍
          </Link>

        </div>

      </header>

      {/* Article */}

      <article className="max-w-4xl mx-auto px-4 py-8">

        <div className="bg-white rounded-lg shadow-lg p-8">

          {/* Category */}

          <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">

            <Link
              href={`/category/${article.category.slug}`}
              className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full"
            >
              {article.category.name}
            </Link>

            <span>
              {formatDistanceToNow(
                new Date(article.publishedAt),
                { addSuffix: true }
              )}
            </span>

          </div>

          {/* Title */}

          <h1 className="text-4xl font-bold text-gray-900 mb-6">
            {article.title}
          </h1>

          {/* Author */}

          <div className="flex items-center gap-4 mb-8 pb-8 border-b">

            {article.author.avatar && (
              <img
                src={article.author.avatar}
                className="w-12 h-12 rounded-full"
              />
            )}

            <div>

              <div className="font-semibold">
                {article.author.name}
              </div>

              {article.author.bio && (
                <div className="text-sm text-gray-600">
                  {article.author.bio}
                </div>
              )}

            </div>

          </div>

          {/* Image */}

          {article.featuredImage && (
            <img
              src={article.featuredImage}
              className="w-full rounded-lg mb-8"
            />
          )}

          {/* Content */}

          <div
            className="prose prose-lg max-w-none"
            dangerouslySetInnerHTML={{ __html: article.content }}
          />

          {/* Tags */}

          {article.tags.length > 0 && (

            <div className="mt-8 pt-8 border-t">

              <div className="flex flex-wrap gap-2">

                {article.tags.map((tag) => (

                  <Link
                    key={tag.slug}
                    href={`/tag/${tag.slug}`}
                    className="bg-gray-100 px-3 py-1 rounded-full text-sm"
                  >
                    #{tag.name}
                  </Link>

                ))}

              </div>

            </div>

          )}

        </div>

        {/* Related */}

        {relatedArticles.length > 0 && (

          <div className="mt-12">

            <h2 className="text-2xl font-bold mb-6">
              Related Articles
            </h2>

            <div className="grid md:grid-cols-3 gap-6">

              {relatedArticles.map((related) => (

                <Link
                  key={related.id}
                  href={getArticleUrl(related)}
                >

                  <div className="bg-white rounded-lg shadow hover:shadow-lg">

                    {related.featuredImage && (
                      <img
                        src={related.featuredImage}
                        className="w-full h-40 object-cover"
                      />
                    )}

                    <div className="p-4">

                      <h3 className="font-bold line-clamp-2">
                        {related.title}
                      </h3>

                    </div>

                  </div>

                </Link>

              ))}

            </div>

          </div>

        )}

      </article>

    </div>
  )

}