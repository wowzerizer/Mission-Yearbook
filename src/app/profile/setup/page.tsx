import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';
import { ProfileForm } from '@/components/profile/ProfileForm';

export default async function ProfileSetupPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect('/login?callbackUrl=/profile/setup');
  }

  // Check if profile already exists
  const existingProfile = db.profiles.findByUserId(session.user.id);
  if (existingProfile) {
    redirect('/profile');
  }

  return (
    <div className="container-narrow py-8">
      <div className="page-header">
        <h1 className="page-title">Set Up Your Profile</h1>
        <p className="page-subtitle">
          Tell us about your mission experience so your companions can find you.
        </p>
      </div>

      <ProfileForm isSetup />
    </div>
  );
}
