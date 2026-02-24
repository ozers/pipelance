export type ProjectStatus = 'active' | 'completed' | 'cancelled' | 'paused';
export type PricingType = 'fixed' | 'hourly' | 'retainer';

export interface Project {
  id: string;
  userId: string;
  clientId: string;
  title: string;
  description: string | null;
  status: ProjectStatus;
  value: number | null;
  currency: string;
  pricingType: PricingType;
  startDate: string | null;
  endDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectInput {
  clientId: string;
  title: string;
  description?: string;
  status?: ProjectStatus;
  value?: number;
  currency?: string;
  pricingType?: PricingType;
  startDate?: string;
  endDate?: string;
}
