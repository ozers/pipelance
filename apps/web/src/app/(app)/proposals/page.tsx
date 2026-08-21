'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useProposals, useDeleteProposal, useSendProposal } from '@/hooks/use-proposals';
import { useClients } from '@/hooks/use-clients';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PageSpinner } from '@/components/ui/spinner';
import { EmptyState } from '@/components/ui/empty-state';
import type { ProposalStatus } from '@pipelance/shared';

const tabs: { label: string; value: string }[] = [
  { label: 'All', value: '' },
  { label: 'Draft', value: 'draft' },
  { label: 'Sent', value: 'sent' },
  { label: 'Viewed', value: 'viewed' },
  { label: 'Accepted', value: 'accepted' },
  { label: 'Declined', value: 'declined' },
];

export default function ProposalsPage() {
  const [activeTab, setActiveTab] = useState('');
  const [search, setSearch] = useState('');
  const { data: proposals = [], isLoading } = useProposals(activeTab ? { status: activeTab } : undefined);
  const { data: clients = [] } = useClients();
  const deleteProposal = useDeleteProposal();
  const sendProposal = useSendProposal();

  const clientMap = Object.fromEntries(clients.map((c) => [c.id, c]));

  const filteredProposals = proposals.filter((p) =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    (p.clientId && clientMap[p.clientId]?.name?.toLowerCase().includes(search.toLowerCase()))
  );

  if (isLoading) return <PageSpinner />;

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Proposals</h1>
        <Link href="/proposals/new">
          <Button>New Proposal</Button>
        </Link>
      </div>

      <div className="mt-4">
        <Input
          placeholder="Search proposals..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
      </div>

      {/* Status filter tabs */}
      <div className="mt-3 flex gap-1 overflow-x-auto pb-2">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setActiveTab(tab.value)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition whitespace-nowrap ${
              activeTab === tab.value
                ? 'bg-primary-500 text-white'
                : 'text-surface-400 hover:text-white hover:bg-surface-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filteredProposals.length === 0 ? (
        <EmptyState
          icon="◇"
          title={search ? 'No matching proposals' : 'No proposals'}
          description={search ? 'Try a different search term.' : activeTab ? `No ${activeTab} proposals found.` : 'Create your first proposal to send to clients.'}
          actionLabel={!search && !activeTab ? 'New Proposal' : undefined}
          onAction={undefined}
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="mt-4 hidden md:block overflow-hidden rounded-xl border border-surface-800">
            <table className="w-full">
              <thead className="bg-surface-900">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-surface-400">Title</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-surface-400">Client</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-surface-400">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-surface-400">Value</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-surface-400">Date</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-surface-400">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-800">
                {filteredProposals.map((proposal) => (
                  <tr key={proposal.id} className="hover:bg-surface-900/50">
                    <td className="px-4 py-3">
                      <Link href={`/proposals/${proposal.id}`} className="font-medium hover:text-primary-400 transition">
                        {proposal.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-surface-400">
                      {proposal.clientId ? clientMap[proposal.clientId]?.name ?? '—' : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={proposal.status}>{proposal.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-accent-400">
                      {proposal.totalValue ? `$${Number(proposal.totalValue).toLocaleString()}` : '—'}
                    </td>
                    <td className="px-4 py-3 text-surface-400 text-sm">
                      {new Date(proposal.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        {proposal.status === 'draft' && (
                          <>
                            <button
                              onClick={() => sendProposal.mutate(proposal.id)}
                              className="text-xs text-primary-400 hover:text-primary-300 transition"
                            >
                              Send
                            </button>
                            <button
                              onClick={() => deleteProposal.mutate(proposal.id)}
                              className="text-xs text-red-400 hover:text-red-300 transition"
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile card list */}
          <div className="mt-4 space-y-2 md:hidden">
            {filteredProposals.map((proposal) => (
              <Link
                key={proposal.id}
                href={`/proposals/${proposal.id}`}
                className="block rounded-xl border border-surface-800 bg-surface-900 p-3 hover:border-surface-700 transition"
              >
                <div className="flex items-center justify-between">
                  <p className="font-medium text-sm truncate">{proposal.title}</p>
                  <Badge variant={proposal.status}>{proposal.status}</Badge>
                </div>
                <p className="text-xs text-surface-500 mt-0.5">
                  {proposal.clientId ? clientMap[proposal.clientId]?.name ?? '—' : '—'}
                </p>
                <div className="flex items-center justify-between mt-2">
                  {proposal.totalValue ? (
                    <span className="text-xs text-accent-400">${Number(proposal.totalValue).toLocaleString()}</span>
                  ) : (
                    <span className="text-xs text-surface-500">—</span>
                  )}
                  <span className="text-xs text-surface-500">{new Date(proposal.createdAt).toLocaleDateString()}</span>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
