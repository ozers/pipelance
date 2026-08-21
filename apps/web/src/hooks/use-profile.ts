import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Profile } from '@pipelance/shared';

export function useProfile() {
  return useQuery<Profile>({
    queryKey: ['profile'],
    queryFn: () => api.get('/profile'),
  });
}

interface ProfileUsage {
  plan: string | null;
  aiFollowupCountToday: number;
  aiProposalCountMonth: number;
  trialEndsAt: string | null;
  limits: {
    maxFollowupsPerDay: number | null;
    maxProposalsPerMonth: number | null;
  } | null;
}

export function useProfileUsage() {
  return useQuery<ProfileUsage>({
    queryKey: ['profile', 'usage'],
    queryFn: () => api.get('/profile/usage'),
  });
}
