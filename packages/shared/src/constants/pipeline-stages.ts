import type { PipelineStage } from '../types/client';

export const PIPELINE_STAGES: { value: PipelineStage; label: string; order: number }[] = [
  { value: 'lead', label: 'Lead', order: 1 },
  { value: 'contacted', label: 'Contacted', order: 2 },
  { value: 'proposal', label: 'Proposal', order: 3 },
  { value: 'active', label: 'Active', order: 4 },
  { value: 'completed', label: 'Completed', order: 5 },
];

export const DEFAULT_STAGE: PipelineStage = 'lead';
