import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search');

    let missions = db.missions.findAll();

    if (search) {
      const searchLower = search.toLowerCase();
      missions = missions.filter(
        (m) =>
          m.name.toLowerCase().includes(searchLower) ||
          m.country.toLowerCase().includes(searchLower)
      );
    }

    // Sort alphabetically by name
    missions.sort((a, b) => a.name.localeCompare(b.name));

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
    const existing = db.missions.findByName(name);
    if (existing) {
      return NextResponse.json({ mission: existing });
    }

    const mission = db.missions.create({ name, country, language });

    return NextResponse.json({ mission }, { status: 201 });
  } catch (error) {
    console.error('Create mission error:', error);
    return NextResponse.json({ error: 'Failed to create mission' }, { status: 500 });
  }
}
