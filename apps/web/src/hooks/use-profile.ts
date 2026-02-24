import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Profile } from '@pipelance/shared';

export function useProfile() {
  return useQuery<Profile>({
    queryKey: ['profile'],
    queryFn: () => api.get('/profile'),
  });
}
