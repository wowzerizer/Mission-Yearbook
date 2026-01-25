import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';
import { z } from 'zod';

const profileSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  maidenName: z.string().optional(),
  preferredName: z.string().optional(),
  photoUrl: z.string().optional(),
  bio: z.string().optional(),
  missionId: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  currentCity: z.string().optional(),
  currentState: z.string().optional(),
  currentCountry: z.string().optional(),
  linkedIn: z.string().optional(),
  facebook: z.string().optional(),
  instagram: z.string().optional(),
  isPublic: z.boolean().default(true),
});

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const profile = db.profiles.findByUserId(session.user.id);

    if (!profile) {
      return NextResponse.json({ profile: null });
    }

    // Get mission details if exists
    let mission = null;
    if (profile.missionId) {
      mission = db.missions.findById(profile.missionId);
    }

    // Get service areas
    const serviceAreas = db.serviceAreas.findByProfileId(profile.id);
    const serviceAreasWithDetails = serviceAreas.map(sa => {
      const missionArea = db.missionAreas.findById(sa.missionAreaId);
      return { ...sa, missionArea };
    });

    return NextResponse.json({
      profile: {
        ...profile,
        mission,
        serviceAreas: serviceAreasWithDetails,
      },
    });
  } catch (error) {
    console.error('Get profile error:', error);
    return NextResponse.json({ error: 'Failed to get profile' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validation = profileSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const existingProfile = db.profiles.findByUserId(session.user.id);

    if (existingProfile) {
      return NextResponse.json(
        { error: 'Profile already exists. Use PUT to update.' },
        { status: 400 }
      );
    }

    const profile = db.profiles.create({
      userId: session.user.id,
      ...validation.data,
      isPublic: validation.data.isPublic ?? true,
    });

    return NextResponse.json({ profile }, { status: 201 });
  } catch (error) {
    console.error('Create profile error:', error);
    return NextResponse.json({ error: 'Failed to create profile' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validation = profileSchema.partial().safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const existingProfile = db.profiles.findByUserId(session.user.id);

    if (!existingProfile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    const profile = db.profiles.update(existingProfile.id, validation.data);

    return NextResponse.json({ profile });
  } catch (error) {
    console.error('Update profile error:', error);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}
