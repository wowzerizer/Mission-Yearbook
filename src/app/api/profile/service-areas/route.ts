import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const profile = db.profiles.findByUserId(session.user.id);

    if (!profile) {
      return NextResponse.json({ serviceAreas: [] });
    }

    const serviceAreas = db.serviceAreas.findByProfileId(profile.id);
    const serviceAreasWithDetails = serviceAreas.map((sa) => {
      const missionArea = db.missionAreas.findById(sa.missionAreaId);
      return { ...sa, missionArea };
    });

    return NextResponse.json({ serviceAreas: serviceAreasWithDetails });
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

    const profile = db.profiles.findByUserId(session.user.id);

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
    const existingAreas = db.serviceAreas.findByProfileId(profile.id);
    const existing = existingAreas.find((sa) => sa.missionAreaId === missionAreaId);
    if (existing) {
      return NextResponse.json(
        { error: 'This service area already exists' },
        { status: 400 }
      );
    }

    const serviceArea = db.serviceAreas.create({
      profileId: profile.id,
      missionAreaId,
      startDate,
      endDate,
      position,
    });

    const missionArea = db.missionAreas.findById(missionAreaId);

    return NextResponse.json(
      { serviceArea: { ...serviceArea, missionArea } },
      { status: 201 }
    );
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

    const profile = db.profiles.findByUserId(session.user.id);

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const serviceAreaId = searchParams.get('id');

    if (!serviceAreaId) {
      return NextResponse.json({ error: 'Service area ID is required' }, { status: 400 });
    }

    // Verify ownership
    const serviceAreas = db.serviceAreas.findByProfileId(profile.id);
    const serviceArea = serviceAreas.find((sa) => sa.id === serviceAreaId);

    if (!serviceArea) {
      return NextResponse.json({ error: 'Service area not found' }, { status: 404 });
    }

    db.serviceAreas.delete(serviceAreaId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete service area error:', error);
    return NextResponse.json({ error: 'Failed to delete service area' }, { status: 500 });
  }
}
