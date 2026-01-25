import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';
import { ProfileForm } from '@/components/profile/ProfileForm';

export default async function ProfileEditPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect('/login?callbackUrl=/profile/edit');
  }

  const profile = db.profiles.findByUserId(session.user.id);

  if (!profile) {
    redirect('/profile/setup');
  }

  // Get mission details
  const mission = profile.missionId ? db.missions.findById(profile.missionId) : undefined;

  // Get service areas with details
  const serviceAreas = db.serviceAreas.findByProfileId(profile.id);
  const serviceAreasWithDetails = serviceAreas.map((sa) => {
    const missionArea = db.missionAreas.findById(sa.missionAreaId);
    return { ...sa, missionArea };
  });

  const profileData = {
    ...profile,
    mission,
    serviceAreas: serviceAreasWithDetails,
  };

  return (
    <div className="container-narrow py-8">
      <div className="page-header">
        <h1 className="page-title">Edit Your Profile</h1>
        <p className="page-subtitle">
          Update your mission information and profile details.
        </p>
      </div>

      <ProfileForm initialData={profileData} />
    </div>
  );
}
