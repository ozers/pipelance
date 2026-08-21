'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { ProposalContent } from '@pipelance/shared';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

async function fetchPublicProposal(token: string) {
  const res = await fetch(`${API_URL}/proposals/share/${token}`);
  if (!res.ok) throw new Error('Proposal not found');
  return res.json();
}

async function respondToProposal(token: string, response: 'accepted' | 'declined') {
  const res = await fetch(`${API_URL}/proposals/share/${token}/respond`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ response }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Failed to respond' }));
    throw new Error(err.error ?? 'Failed to respond');
  }
  return res.json();
}

export default function PublicProposalPage() {
  const { token } = useParams<{ token: string }>();
  const queryClient = useQueryClient();
  const [responded, setResponded] = useState(false);

  const { data: proposal, isLoading, error } = useQuery({
    queryKey: ['public-proposal', token],
    queryFn: () => fetchPublicProposal(token),
    enabled: !!token,
  });

  const respond = useMutation({
    mutationFn: (response: 'accepted' | 'declined') => respondToProposal(token, response),
    onSuccess: () => {
      setResponded(true);
      queryClient.invalidateQueries({ queryKey: ['public-proposal', token] });
    },
  });

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
      </div>
    );
  }

  if (error || !proposal) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-surface-300">Proposal Not Found</h1>
          <p className="mt-2 text-surface-500">This proposal link may be invalid or expired.</p>
        </div>
      </div>
    );
  }

  const content = proposal.content as ProposalContent;
  const hasResponded = !!proposal.respondedAt || responded;
  const isSentOrViewed = proposal.status === 'sent' || proposal.status === 'viewed';

  return (
    <div className="min-h-screen bg-surface-950 py-8 px-4">
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <div className="mb-8">
          <p className="text-xs text-primary-400 font-medium uppercase tracking-wider mb-2">Proposal</p>
          <h1 className="text-3xl font-bold">{proposal.title}</h1>
          {proposal.totalValue && (
            <p className="mt-2 text-xl text-accent-400 font-semibold">
              {proposal.currency ?? 'USD'} {Number(proposal.totalValue).toLocaleString()}
            </p>
          )}
          {proposal.sentAt && (
            <p className="mt-1 text-sm text-surface-500">
              Sent on {new Date(proposal.sentAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          )}
        </div>

        {/* Sections */}
        {content.sections?.length > 0 && (
          <div className="space-y-6 mb-8">
            {content.sections.map((section, i) => (
              <div key={i} className="rounded-xl border border-surface-800 bg-surface-900 p-5">
                <h2 className="text-lg font-semibold mb-2">{section.title}</h2>
                <p className="text-surface-300 whitespace-pre-wrap leading-relaxed">{section.body}</p>
              </div>
            ))}
          </div>
        )}

        {/* Pricing */}
        {content.pricing && content.pricing.items.length > 0 && (
          <div className="rounded-xl border border-surface-800 bg-surface-900 p-5 mb-8">
            <h2 className="text-lg font-semibold mb-4">Pricing</h2>
            <div className="space-y-3">
              {content.pricing.items.map((item, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-surface-300">{item.description}</span>
                  <span className="text-accent-400 font-medium">${Number(item.amount).toLocaleString()}</span>
                </div>
              ))}
              <div className="flex items-center justify-between pt-3 border-t border-surface-800">
                <span className="font-semibold">Total</span>
                <span className="text-accent-400 font-bold text-lg">${Number(content.pricing.total).toLocaleString()}</span>
              </div>
            </div>
          </div>
        )}

        {/* Timeline & Terms */}
        {(content.timeline || content.terms) && (
          <div className="rounded-xl border border-surface-800 bg-surface-900 p-5 mb-8">
            {content.timeline && (
              <div className={content.terms ? 'mb-4' : ''}>
                <h3 className="font-semibold mb-1">Timeline</h3>
                <p className="text-surface-300 whitespace-pre-wrap">{content.timeline}</p>
              </div>
            )}
            {content.terms && (
              <div>
                <h3 className="font-semibold mb-1">Terms</h3>
                <p className="text-surface-300 whitespace-pre-wrap">{content.terms}</p>
              </div>
            )}
          </div>
        )}

        {/* Response Section */}
        {hasResponded ? (
          <div className="rounded-xl border border-surface-800 bg-surface-900 p-5 text-center">
            <p className="text-lg font-semibold">
              {proposal.status === 'accepted' || (responded && respond.variables === 'accepted')
                ? 'Proposal Accepted'
                : 'Proposal Declined'}
            </p>
            <p className="text-sm text-surface-500 mt-1">
              Response recorded on {new Date(proposal.respondedAt ?? Date.now()).toLocaleDateString()}
            </p>
          </div>
        ) : isSentOrViewed ? (
          <div className="rounded-xl border border-surface-800 bg-surface-900 p-5">
            <h2 className="text-lg font-semibold text-center mb-4">What would you like to do?</h2>
            {respond.error && (
              <p className="text-sm text-red-400 text-center mb-3">{respond.error.message}</p>
            )}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => respond.mutate('accepted')}
                disabled={respond.isPending}
                className="rounded-lg bg-green-600 hover:bg-green-500 px-8 py-3 font-medium transition disabled:opacity-50"
              >
                {respond.isPending ? 'Submitting...' : 'Accept Proposal'}
              </button>
              <button
                onClick={() => respond.mutate('declined')}
                disabled={respond.isPending}
                className="rounded-lg bg-surface-800 hover:bg-surface-700 px-8 py-3 font-medium transition disabled:opacity-50"
              >
                Decline
              </button>
            </div>
          </div>
        ) : null}

        {/* Footer */}
        <p className="text-center text-xs text-surface-600 mt-8">
          Powered by Pipelance
        </p>
      </div>
    </div>
  );
}
