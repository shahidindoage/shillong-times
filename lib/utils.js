// lib/utils.js
export function getArticleUrl(article) {
  if (!article.publishedAt) {
    // Fallback if no published date
    return `/articles/${article.slug}`;
  }

  const date = new Date(article.publishedAt);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `/articles/${year}/${month}/${day}/${article.slug}`;
}

export function parseArticleUrl(year, month, day, slug) {
  return { year, month, day, slug };
}