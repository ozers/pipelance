'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useProfile } from '@/hooks/use-profile';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { PageSpinner } from '@/components/ui/spinner';
import type { UpdateProfileInput } from '@pipelance/shared';

export default function SettingsPage() {
  const { data: profile, isLoading } = useProfile();
  const queryClient = useQueryClient();
  const [saved, setSaved] = useState(false);

  const updateProfile = useMutation({
    mutationFn: (data: UpdateProfileInput) => api.patch('/profile', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const data: UpdateProfileInput = {
      fullName: form.get('fullName') as string,
      serviceType: (form.get('serviceType') as string) || undefined,
      avgHourlyRate: form.get('avgHourlyRate') ? Number(form.get('avgHourlyRate')) : undefined,
      avgProjectRate: form.get('avgProjectRate') ? Number(form.get('avgProjectRate')) : undefined,
      currency: form.get('currency') as string,
      timezone: form.get('timezone') as string,
      aiProvider: form.get('aiProvider') as UpdateProfileInput['aiProvider'],
      aiTone: form.get('aiTone') as UpdateProfileInput['aiTone'],
    };
    updateProfile.mutate(data);
  };

  if (isLoading) return <PageSpinner />;
  if (!profile) return null;

  return (
    <div>
      <h1 className="text-2xl font-bold">Settings</h1>
      <p className="mt-1 text-sm text-surface-400">Manage your profile and preferences.</p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6 max-w-2xl">
        <Card>
          <h2 className="font-semibold mb-4">Profile</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-surface-400 mb-1">Full Name</label>
              <Input name="fullName" defaultValue={profile.fullName} required />
            </div>
            <div>
              <label className="block text-sm text-surface-400 mb-1">Email</label>
              <Input value={profile.email} disabled />
            </div>
            <div>
              <label className="block text-sm text-surface-400 mb-1">Service Type</label>
              <Input name="serviceType" defaultValue={profile.serviceType ?? ''} placeholder="e.g. Web Development, Design" />
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="font-semibold mb-4">Rates</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm text-surface-400 mb-1">Hourly Rate</label>
              <Input name="avgHourlyRate" type="number" min="0" step="0.01" defaultValue={profile.avgHourlyRate ?? ''} />
            </div>
            <div>
              <label className="block text-sm text-surface-400 mb-1">Project Rate</label>
              <Input name="avgProjectRate" type="number" min="0" step="0.01" defaultValue={profile.avgProjectRate ?? ''} />
            </div>
            <div>
              <label className="block text-sm text-surface-400 mb-1">Currency</label>
              <Select name="currency" defaultValue={profile.currency}>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="TRY">TRY</option>
              </Select>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="font-semibold mb-4">AI Preferences</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm text-surface-400 mb-1">AI Provider</label>
              <Select name="aiProvider" defaultValue={profile.aiProvider}>
                <option value="claude">Claude (Anthropic)</option>
                <option value="openai">OpenAI</option>
              </Select>
            </div>
            <div>
              <label className="block text-sm text-surface-400 mb-1">AI Tone</label>
              <Select name="aiTone" defaultValue={profile.aiTone}>
                <option value="professional">Professional</option>
                <option value="casual">Casual</option>
                <option value="friendly">Friendly</option>
              </Select>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="font-semibold mb-4">Locale</h2>
          <div>
            <label className="block text-sm text-surface-400 mb-1">Timezone</label>
            <Input name="timezone" defaultValue={profile.timezone} />
          </div>
        </Card>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <Button type="submit" disabled={updateProfile.isPending} className="w-full sm:w-auto">
            {updateProfile.isPending ? 'Saving...' : 'Save Changes'}
          </Button>
          {saved && <span className="text-sm text-accent-400">Saved!</span>}
          {updateProfile.isError && <span className="text-sm text-red-400">Failed to save. Try again.</span>}
        </div>
      </form>
    </div>
  );
}
