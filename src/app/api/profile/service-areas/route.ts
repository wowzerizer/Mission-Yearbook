import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      return NextResponse.json({ serviceAreas: [] });
    }

    const serviceAreas = await prisma.serviceArea.findMany({
      where: { profileId: profile.id },
      include: { missionArea: true },
    });

    return NextResponse.json({ serviceAreas });
  } catch (error) {
    console.error('Get service areas error:', error);
    return NextResponse.json({ error: 'Failed to get service areas' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    const body = await request.json();
    const { missionAreaId, startDate, endDate, position } = body;

    if (!missionAreaId) {
      return NextResponse.json(
        { error: 'Mission area is required' },
        { status: 400 }
      );
    }

    // Check if already exists
    const existing = await prisma.serviceArea.findUnique({
      where: {
        profileId_missionAreaId: {
          profileId: profile.id,
          missionAreaId,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'This service area already exists' },
        { status: 400 }
      );
    }

    const serviceArea = await prisma.serviceArea.create({
      data: {
        profileId: profile.id,
        missionAreaId,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        position,
      },
      include: { missionArea: true },
    });

    return NextResponse.json({ serviceArea }, { status: 201 });
  } catch (error) {
    console.error('Create service area error:', error);
    return NextResponse.json({ error: 'Failed to create service area' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const serviceAreaId = searchParams.get('id');

    if (!serviceAreaId) {
      return NextResponse.json({ error: 'Service area ID is required' }, { status: 400 });
    }

    // Verify ownership
    const serviceArea = await prisma.serviceArea.findFirst({
      where: {
        id: serviceAreaId,
        profileId: profile.id,
      },
    });

    if (!serviceArea) {
      return NextResponse.json({ error: 'Service area not found' }, { status: 404 });
    }

    await prisma.serviceArea.delete({
      where: { id: serviceAreaId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete service area error:', error);
    return NextResponse.json({ error: 'Failed to delete service area' }, { status: 500 });
  }
}
