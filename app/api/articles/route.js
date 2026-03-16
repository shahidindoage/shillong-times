// app/api/articles/route.js
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

const ARTICLES_PER_PAGE = 20;

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const categoryId = searchParams.get('categoryId');

    const skip = (page - 1) * ARTICLES_PER_PAGE;

    const where = {
      status: 'PUBLISHED',
      ...(categoryId && { categoryId })
    };

    const [articles, total] = await Promise.all([
      prisma.article.findMany({
        where,
        orderBy: { publishedAt: 'desc' },
        skip,
        take: ARTICLES_PER_PAGE,
        include: {
          author: {
            select: { name: true }
          },
          category: {
            select: { name: true, slug: true }
          }
        }
      }),
      prisma.article.count({ where })
    ]);

    const hasMore = skip + articles.length < total;

    return NextResponse.json({
      articles,
      hasMore,
      total,
      currentPage: page
    });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch articles' },
      { status: 500 }
    );
  }
}