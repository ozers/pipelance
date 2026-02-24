import type { PlanDefinition } from '../types/billing';

export const PLANS: Record<string, PlanDefinition> = {
  trial: {
    name: 'trial',
    displayName: 'Free',
    price: 0,
    limits: {
      maxClients: 5,
      maxFollowupsPerDay: 1,
      maxProposalsPerMonth: 2,
      aiProviders: ['openai'],
      features: ['pipeline', 'basic_dashboard'],
    },
  },
  starter: {
    name: 'starter',
    displayName: 'Starter',
    price: 9,
    limits: {
      maxClients: 25,
      maxFollowupsPerDay: 10,
      maxProposalsPerMonth: 20,
      aiProviders: ['openai'],
      features: ['pipeline', 'basic_dashboard', 'ai_followups', 'ai_proposals'],
    },
  },
  pro: {
    name: 'pro',
    displayName: 'Pro',
    price: 19,
    limits: {
      maxClients: null,
      maxFollowupsPerDay: null,
      maxProposalsPerMonth: null,
      aiProviders: ['openai', 'claude'],
      features: ['pipeline', 'detailed_dashboard', 'ai_followups', 'ai_proposals', 'priority_support'],
    },
  },
};
