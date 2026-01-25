import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search');

    const missions = await prisma.mission.findMany({
      where: search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { country: { contains: search, mode: 'insensitive' } },
            ],
          }
        : undefined,
      orderBy: { name: 'asc' },
    });

    return NextResponse.json({ missions });
  } catch (error) {
    console.error('Get missions error:', error);
    return NextResponse.json({ error: 'Failed to get missions' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, country, language } = body;

    if (!name || !country) {
      return NextResponse.json(
        { error: 'Name and country are required' },
        { status: 400 }
      );
    }

    // Check if mission already exists
    const existing = await prisma.mission.findUnique({
      where: { name },
    });

    if (existing) {
      return NextResponse.json({ mission: existing });
    }

    const mission = await prisma.mission.create({
      data: { name, country, language },
    });

    return NextResponse.json({ mission }, { status: 201 });
  } catch (error) {
    console.error('Create mission error:', error);
    return NextResponse.json({ error: 'Failed to create mission' }, { status: 500 });
  }
}
