'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth-store';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/input';
import type { UpdateProfileInput, AIProvider, AITone } from '@pipelance/shared';

const STEPS = ['Welcome', 'Service', 'Rates', 'Timezone', 'AI Preferences'] as const;

export default function OnboardingPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [serviceType, setServiceType] = useState('');
  const [avgHourlyRate, setAvgHourlyRate] = useState('');
  const [avgProjectRate, setAvgProjectRate] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [timezone, setTimezone] = useState('');
  const [aiProvider, setAiProvider] = useState<AIProvider>('claude');
  const [aiTone, setAiTone] = useState<AITone>('professional');

  useEffect(() => {
    if (!user) {
      router.replace('/login');
    }
  }, [user, router]);

  useEffect(() => {
    try {
      setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone);
    } catch {
      setTimezone('UTC');
    }
  }, []);

  const handleFinish = async () => {
    setSubmitting(true);
    try {
      // Default serviceType if user skipped it
      const finalServiceType = serviceType || 'Freelance';
      const data: UpdateProfileInput = {
        fullName,
        serviceType: finalServiceType,
        avgHourlyRate: avgHourlyRate ? Number(avgHourlyRate) : undefined,
        avgProjectRate: avgProjectRate ? Number(avgProjectRate) : undefined,
        currency,
        timezone,
        aiProvider,
        aiTone,
      };
      await api.patch('/profile', data);
      // Update store so AuthGuard knows onboarding is complete
      const currentUser = useAuthStore.getState().user;
      if (currentUser) {
        useAuthStore.getState().setAuth(
          { ...currentUser, serviceType: finalServiceType },
          useAuthStore.getState().token!,
        );
      }
      router.push('/dashboard');
    } catch {
      // Silently fail, user can update in settings later
      router.push('/dashboard');
    } finally {
      setSubmitting(false);
    }
  };

  const canNext = () => {
    if (step === 0) return fullName.trim().length > 0;
    return true;
  };

  const next = () => {
    if (step < STEPS.length - 1) setStep(step + 1);
    else handleFinish();
  };

  const back = () => {
    if (step > 0) setStep(step - 1);
  };

  if (!user) return null;

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Progress */}
        <div className="flex items-center gap-1">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition ${
                i <= step ? 'bg-primary-500' : 'bg-surface-800'
              }`}
            />
          ))}
        </div>
        <p className="text-xs text-surface-500 text-center">Step {step + 1} of {STEPS.length}</p>

        {/* Step content */}
        <div className="rounded-xl border border-surface-800 bg-surface-900 p-6">
          {step === 0 && (
            <div className="space-y-4">
              <div className="text-center">
                <h1 className="text-2xl font-bold text-primary-500">Welcome to Pipelance</h1>
                <p className="mt-2 text-sm text-surface-400">Let&apos;s set up your account in under a minute.</p>
              </div>
              <div>
                <label className="block text-sm text-surface-400 mb-1">Your Name</label>
                <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full name" required />
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold">What do you do?</h2>
                <p className="mt-1 text-sm text-surface-400">This helps us tailor AI suggestions.</p>
              </div>
              <div>
                <label className="block text-sm text-surface-400 mb-1">Service Type</label>
                <Input
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  placeholder="e.g. Web Development, Design, Consulting"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold">Your Rates</h2>
                <p className="mt-1 text-sm text-surface-400">Used for revenue projections. You can change these later.</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-surface-400 mb-1">Hourly Rate</label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={avgHourlyRate}
                    onChange={(e) => setAvgHourlyRate(e.target.value)}
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-sm text-surface-400 mb-1">Project Rate</label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={avgProjectRate}
                    onChange={(e) => setAvgProjectRate(e.target.value)}
                    placeholder="0.00"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm text-surface-400 mb-1">Currency</label>
                <Select value={currency} onChange={(e) => setCurrency(e.target.value)}>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="TRY">TRY (₺)</option>
                </Select>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold">Your Timezone</h2>
                <p className="mt-1 text-sm text-surface-400">We auto-detected your timezone. Change if needed.</p>
              </div>
              <div>
                <label className="block text-sm text-surface-400 mb-1">Timezone</label>
                <Input value={timezone} onChange={(e) => setTimezone(e.target.value)} />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold">AI Preferences</h2>
                <p className="mt-1 text-sm text-surface-400">Choose your AI provider and communication tone.</p>
              </div>
              <div>
                <label className="block text-sm text-surface-400 mb-1">AI Provider</label>
                <Select value={aiProvider} onChange={(e) => setAiProvider(e.target.value as AIProvider)}>
                  <option value="claude">Claude (Anthropic)</option>
                  <option value="openai">OpenAI</option>
                </Select>
              </div>
              <div>
                <label className="block text-sm text-surface-400 mb-1">Communication Tone</label>
                <Select value={aiTone} onChange={(e) => setAiTone(e.target.value as AITone)}>
                  <option value="professional">Professional</option>
                  <option value="casual">Casual</option>
                  <option value="friendly">Friendly</option>
                </Select>
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex justify-between gap-3">
          {step > 0 ? (
            <Button variant="ghost" onClick={back}>Back</Button>
          ) : (
            <div />
          )}
          <Button onClick={next} disabled={!canNext() || submitting}>
            {step === STEPS.length - 1
              ? submitting ? 'Setting up...' : 'Get Started'
              : 'Continue'}
          </Button>
        </div>

        {step > 0 && step < STEPS.length - 1 && (
          <button onClick={() => { setStep(STEPS.length - 1); }} className="block w-full text-center text-xs text-surface-500 hover:text-surface-300 transition">
            Skip for now
          </button>
        )}
      </div>
    </div>
  );
}
