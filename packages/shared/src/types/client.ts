export type PipelineStage = 'lead' | 'contacted' | 'proposal' | 'active' | 'completed' | 'archived';
export type ClientTone = 'professional' | 'casual' | 'friendly';

export interface Client {
  id: string;
  userId: string;
  name: string;
  email: string | null;
  company: string | null;
  phone: string | null;
  industry: string | null;
  avatarUrl: string | null;
  stage: PipelineStage;
  stageChangedAt: string;
  tone: ClientTone;
  lastContactAt: string;
  lastMessageSummary: string | null;
  silenceThresholdDays: number | null;
  totalRevenue: number;
  lifetimeValue: number;
  tags: string[];
  notesCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateClientInput {
  name: string;
  email?: string;
  company?: string;
  phone?: string;
  industry?: string;
  stage?: PipelineStage;
  tone?: ClientTone;
  tags?: string[];
}

export interface UpdateClientInput {
  name?: string;
  email?: string;
  company?: string;
  phone?: string;
  industry?: string;
  stage?: PipelineStage;
  tone?: ClientTone;
  silenceThresholdDays?: number | null;
  tags?: string[];
}
