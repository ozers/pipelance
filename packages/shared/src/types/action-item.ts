export type ActionType = 'follow_up' | 'proposal_nudge' | 'upsell' | 'check_in';
export type ActionStatus = 'pending' | 'accepted' | 'dismissed' | 'expired';
export type Urgency = 'low' | 'medium' | 'high';

export interface ActionItemSuggestion {
  subject: string;
  body: string;
  reasoning: string;
}

export interface ActionItem {
  id: string;
  userId: string;
  clientId: string;
  type: ActionType;
  status: ActionStatus;
  urgency: Urgency;
  suggestion: ActionItemSuggestion;
  aiProvider: string | null;
  aiModel: string | null;
  acceptedAt: string | null;
  dismissedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
}
