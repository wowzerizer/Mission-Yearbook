'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { getFullName, formatDateRange } from '@/lib/utils';

interface Mission {
  id: string;
  name: string;
  country: string;
}

interface Profile {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  preferredName?: string;
  maidenName?: string;
  photoUrl?: string;
  missionId?: string;
  startDate?: string;
  endDate?: string;
  mission?: Mission;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export default function YearbookPage() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [filters, setFilters] = useState({
    search: '',
    missionId: '',
    startYear: '',
    endYear: '',
  });

  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 50 }, (_, i) => ({
    value: String(currentYear - i),
    label: String(currentYear - i),
  }));

  // Fetch missions on mount
  useEffect(() => {
    fetch('/api/missions')
      .then((res) => res.json())
      .then((data) => setMissions(data.missions || []))
      .catch(console.error);
  }, []);

  // Fetch profiles
  const fetchProfiles = useCallback(async (page = 1) => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', String(page));
      if (filters.search) params.set('search', filters.search);
      if (filters.missionId) params.set('missionId', filters.missionId);
      if (filters.startYear) params.set('startYear', filters.startYear);
      if (filters.endYear) params.set('endYear', filters.endYear);

      const res = await fetch(`/api/yearbook?${params}`);
      const data = await res.json();

      setProfiles(data.profiles || []);
      setPagination(data.pagination);
    } catch (error) {
      console.error('Failed to fetch profiles:', error);
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  // Initial fetch and refetch on filter changes
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      fetchProfiles(1);
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [fetchProfiles]);

  const handleFilterChange = (name: string, value: string) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleClearFilters = () => {
    setFilters({
      search: '',
      missionId: '',
      startYear: '',
      endYear: '',
    });
  };

  const hasFilters = filters.search || filters.missionId || filters.startYear || filters.endYear;

  return (
    <div className="container-wide py-8">
      <div className="page-header">
        <h1 className="page-title">Missionary Yearbook</h1>
        <p className="page-subtitle">
          Find and connect with missionaries who served in your mission.
        </p>
      </div>

      {/* Filters */}
      <div className="card mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Input
            placeholder="Search by name..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
          />
          <Select
            value={filters.missionId}
            onChange={(e) => handleFilterChange('missionId', e.target.value)}
            options={missions.map((m) => ({ value: m.id, label: m.name }))}
            placeholder="All Missions"
          />
          <Select
            value={filters.startYear}
            onChange={(e) => handleFilterChange('startYear', e.target.value)}
            options={yearOptions}
            placeholder="From Year"
          />
          <Select
            value={filters.endYear}
            onChange={(e) => handleFilterChange('endYear', e.target.value)}
            options={yearOptions}
            placeholder="To Year"
          />
          {hasFilters && (
            <Button variant="ghost" onClick={handleClearFilters}>
              Clear Filters
            </Button>
          )}
        </div>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
          <p className="mt-2 text-gray-500">Loading missionaries...</p>
        </div>
      ) : profiles.length === 0 ? (
        <EmptyState
          icon={
            <svg
              className="h-12 w-12"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
          }
          title={hasFilters ? 'No missionaries found' : 'No missionaries yet'}
          description={
            hasFilters
              ? 'Try adjusting your filters to find more missionaries.'
              : 'Be the first to create a profile and start building the yearbook!'
          }
          action={
            !hasFilters && (
              <Link href="/register">
                <Button>Create Your Profile</Button>
              </Link>
            )
          }
        />
      ) : (
        <>
          {/* Results count */}
          <p className="text-gray-500 mb-4">
            Showing {profiles.length} of {pagination?.total || 0} missionaries
          </p>

          {/* Profile Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {profiles.map((profile) => (
              <Link
                key={profile.id}
                href={`/profile/${profile.id}`}
                className="profile-card group"
              >
                <div className="p-6 text-center">
                  <Avatar
                    src={profile.photoUrl}
                    name={getFullName(profile.firstName, profile.lastName, profile.preferredName)}
                    size="lg"
                    className="mx-auto mb-4"
                  />
                  <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                    {getFullName(profile.firstName, profile.lastName, profile.preferredName)}
                  </h3>
                  {profile.maidenName && (
                    <p className="text-sm text-gray-500">(née {profile.maidenName})</p>
                  )}
                  {profile.mission && (
                    <p className="text-sm text-primary-600 mt-1">{profile.mission.name}</p>
                  )}
                  <p className="text-sm text-gray-500 mt-1">
                    {formatDateRange(profile.startDate, profile.endDate)}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 mt-8">
              <Button
                variant="secondary"
                disabled={pagination.page <= 1}
                onClick={() => fetchProfiles(pagination.page - 1)}
              >
                Previous
              </Button>
              <span className="text-gray-600">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <Button
                variant="secondary"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => fetchProfiles(pagination.page + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
