import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';

interface AIFollowUpResponse {
  message: string;
  provider: string;
  model: string;
  tokens: { prompt: number; output: number };
}

interface AIProposalResponse {
  content: {
    sections: { title: string; body: string }[];
    timeline?: string;
    terms?: string;
  };
  provider: string;
  model: string;
  tokens: { prompt: number; output: number };
}

export function useGenerateFollowUp() {
  return useMutation({
    mutationFn: (clientId: string) =>
      api.post<AIFollowUpResponse>('/ai/followup', { clientId }),
  });
}

export function useGenerateProposal() {
  return useMutation({
    mutationFn: (data: { clientId: string; title: string; description: string }) =>
      api.post<AIProposalResponse>('/ai/proposal', data),
  });
}
