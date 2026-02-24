export type Plan = 'trial' | 'starter' | 'pro';
export type AIProvider = 'openai' | 'claude';
export type AITone = 'professional' | 'casual' | 'friendly';

export interface Profile {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  serviceType: string | null;
  avgHourlyRate: number | null;
  avgProjectRate: number | null;
  currency: string;
  timezone: string;
  plan: Plan;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  trialEndsAt: string | null;
  aiProvider: AIProvider;
  aiTone: AITone;
  aiFollowupCountToday: number;
  aiProposalCountMonth: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProfileInput {
  fullName: string;
  email: string;
  avatarUrl?: string;
  serviceType?: string;
  avgHourlyRate?: number;
  avgProjectRate?: number;
  currency?: string;
  timezone?: string;
}

export interface UpdateProfileInput {
  fullName?: string;
  avatarUrl?: string;
  serviceType?: string;
  avgHourlyRate?: number;
  avgProjectRate?: number;
  currency?: string;
  timezone?: string;
  aiProvider?: AIProvider;
  aiTone?: AITone;
}
