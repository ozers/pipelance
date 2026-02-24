import type { Plan } from './profile';

export interface PlanLimits {
  maxClients: number | null; // null = unlimited
  maxFollowupsPerDay: number | null;
  maxProposalsPerMonth: number | null;
  aiProviders: ('openai' | 'claude')[];
  features: string[];
}

export interface PlanDefinition {
  name: Plan;
  displayName: string;
  price: number; // monthly USD
  limits: PlanLimits;
}
