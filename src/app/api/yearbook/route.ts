import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { Prisma } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const missionId = searchParams.get('missionId');
    const search = searchParams.get('search');
    const startYear = searchParams.get('startYear');
    const endYear = searchParams.get('endYear');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    // Build where clause
    const where: Prisma.ProfileWhereInput = {
      isPublic: true,
    };

    // Filter by mission
    if (missionId) {
      where.missionId = missionId;
    }

    // Filter by search term (name)
    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { preferredName: { contains: search, mode: 'insensitive' } },
        { maidenName: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Filter by date range (overlapping service)
    if (startYear || endYear) {
      const filterStart = startYear ? new Date(`${startYear}-01-01`) : null;
      const filterEnd = endYear ? new Date(`${endYear}-12-31`) : null;

      if (filterStart && filterEnd) {
        where.AND = [
          {
            OR: [
              { startDate: { lte: filterEnd } },
              { startDate: null },
            ],
          },
          {
            OR: [
              { endDate: { gte: filterStart } },
              { endDate: null },
            ],
          },
        ];
      } else if (filterStart) {
        where.OR = [
          { endDate: { gte: filterStart } },
          { endDate: null },
        ];
      } else if (filterEnd) {
        where.OR = [
          { startDate: { lte: filterEnd } },
          { startDate: null },
        ];
      }
    }

    // Get total count
    const total = await prisma.profile.count({ where });

    // Get profiles with pagination
    const profiles = await prisma.profile.findMany({
      where,
      include: {
        mission: true,
      },
      orderBy: { lastName: 'asc' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return NextResponse.json({
      profiles,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get yearbook error:', error);
    return NextResponse.json({ error: 'Failed to get yearbook' }, { status: 500 });
  }
}
