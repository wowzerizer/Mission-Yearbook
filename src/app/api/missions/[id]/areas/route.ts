import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const mission = await prisma.mission.findUnique({
      where: { id },
    });

    if (!mission) {
      return NextResponse.json({ error: 'Mission not found' }, { status: 404 });
    }

    const areas = await prisma.missionArea.findMany({
      where: { missionId: id },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json({ areas });
  } catch (error) {
    console.error('Get mission areas error:', error);
    return NextResponse.json({ error: 'Failed to get areas' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, city, region } = body;

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    const mission = await prisma.mission.findUnique({
      where: { id },
    });

    if (!mission) {
      return NextResponse.json({ error: 'Mission not found' }, { status: 404 });
    }

    // Check if area already exists for this mission (using unique constraint)
    const existing = await prisma.missionArea.findUnique({
      where: {
        name_missionId: { name, missionId: id },
      },
    });

    if (existing) {
      return NextResponse.json({ area: existing });
    }

    const area = await prisma.missionArea.create({
      data: {
        name,
        city,
        region,
        missionId: id,
      },
    });

    return NextResponse.json({ area }, { status: 201 });
  } catch (error) {
    console.error('Create mission area error:', error);
    return NextResponse.json({ error: 'Failed to create area' }, { status: 500 });
  }
}
