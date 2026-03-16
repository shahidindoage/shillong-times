// app/api/search/route.js
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = 20;
    const skip = (page - 1) * limit;

    if (!query || query.trim().length < 2) {
      return NextResponse.json({
        articles: [],
        total: 0,
        query: query || '',
        page: 1,
        totalPages: 0
      });
    }

    const searchTerm = query.trim();

    // Search in title, content, and excerpt
    const where = {
      status: 'PUBLISHED',
      OR: [
        {
          title: {
            contains: searchTerm,
            mode: 'insensitive'
          }
        },
        {
          content: {
            contains: searchTerm,
            mode: 'insensitive'
          }
        },
        {
          excerpt: {
            contains: searchTerm,
            mode: 'insensitive'
          }
        }
      ]
    };

    const [articles, total] = await Promise.all([
      prisma.article.findMany({
        where,
        orderBy: { publishedAt: 'desc' },
        skip,
        take: limit,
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

    return NextResponse.json({
      articles,
      total,
      query: searchTerm,
      page,
      totalPages: Math.ceil(total / limit)
    });

  } catch (error) {
    console.error('Search API Error:', error);
    return NextResponse.json(
      { error: 'Search failed' },
      { status: 500 }
    );
  }
}