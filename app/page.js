import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import { getCachedData } from "@/lib/articleCache"
import { getArticleUrl } from "@/lib/utils"

export const revalidate = 60

const CATEGORIES = [
  { name: "HOME", slug: "/" },
  { name: "MEGHALAYA", slug: "/category/meghalaya-news" },
  { name: "NATIONAL", slug: "/category/national-news" },
  { name: "EDITORIAL", slug: "/category/editorial" },
  { name: "SALANTINI", slug: "/category/salantini-janera" },
  { name: "REGIONAL", slug: "/category/regional-news" }
]

export default async function HomePage() {
  const { articles } = await getCachedData()

  /* -------- Sections -------- */
  const latest = articles.slice(0, 8)
  const politics = articles
    .filter(a => a.category?.slug === "national-news")
    .slice(0, 4)
  const sports = articles
    .filter(a => a.category?.slug === "sports")
    .slice(0, 4)
  const technology = articles
    .filter(a => a.category?.slug === "news-alert")
    .slice(0, 4)

  /* -------- Card Renderer -------- */
  const renderCard = (article) => (
    <Link key={article.id} href={getArticleUrl(article)}>
      <div className="bg-white rounded-lg shadow hover:shadow-lg transition overflow-hidden">
        {article.featuredImage && (
          <img
            src={article.featuredImage}
            alt={article.title}
            className="w-full h-44 object-cover"
          />
        )}
        <div className="p-4">
          <div className="text-xs text-gray-500 mb-1">
            {article.category?.name}
          </div>
          <h3 className="font-bold text-lg line-clamp-2 mb-2">
            {article.title}
          </h3>
          <div className="text-xs text-gray-500">
            {formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true })}
          </div>
        </div>
      </div>
    </Link>
  )

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold">
            Newspaper
          </Link>
          <Link href="/search" className="text-gray-600 hover:text-blue-600">
            🔍 Search
          </Link>
        </div>

        {/* -------- Category Nav Bar -------- */}
        <nav className="bg-gray-100 border-t border-b">
          <div className="max-w-7xl mx-auto px-4">
            <ul className="flex space-x-4 overflow-x-auto py-2">
              {CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={cat.slug}
                    className={`px-3 py-1 rounded-full text-sm font-medium hover:bg-blue-600 hover:text-white transition ${
                      cat.slug === "/" ? "bg-blue-600 text-white" : "text-gray-700"
                    }`}
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </header>

      {/* Main */}
      <main className="max-w-7xl mx-auto px-4 py-8 space-y-12">
        {/* Latest News */}
        <section>
          <h2 className="text-2xl font-bold mb-6">Latest News</h2>
          <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
            {latest.map(renderCard)}
          </div>
        </section>

        {/* Politics */}
        {politics.length > 0 && (
          <section>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">National</h2>
              <Link href="/category/national-news" className="text-blue-600 hover:underline">
                View All →
              </Link>
            </div>
            <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">{politics.map(renderCard)}</div>
          </section>
        )}

        {/* Sports */}
        {sports.length > 0 && (
          <section>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Sports</h2>
              <Link href="/category/sports" className="text-blue-600 hover:underline">
                View All →
              </Link>
            </div>
            <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">{sports.map(renderCard)}</div>
          </section>
        )}

        {/* Technology */}
        {technology.length > 0 && (
          <section>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">News Alert</h2>
              <Link href="/category/news-alert" className="text-blue-600 hover:underline">
                View All →
              </Link>
            </div>
            <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">{technology.map(renderCard)}</div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 py-8 text-center text-gray-600">
          © {new Date().getFullYear()} Newspaper
        </div>
      </footer>
    </div>
  )
}