export type ProposalStatus = 'draft' | 'sent' | 'viewed' | 'accepted' | 'declined';

export interface ProposalContent {
  sections: {
    title: string;
    body: string;
  }[];
  pricing?: {
    items: { description: string; amount: number }[];
    total: number;
  };
  timeline?: string;
  terms?: string;
}

export interface Proposal {
  id: string;
  userId: string;
  clientId: string;
  title: string;
  content: ProposalContent;
  status: ProposalStatus;
  totalValue: number | null;
  currency: string;
  pdfUrl: string | null;
  shareToken: string | null;
  sentAt: string | null;
  viewedAt: string | null;
  respondedAt: string | null;
  aiProvider: string | null;
  aiPromptTokens: number | null;
  aiOutputTokens: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProposalInput {
  clientId: string;
  title: string;
  content: ProposalContent;
  totalValue?: number;
  currency?: string;
}
