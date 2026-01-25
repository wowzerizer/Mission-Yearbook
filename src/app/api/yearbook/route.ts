import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const missionId = searchParams.get('missionId');
    const search = searchParams.get('search');
    const startYear = searchParams.get('startYear');
    const endYear = searchParams.get('endYear');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    // Get all public profiles
    let profiles = db.profiles.findPublic();

    // Filter by mission
    if (missionId) {
      profiles = profiles.filter((p) => p.missionId === missionId);
    }

    // Filter by search term (name)
    if (search) {
      const searchLower = search.toLowerCase();
      profiles = profiles.filter((p) => {
        const fullName = `${p.firstName} ${p.lastName} ${p.preferredName || ''} ${p.maidenName || ''}`.toLowerCase();
        return fullName.includes(searchLower);
      });
    }

    // Filter by date range (overlapping service)
    if (startYear || endYear) {
      profiles = profiles.filter((p) => {
        if (!p.startDate && !p.endDate) return false;

        const profileStart = p.startDate ? new Date(p.startDate).getFullYear() : 1900;
        const profileEnd = p.endDate ? new Date(p.endDate).getFullYear() : new Date().getFullYear();
        const filterStart = startYear ? parseInt(startYear) : 1900;
        const filterEnd = endYear ? parseInt(endYear) : new Date().getFullYear();

        // Check if date ranges overlap
        return profileStart <= filterEnd && profileEnd >= filterStart;
      });
    }

    // Get mission details for each profile
    const profilesWithDetails = profiles.map((p) => {
      const mission = p.missionId ? db.missions.findById(p.missionId) : null;
      return {
        ...p,
        mission,
      };
    });

    // Sort by last name
    profilesWithDetails.sort((a, b) => a.lastName.localeCompare(b.lastName));

    // Paginate
    const total = profilesWithDetails.length;
    const offset = (page - 1) * limit;
    const paginatedProfiles = profilesWithDetails.slice(offset, offset + limit);

    return NextResponse.json({
      profiles: paginatedProfiles,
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
