import { prisma } from "@/lib/prisma"

let cache = {
  articles: [],
  lastFetch: 0
}

const CACHE_TIME = 60000

export async function getCachedData() {

  const now = Date.now()

  if (cache.articles.length && now - cache.lastFetch < CACHE_TIME) {
    return cache
  }

  const articles = await prisma.article.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
    take: 1000,
    include: {
      author: { select: { name: true } },
      category: { select: { name: true, slug: true } }
    }
  })

  cache = {
    articles,
    lastFetch: now
  }

  return cache
}