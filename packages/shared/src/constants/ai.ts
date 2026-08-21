export const AI_PROVIDERS = {
  openai: {
    name: 'openai' as const,
    model: 'gpt-4o-mini',
    maxTokens: 500,
  },
  claude: {
    name: 'claude' as const,
    model: 'claude-haiku-4-5-20251001',
    maxTokens: 500,
  },
};

export const SILENCE_THRESHOLDS: Record<string, { days: number; urgency: 'low' | 'medium' | 'high' }> = {
  lead: { days: 2, urgency: 'high' },
  contacted: { days: 3, urgency: 'high' },
  proposal: { days: 3, urgency: 'high' },
  active: { days: 7, urgency: 'medium' },
  completed: { days: 30, urgency: 'low' },
  archived: { days: 90, urgency: 'low' },
};
