'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';

interface Mission {
  id: string;
  name: string;
  country: string;
}

interface MissionArea {
  id: string;
  name: string;
  city?: string;
  region?: string;
}

interface ServiceArea {
  id: string;
  missionAreaId: string;
  startDate?: string;
  endDate?: string;
  position?: string;
  missionArea?: MissionArea;
}

interface ProfileData {
  firstName: string;
  lastName: string;
  maidenName?: string;
  preferredName?: string;
  photoUrl?: string;
  bio?: string;
  missionId?: string;
  startDate?: string;
  endDate?: string;
  currentCity?: string;
  currentState?: string;
  currentCountry?: string;
  linkedIn?: string;
  facebook?: string;
  instagram?: string;
  isPublic: boolean;
  mission?: Mission;
  serviceAreas?: ServiceArea[];
}

interface ProfileFormProps {
  initialData?: ProfileData;
  isSetup?: boolean;
}

const positionOptions = [
  { value: '', label: 'Select a position' },
  { value: 'Missionary', label: 'Missionary' },
  { value: 'Senior Companion', label: 'Senior Companion' },
  { value: 'Junior Companion', label: 'Junior Companion' },
  { value: 'District Leader', label: 'District Leader' },
  { value: 'Zone Leader', label: 'Zone Leader' },
  { value: 'Sister Training Leader', label: 'Sister Training Leader' },
  { value: 'Assistant to the President', label: 'Assistant to the President (AP)' },
  { value: 'Office Elder/Sister', label: 'Office Elder/Sister' },
];

export function ProfileForm({ initialData, isSetup = false }: ProfileFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [missions, setMissions] = useState<Mission[]>([]);
  const [missionAreas, setMissionAreas] = useState<MissionArea[]>([]);
  const [serviceAreas, setServiceAreas] = useState<ServiceArea[]>(
    initialData?.serviceAreas || []
  );

  const [formData, setFormData] = useState({
    firstName: initialData?.firstName || '',
    lastName: initialData?.lastName || '',
    maidenName: initialData?.maidenName || '',
    preferredName: initialData?.preferredName || '',
    bio: initialData?.bio || '',
    missionId: initialData?.missionId || '',
    startDate: initialData?.startDate ? initialData.startDate.split('T')[0] : '',
    endDate: initialData?.endDate ? initialData.endDate.split('T')[0] : '',
    currentCity: initialData?.currentCity || '',
    currentState: initialData?.currentState || '',
    currentCountry: initialData?.currentCountry || '',
    linkedIn: initialData?.linkedIn || '',
    facebook: initialData?.facebook || '',
    instagram: initialData?.instagram || '',
    isPublic: initialData?.isPublic ?? true,
  });

  const [newArea, setNewArea] = useState({
    missionAreaId: '',
    position: '',
    newAreaName: '',
  });

  // Fetch missions on mount
  useEffect(() => {
    fetch('/api/missions')
      .then((res) => res.json())
      .then((data) => setMissions(data.missions || []))
      .catch(console.error);
  }, []);

  // Fetch mission areas when mission changes
  useEffect(() => {
    if (formData.missionId) {
      fetch(`/api/missions/${formData.missionId}/areas`)
        .then((res) => res.json())
        .then((data) => setMissionAreas(data.areas || []))
        .catch(console.error);
    } else {
      setMissionAreas([]);
    }
  }, [formData.missionId]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleAddArea = async () => {
    if (!formData.missionId) {
      setError('Please select a mission first');
      return;
    }

    let areaId = newArea.missionAreaId;

    // If creating a new area
    if (newArea.newAreaName && !newArea.missionAreaId) {
      try {
        const res = await fetch(`/api/missions/${formData.missionId}/areas`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: newArea.newAreaName }),
        });
        const data = await res.json();
        if (data.area) {
          areaId = data.area.id;
          setMissionAreas((prev) => [...prev, data.area].sort((a, b) => a.name.localeCompare(b.name)));
        }
      } catch {
        setError('Failed to create area');
        return;
      }
    }

    if (!areaId) {
      setError('Please select or create an area');
      return;
    }

    // Check if already added
    if (serviceAreas.some((sa) => sa.missionAreaId === areaId)) {
      setError('This area is already added');
      return;
    }

    // Add to service areas (will be saved with profile)
    const area = missionAreas.find((a) => a.id === areaId);
    setServiceAreas((prev) => [
      ...prev,
      {
        id: `temp-${Date.now()}`,
        missionAreaId: areaId,
        position: newArea.position,
        missionArea: area,
      },
    ]);

    setNewArea({ missionAreaId: '', position: '', newAreaName: '' });
    setError('');
  };

  const handleRemoveArea = (areaId: string) => {
    setServiceAreas((prev) => prev.filter((sa) => sa.id !== areaId));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // Save profile
      const method = isSetup ? 'POST' : 'PUT';
      const profileRes = await fetch('/api/profile', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!profileRes.ok) {
        const data = await profileRes.json();
        throw new Error(data.error || 'Failed to save profile');
      }

      // Save service areas
      // First, delete removed ones (for edit mode)
      if (!isSetup && initialData?.serviceAreas) {
        const currentIds = serviceAreas.map((sa) => sa.id);
        for (const oldArea of initialData.serviceAreas) {
          if (!currentIds.includes(oldArea.id)) {
            await fetch(`/api/profile/service-areas?id=${oldArea.id}`, {
              method: 'DELETE',
            });
          }
        }
      }

      // Add new ones
      for (const area of serviceAreas) {
        if (area.id.startsWith('temp-')) {
          await fetch('/api/profile/service-areas', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              missionAreaId: area.missionAreaId,
              position: area.position,
            }),
          });
        }
      }

      router.push('/profile');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md text-red-600 text-sm">
          {error}
        </div>
      )}

      {/* Personal Information */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Personal Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="First Name"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            required
          />
          <Input
            label="Last Name"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            required
          />
          <Input
            label="Maiden Name (if applicable)"
            name="maidenName"
            value={formData.maidenName}
            onChange={handleChange}
            helperText="For returned sister missionaries"
          />
          <Input
            label="Preferred Name/Nickname"
            name="preferredName"
            value={formData.preferredName}
            onChange={handleChange}
          />
        </div>
        <div className="mt-4">
          <Textarea
            label="Bio"
            name="bio"
            value={formData.bio}
            onChange={handleChange}
            placeholder="Tell us about yourself..."
            helperText="A brief introduction (optional)"
          />
        </div>
      </div>

      {/* Mission Information */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Mission Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="Mission"
            name="missionId"
            value={formData.missionId}
            onChange={handleChange}
            options={missions.map((m) => ({ value: m.id, label: m.name }))}
            placeholder="Select your mission"
          />
          <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Start Date"
              name="startDate"
              type="date"
              value={formData.startDate}
              onChange={handleChange}
            />
            <Input
              label="End Date"
              name="endDate"
              type="date"
              value={formData.endDate}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Service Areas */}
        {formData.missionId && (
          <div className="mt-6">
            <h3 className="text-lg font-medium mb-3">Areas Served</h3>

            {/* List of added areas */}
            {serviceAreas.length > 0 && (
              <div className="mb-4 space-y-2">
                {serviceAreas.map((sa) => (
                  <div
                    key={sa.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-md"
                  >
                    <div>
                      <span className="font-medium">{sa.missionArea?.name}</span>
                      {sa.position && (
                        <span className="text-gray-500 ml-2">({sa.position})</span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveArea(sa.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Add new area */}
            <div className="p-4 border border-gray-200 rounded-md">
              <h4 className="font-medium mb-3">Add Service Area</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Select
                  label="Select Area"
                  value={newArea.missionAreaId}
                  onChange={(e) =>
                    setNewArea((prev) => ({ ...prev, missionAreaId: e.target.value, newAreaName: '' }))
                  }
                  options={missionAreas.map((a) => ({ value: a.id, label: a.name }))}
                  placeholder="Choose an area"
                />
                <Input
                  label="Or Create New Area"
                  value={newArea.newAreaName}
                  onChange={(e) =>
                    setNewArea((prev) => ({ ...prev, newAreaName: e.target.value, missionAreaId: '' }))
                  }
                  placeholder="Area name"
                />
                <Select
                  label="Position (optional)"
                  value={newArea.position}
                  onChange={(e) => setNewArea((prev) => ({ ...prev, position: e.target.value }))}
                  options={positionOptions}
                />
              </div>
              <Button
                type="button"
                variant="secondary"
                className="mt-3"
                onClick={handleAddArea}
              >
                Add Area
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Current Location */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Current Location (Optional)</h2>
        <p className="text-gray-600 mb-4 text-sm">
          Help mission companions find you by sharing your current location.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            label="City"
            name="currentCity"
            value={formData.currentCity}
            onChange={handleChange}
          />
          <Input
            label="State/Province"
            name="currentState"
            value={formData.currentState}
            onChange={handleChange}
          />
          <Input
            label="Country"
            name="currentCountry"
            value={formData.currentCountry}
            onChange={handleChange}
          />
        </div>
      </div>

      {/* Social Links */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Social Links (Optional)</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            label="LinkedIn"
            name="linkedIn"
            value={formData.linkedIn}
            onChange={handleChange}
            placeholder="https://linkedin.com/in/..."
          />
          <Input
            label="Facebook"
            name="facebook"
            value={formData.facebook}
            onChange={handleChange}
            placeholder="https://facebook.com/..."
          />
          <Input
            label="Instagram"
            name="instagram"
            value={formData.instagram}
            onChange={handleChange}
            placeholder="@username"
          />
        </div>
      </div>

      {/* Privacy */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Privacy Settings</h2>
        <label className="flex items-center space-x-3">
          <input
            type="checkbox"
            name="isPublic"
            checked={formData.isPublic}
            onChange={handleChange}
            className="h-4 w-4 text-primary-500 border-gray-300 rounded focus:ring-primary-500"
          />
          <span className="text-gray-700">
            Make my profile visible in the yearbook
          </span>
        </label>
        <p className="mt-2 text-sm text-gray-500">
          If disabled, only you will be able to see your profile.
        </p>
      </div>

      {/* Submit */}
      <div className="flex justify-end space-x-4">
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.back()}
          disabled={isLoading}
        >
          Cancel
        </Button>
        <Button type="submit" isLoading={isLoading}>
          {isSetup ? 'Create Profile' : 'Save Changes'}
        </Button>
      </div>
    </form>
  );
}
