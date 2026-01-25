import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const mission = db.missions.findById(id);
    if (!mission) {
      return NextResponse.json({ error: 'Mission not found' }, { status: 404 });
    }

    const areas = db.missionAreas.findByMissionId(id);
    areas.sort((a, b) => a.name.localeCompare(b.name));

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

    const mission = db.missions.findById(id);
    if (!mission) {
      return NextResponse.json({ error: 'Mission not found' }, { status: 404 });
    }

    // Check if area already exists for this mission
    const existingAreas = db.missionAreas.findByMissionId(id);
    const existing = existingAreas.find(
      (a) => a.name.toLowerCase() === name.toLowerCase()
    );
    if (existing) {
      return NextResponse.json({ area: existing });
    }

    const area = db.missionAreas.create({
      name,
      city,
      region,
      missionId: id,
    });

    return NextResponse.json({ area }, { status: 201 });
  } catch (error) {
    console.error('Create mission area error:', error);
    return NextResponse.json({ error: 'Failed to create area' }, { status: 500 });
  }
}
