'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useProposal, useUpdateProposal, useDeleteProposal, useSendProposal } from '@/hooks/use-proposals';
import { useClients } from '@/hooks/use-clients';
import { useToast } from '@/components/ui/toast';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { PageSpinner } from '@/components/ui/spinner';
import type { ProposalContent, ProposalStatus } from '@pipelance/shared';

export default function ProposalDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: proposal, isLoading } = useProposal(id);
  const { data: clients = [] } = useClients();
  const updateProposal = useUpdateProposal();
  const deleteProposal = useDeleteProposal();
  const sendProposal = useSendProposal();
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [showSend, setShowSend] = useState(false);

  const clientMap = Object.fromEntries(clients.map((c) => [c.id, c]));

  if (isLoading) return <PageSpinner />;

  if (!proposal) {
    return <div className="text-center text-surface-400 mt-8">Proposal not found.</div>;
  }

  const content = proposal.content as ProposalContent;
  const isDraft = proposal.status === 'draft';
  const shareUrl = proposal.shareToken ? `${window.location.origin}/proposals/share/${proposal.shareToken}` : null;

  const handleDelete = () => {
    deleteProposal.mutate(id, { onSuccess: () => router.push('/proposals') });
  };

  const handleSend = () => {
    sendProposal.mutate(id, { onSuccess: () => { setShowSend(false); toast('Proposal sent'); } });
  };

  return (
    <div>
      <button onClick={() => router.push('/proposals')} className="text-sm text-surface-400 hover:text-white transition mb-4">
        ← Back to proposals
      </button>

      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">{proposal.title}</h1>
            <Badge variant={proposal.status}>{proposal.status}</Badge>
          </div>
          <p className="text-surface-400 text-sm mt-1">
            Client: {proposal.clientId ? clientMap[proposal.clientId]?.name ?? '—' : '—'}
            {proposal.totalValue && <> · <span className="text-accent-400">${Number(proposal.totalValue).toLocaleString()}</span></>}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {isDraft && (
            <>
              <Button size="sm" onClick={() => setEditing(!editing)}>
                {editing ? 'Done Editing' : 'Edit'}
              </Button>
              <Button size="sm" variant="secondary" onClick={() => setShowSend(true)}>Send</Button>
              <Button size="sm" variant="danger" onClick={() => setShowDelete(true)}>Delete</Button>
            </>
          )}
        </div>
      </div>

      {shareUrl && (
        <div className="mt-4 rounded-lg border border-surface-800 bg-surface-900 p-3">
          <p className="text-xs text-surface-400 mb-1">Share link:</p>
          <code className="text-xs text-primary-400 break-all">{shareUrl}</code>
        </div>
      )}

      {editing ? (
        <EditProposalForm
          proposal={proposal}
          clients={clients}
          onSave={(data) => {
            updateProposal.mutate({ id, data }, { onSuccess: () => setEditing(false) });
          }}
          isLoading={updateProposal.isPending}
        />
      ) : (
        <div className="mt-6 space-y-6 max-w-3xl">
          {/* Sections */}
          {content.sections?.length > 0 && (
            <Card>
              <h2 className="font-semibold mb-4">Content</h2>
              <div className="space-y-4">
                {content.sections.map((section, i) => (
                  <div key={i}>
                    <h3 className="text-sm font-semibold text-surface-200">{section.title}</h3>
                    <p className="mt-1 text-sm text-surface-400 whitespace-pre-wrap">{section.body}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Pricing */}
          {content.pricing && content.pricing.items.length > 0 && (
            <Card>
              <h2 className="font-semibold mb-4">Pricing</h2>
              <div className="space-y-2">
                {content.pricing.items.map((item, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <span className="text-surface-300">{item.description}</span>
                    <span className="text-accent-400">${Number(item.amount).toLocaleString()}</span>
                  </div>
                ))}
                <div className="flex items-center justify-between text-sm font-semibold pt-2 border-t border-surface-800">
                  <span>Total</span>
                  <span className="text-accent-400">${Number(content.pricing.total).toLocaleString()}</span>
                </div>
              </div>
            </Card>
          )}

          {/* Timeline & Terms */}
          {(content.timeline || content.terms) && (
            <Card>
              {content.timeline && (
                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-surface-200">Timeline</h3>
                  <p className="mt-1 text-sm text-surface-400 whitespace-pre-wrap">{content.timeline}</p>
                </div>
              )}
              {content.terms && (
                <div>
                  <h3 className="text-sm font-semibold text-surface-200">Terms</h3>
                  <p className="mt-1 text-sm text-surface-400 whitespace-pre-wrap">{content.terms}</p>
                </div>
              )}
            </Card>
          )}

          {/* Metadata */}
          <Card>
            <h2 className="font-semibold mb-4">Details</h2>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-surface-500">Created</dt>
                <dd>{new Date(proposal.createdAt).toLocaleDateString()}</dd>
              </div>
              {proposal.sentAt && (
                <div>
                  <dt className="text-surface-500">Sent</dt>
                  <dd>{new Date(proposal.sentAt).toLocaleDateString()}</dd>
                </div>
              )}
              {proposal.viewedAt && (
                <div>
                  <dt className="text-surface-500">Viewed</dt>
                  <dd>{new Date(proposal.viewedAt).toLocaleDateString()}</dd>
                </div>
              )}
              {proposal.respondedAt && (
                <div>
                  <dt className="text-surface-500">Responded</dt>
                  <dd>{new Date(proposal.respondedAt).toLocaleDateString()}</dd>
                </div>
              )}
            </dl>
          </Card>
        </div>
      )}

      {/* Delete confirm */}
      <Modal open={showDelete} onClose={() => setShowDelete(false)} title="Delete Proposal">
        <p className="text-sm text-surface-400">
          Are you sure you want to delete <strong className="text-white">{proposal.title}</strong>?
        </p>
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 mt-6">
          <Button variant="ghost" onClick={() => setShowDelete(false)}>Cancel</Button>
          <Button variant="danger" onClick={handleDelete} disabled={deleteProposal.isPending}>
            {deleteProposal.isPending ? 'Deleting...' : 'Delete'}
          </Button>
        </div>
      </Modal>

      {/* Send confirm */}
      <Modal open={showSend} onClose={() => setShowSend(false)} title="Send Proposal">
        <p className="text-sm text-surface-400">
          This will generate a share link and mark the proposal as sent. Continue?
        </p>
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 mt-6">
          <Button variant="ghost" onClick={() => setShowSend(false)}>Cancel</Button>
          <Button onClick={handleSend} disabled={sendProposal.isPending}>
            {sendProposal.isPending ? 'Sending...' : 'Send Proposal'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function EditProposalForm({
  proposal,
  clients,
  onSave,
  isLoading,
}: {
  proposal: { title: string; clientId: string; currency: string; content: unknown };
  clients: { id: string; name: string }[];
  onSave: (data: Record<string, unknown>) => void;
  isLoading: boolean;
}) {
  const content = proposal.content as ProposalContent;
  const [title, setTitle] = useState(proposal.title);
  const [clientId, setClientId] = useState(proposal.clientId);
  const [currency, setCurrency] = useState(proposal.currency);
  const [sections, setSections] = useState(content.sections ?? [{ title: '', body: '' }]);
  const [pricingItems, setPricingItems] = useState(content.pricing?.items ?? [{ description: '', amount: 0 }]);
  const [timeline, setTimeline] = useState(content.timeline ?? '');
  const [terms, setTerms] = useState(content.terms ?? '');

  const totalValue = pricingItems.reduce((sum, item) => sum + (item.amount || 0), 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedContent: ProposalContent = {
      sections: sections.filter((s) => s.title || s.body),
      pricing: { items: pricingItems.filter((p) => p.description), total: totalValue },
      timeline: timeline || undefined,
      terms: terms || undefined,
    };
    onSave({ title, clientId, currency, content: updatedContent, totalValue });
  };

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-6 max-w-3xl">
      <Card>
        <h2 className="font-semibold mb-4">Details</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-surface-400 mb-1">Title</label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-surface-400 mb-1">Client</label>
              <Select value={clientId} onChange={(e) => setClientId(e.target.value)}>
                <option value="">Select a client</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
            </div>
            <div>
              <label className="block text-sm text-surface-400 mb-1">Currency</label>
              <Select value={currency} onChange={(e) => setCurrency(e.target.value)}>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="TRY">TRY</option>
              </Select>
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Sections</h2>
          <Button type="button" variant="ghost" size="sm" onClick={() => setSections([...sections, { title: '', body: '' }])}>
            + Add
          </Button>
        </div>
        <div className="space-y-4">
          {sections.map((section, i) => (
            <div key={i} className="rounded-lg border border-surface-800 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Input
                  value={section.title}
                  onChange={(e) => { const s = [...sections]; s[i] = { ...s[i], title: e.target.value }; setSections(s); }}
                  placeholder="Section title"
                />
                {sections.length > 1 && (
                  <button type="button" onClick={() => setSections(sections.filter((_, idx) => idx !== i))} className="text-red-400 text-sm">×</button>
                )}
              </div>
              <Textarea
                value={section.body}
                onChange={(e) => { const s = [...sections]; s[i] = { ...s[i], body: e.target.value }; setSections(s); }}
                placeholder="Content..."
                rows={3}
              />
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Pricing</h2>
          <Button type="button" variant="ghost" size="sm" onClick={() => setPricingItems([...pricingItems, { description: '', amount: 0 }])}>
            + Add
          </Button>
        </div>
        <div className="space-y-3">
          {pricingItems.map((item, i) => (
            <div key={i} className="flex items-center gap-3">
              <Input
                value={item.description}
                onChange={(e) => { const p = [...pricingItems]; p[i] = { ...p[i], description: e.target.value }; setPricingItems(p); }}
                placeholder="Description"
                className="flex-1"
              />
              <Input
                type="number"
                min="0"
                step="0.01"
                value={item.amount || ''}
                onChange={(e) => { const p = [...pricingItems]; p[i] = { ...p[i], amount: Number(e.target.value) }; setPricingItems(p); }}
                placeholder="0.00"
                className="w-28"
              />
              {pricingItems.length > 1 && (
                <button type="button" onClick={() => setPricingItems(pricingItems.filter((_, idx) => idx !== i))} className="text-red-400 text-sm">×</button>
              )}
            </div>
          ))}
          <div className="flex justify-end pt-2 border-t border-surface-800">
            <p className="text-sm font-semibold">Total: <span className="text-accent-400">${totalValue.toLocaleString()}</span></p>
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="font-semibold mb-4">Timeline & Terms</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-surface-400 mb-1">Timeline</label>
            <Textarea value={timeline} onChange={(e) => setTimeline(e.target.value)} rows={2} />
          </div>
          <div>
            <label className="block text-sm text-surface-400 mb-1">Terms</label>
            <Textarea value={terms} onChange={(e) => setTerms(e.target.value)} rows={2} />
          </div>
        </div>
      </Card>

      <Button type="submit" disabled={isLoading}>
        {isLoading ? 'Saving...' : 'Save Changes'}
      </Button>
    </form>
  );
}
